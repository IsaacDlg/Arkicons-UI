import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { showroomProducts, surfaceTypes } from '../data/showroomProducts.mjs';
import { analyzeShowroomPhoto, decodeBinaryMask, getShowroomAiHealth, refineShowroomSurface } from '../utils/showroomAiClient.mjs';
import { mapPointerToImage, maskContainsPoint, maskToImageData, warpTextureToQuad } from '../utils/showroomCanvas.mjs';
import { loadShowroomProject, saveShowroomProject } from '../utils/showroomStorage.mjs';
import './Showroom.css';

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_EDGE = 1440;
const EMPTY_SURFACES = [];

function compatibleProducts(surface, category) {
    if (!surface) return [];
    return showroomProducts.filter((product) =>
        (category === 'Todos' || product.category === category) &&
        product.compatibleSurfaces.includes(surface.type));
}

function maskForCanvas(surface, width, height) {
    const data = maskToImageData(surface.mask, surface.maskWidth, surface.maskHeight, width, height);
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').putImageData(data, 0, 0);
    return canvas;
}

function createMaterialPlane(product, surface, texture, ratio) {
    const width = 768;
    const height = Math.max(256, Math.min(1024, Math.round(width * ratio)));
    const plane = document.createElement('canvas');
    plane.width = width; plane.height = height;
    const context = plane.getContext('2d');
    const tile = document.createElement('canvas');
    const tileWidth = Math.max(48, Math.round(220 * surface.scale / 100));
    const naturalAspect = Math.max(0.15, texture.naturalWidth / Math.max(1, texture.naturalHeight));
    tile.width = surface.orientation === 'vertical' ? Math.round(tileWidth / naturalAspect) : tileWidth;
    tile.height = surface.orientation === 'vertical' ? tileWidth : Math.round(tileWidth / naturalAspect);
    const tileContext = tile.getContext('2d');
    tileContext.translate(tile.width / 2, tile.height / 2);
    tileContext.rotate((surface.rotation || 0) * Math.PI / 180);
    tileContext.drawImage(texture, -tile.width / 2, -tile.height / 2, tile.width, tile.height);
    const pattern = context.createPattern(tile, 'repeat');
    if (!pattern) return null;
    context.fillStyle = pattern;
    context.fillRect(0, 0, width, height);
    return plane;
}

const Showroom = () => {
    const inputRef = useRef(null);
    const originalImageRef = useRef(null);
    const baseCanvasRef = useRef(null);
    const resultCanvasRef = useRef(null);
    const maskCanvasRef = useRef(null);
    const roomViewRef = useRef(null);
    const buffersRef = useRef(new Map());
    const textureImagesRef = useRef(new Map());
    const analysisAbortRef = useRef(null);
    const selectionAbortRef = useRef(null);
    const restoreProjectRef = useRef(null);
    const sizeRef = useRef({ width: 0, height: 0 });
    const renderFrameRef = useRef(0);
    const [imageUrl, setImageUrl] = useState('');
    const [fileName, setFileName] = useState('');
    const [imageReady, setImageReady] = useState(false);
    const [imageLoading, setImageLoading] = useState(false);
    const [analysisStatus, setAnalysisStatus] = useState('idle');
    const [analysisId, setAnalysisId] = useState('');
    const [analysisSize, setAnalysisSize] = useState({ width: 0, height: 0 });
    const [surfaces, setSurfaces] = useState(EMPTY_SURFACES);
    const [activeSurfaceId, setActiveSurfaceId] = useState('');
    const [hoveredSurfaceId, setHoveredSurfaceId] = useState('');
    const [selectingSurfaceId, setSelectingSurfaceId] = useState('');
    const [notice, setNotice] = useState('Sube una fotografía para comenzar el análisis automático.');
    const [error, setError] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [compare, setCompare] = useState(false);
    const [comparePosition, setComparePosition] = useState(50);
    const [showOriginal, setShowOriginal] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [canvasFit, setCanvasFit] = useState({ width: 0, height: 0 });
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [texturesReady, setTexturesReady] = useState(false);
    const [serviceStatus, setServiceStatus] = useState('checking');

    const activeSurface = surfaces.find((surface) => surface.id === activeSurfaceId) || null;
    const categories = useMemo(() => ['Todos', ...new Set(showroomProducts.map((product) => product.category))], []);
    const visibleProducts = useMemo(() => compatibleProducts(activeSurface, selectedCategory), [activeSurface, selectedCategory]);

    useEffect(() => {
        let mounted = true;
        const healthController = new AbortController();
        const images = [...new Set(showroomProducts.map((product) => product.texture))].map((source) => new Promise((resolve) => {
            const image = new Image();
            image.onload = () => resolve([source, image]);
            image.onerror = () => resolve([source, null]);
            image.src = source;
        }));
        Promise.all(images).then((entries) => {
            if (!mounted) return;
            textureImagesRef.current = new Map(entries.filter(([, image]) => image));
            setTexturesReady(true);
        });
        loadShowroomProject().then((project) => {
            if (mounted && project?.original && Array.isArray(project.surfaces)) {
                restoreProjectRef.current = project;
                setFileName(project.name || 'Diseño guardado');
                setImageLoading(true);
                setImageUrl(project.original);
            }
        }).catch(() => {});
        getShowroomAiHealth(healthController.signal).then((health) => {
            if (mounted) setServiceStatus(health.sam2_checkpoint_configured ? 'ready' : 'limited');
        }).catch(() => {
            if (mounted) setServiceStatus('offline');
        });
        return () => {
            mounted = false;
            healthController.abort();
            analysisAbortRef.current?.abort();
            selectionAbortRef.current?.abort();
            cancelAnimationFrame(renderFrameRef.current);
        };
    }, []);

    useEffect(() => () => {
        if (imageUrl.startsWith('blob:')) URL.revokeObjectURL(imageUrl);
    }, [imageUrl]);

    const drawSurfaceOverlay = useCallback((surfaceId = hoveredSurfaceId || activeSurfaceId) => {
        const canvas = maskCanvasRef.current;
        const { width, height } = sizeRef.current;
        if (!canvas || !width || !height) return;
        const context = canvas.getContext('2d');
        context.clearRect(0, 0, width, height);
        const surface = surfaces.find((item) => item.id === surfaceId);
        if (!surface?.mask) return;
        context.putImageData(maskToImageData(surface.mask, surface.maskWidth, surface.maskHeight, width, height,
            [252, 163, 17], surfaceId === activeSurfaceId ? 78 : 52), 0, 0);
    }, [activeSurfaceId, hoveredSurfaceId, surfaces]);

    const renderComposite = useCallback(() => {
        const base = baseCanvasRef.current;
        const output = resultCanvasRef.current;
        if (!imageReady || !base || !output) return;
        const { width, height } = sizeRef.current;
        const context = output.getContext('2d');
        context.clearRect(0, 0, width, height);
        context.globalCompositeOperation = 'source-over'; context.globalAlpha = 1;
        context.drawImage(base, 0, 0);

        for (const surface of surfaces) {
            const product = showroomProducts.find((item) => item.id === surface.productId);
            const texture = product && textureImagesRef.current.get(product.texture);
            if (!product || !texture || !surface.mask || !surface.visible) continue;

            const regionWidth = Math.max(1, surface.bbox?.width || surface.maskWidth);
            const regionHeight = Math.max(1, surface.bbox?.height || surface.maskHeight);
            const plane = createMaterialPlane(product, surface, texture, regionHeight / regionWidth);
            if (!plane) continue;
            const layer = document.createElement('canvas');
            layer.width = width; layer.height = height;
            const layerContext = layer.getContext('2d');
            const quad = surface.quad?.map((point) => ({
                x: point.x * width / surface.maskWidth,
                y: point.y * height / surface.maskHeight,
            }));
            if (!warpTextureToQuad(layerContext, plane, quad)) {
                const regionMask = maskForCanvas(surface, width, height);
                const bounds = surface.bbox;
                if (bounds) {
                    const left = bounds.x * width / surface.maskWidth;
                    const top = bounds.y * height / surface.maskHeight;
                    layerContext.drawImage(plane, left, top,
                        bounds.width * width / surface.maskWidth, bounds.height * height / surface.maskHeight);
                }
                layerContext.globalCompositeOperation = 'destination-in';
                layerContext.drawImage(regionMask, 0, 0);
            } else {
                layerContext.globalCompositeOperation = 'destination-in';
                layerContext.drawImage(maskForCanvas(surface, width, height), 0, 0);
            }
            context.save();
            context.globalCompositeOperation = 'multiply'; context.globalAlpha = 0.76; context.drawImage(layer, 0, 0);
            context.globalCompositeOperation = 'soft-light'; context.globalAlpha = 0.32; context.drawImage(layer, 0, 0);
            context.restore();
        }
        context.globalAlpha = 1; context.globalCompositeOperation = 'source-over';
        setSaved(false);
    }, [imageReady, surfaces, texturesReady]);

    useEffect(() => { renderComposite(); drawSurfaceOverlay(); }, [renderComposite, drawSurfaceOverlay]);

    useEffect(() => {
        if (!imageReady || !roomViewRef.current) return undefined;
        const fit = () => {
            const room = roomViewRef.current;
            const { width, height } = sizeRef.current;
            if (!room || !width || !height) return;
            const factor = Math.min((room.clientWidth - 52) / width, (room.clientHeight - 52) / height, 1);
            setCanvasFit({ width: Math.max(1, Math.round(width * factor)), height: Math.max(1, Math.round(height * factor)) });
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(roomViewRef.current);
        return () => observer.disconnect();
    }, [imageReady]);

    const analyzePhoto = async (file, width, height) => {
        analysisAbortRef.current?.abort();
        const controller = new AbortController();
        analysisAbortRef.current = controller;
        setAnalysisStatus('loading'); setSurfaces([]); setActiveSurfaceId(''); setAnalysisId('');
        setNotice('Analizando tu espacio con inteligencia artificial…');
        try {
            const result = await analyzeShowroomPhoto(file, controller.signal);
            if (controller.signal.aborted) return;
            if (!result.analysis_id || !result.width || !result.height || !Array.isArray(result.surfaces)) {
                throw new Error('El servicio de análisis devolvió una respuesta incompleta.');
            }
            const next = result.surfaces.map((surface) => ({
                ...surface,
                mask: decodeBinaryMask(surface.mask, result.width, result.height),
                maskWidth: result.width,
                maskHeight: result.height,
                productId: null,
                visible: true,
                scale: 100,
                rotation: 0,
                orientation: showroomProducts.find((product) => product.compatibleSurfaces.includes(surface.type))?.defaultOrientation || 'horizontal',
                refined: false,
            }));
            setAnalysisId(result.analysis_id);
            setAnalysisSize({ width: result.width, height: result.height });
            setSurfaces(next);
            setActiveSurfaceId('');
            setAnalysisStatus(next.length ? 'ready' : 'empty');
            setNotice(next.length ? `Se detectaron ${next.length} superficie${next.length === 1 ? '' : 's'}. Haz clic sobre la foto para elegir una.` : 'No se detectaron paredes, pisos o techos con suficiente confianza en esta fotografía.');
        } catch (analysisError) {
            if (controller.signal.aborted) return;
            setAnalysisStatus('error');
            setSurfaces([]); setActiveSurfaceId('');
            setNotice('La detección automática no está disponible. No se creó ninguna selección.');
            setError(analysisError.message || 'Inicia el servicio local de análisis y vuelve a intentarlo.');
        }
    };

    const initializePhoto = () => {
        const image = originalImageRef.current;
        if (!image?.naturalWidth) return;
        const factor = Math.min(1, MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
        const width = Math.max(1, Math.round(image.naturalWidth * factor));
        const height = Math.max(1, Math.round(image.naturalHeight * factor));
        const base = baseCanvasRef.current;
        const result = resultCanvasRef.current;
        const overlay = maskCanvasRef.current;
        if (!base || !result || !overlay) {
            setImageLoading(false); setError('No se pudo preparar el espacio de visualización. Vuelve a elegir la fotografía.');
            return;
        }
        [base, result, overlay].forEach((canvas) => { canvas.width = width; canvas.height = height; });
        sizeRef.current = { width, height };
        try { base.getContext('2d').drawImage(image, 0, 0, width, height); }
        catch {
            setImageLoading(false); setImageReady(false);
            setError('No se pudo preparar la fotografía. Prueba con un archivo JPG, PNG o WEBP más pequeño.');
            return;
        }
        setImageReady(true); setImageLoading(false); setError(''); setZoom(1);
        const project = restoreProjectRef.current;
        const canRestore = project && project.width === width && project.height === height && project.surfaces?.every((surface) => surface.mask?.length === width * height);
        if (canRestore) {
            const restored = project.surfaces.map((surface) => ({ ...surface, mask: Uint8Array.from(surface.mask), maskWidth: width, maskHeight: height, refined: true }));
            setSurfaces(restored); setActiveSurfaceId(restored.find((surface) => surface.productId)?.id || restored[0]?.id || '');
            setAnalysisStatus('ready'); setAnalysisSize({ width, height }); setNotice('Proyecto restaurado en este dispositivo.');
            restoreProjectRef.current = null;
            return;
        }
        const file = imageFileRef.current;
        if (file) analyzePhoto(file, width, height);
    };

    const imageFileRef = useRef(null);

    const acceptFile = (file) => {
        if (!file) return;
        const validMime = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
        const extension = file.name.split('.').pop()?.toLowerCase();
        if (!validMime && !['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
            setError('Formato no compatible. Elige una imagen JPG, PNG o WEBP.'); return;
        }
        if (file.size > MAX_BYTES) { setError('La imagen supera el límite de 12 MB. Elige un archivo más ligero.'); return; }
        analysisAbortRef.current?.abort(); selectionAbortRef.current?.abort();
        restoreProjectRef.current = null; imageFileRef.current = file;
        buffersRef.current.clear();
        sizeRef.current = { width: 0, height: 0 };
        setCanvasFit({ width: 0, height: 0 });
        [baseCanvasRef.current, resultCanvasRef.current, maskCanvasRef.current].forEach((canvas) => { if (canvas) { canvas.width = 1; canvas.height = 1; } });
        setError(''); setNotice(''); setSurfaces([]); setActiveSurfaceId(''); setAnalysisId('');
        setAnalysisStatus('idle'); setImageReady(false); setImageLoading(true); setCompare(false); setShowOriginal(false);
        setFileName(file.name); setImageUrl(URL.createObjectURL(file));
    };

    const clearImage = () => {
        analysisAbortRef.current?.abort(); selectionAbortRef.current?.abort();
        imageFileRef.current = null; buffersRef.current.clear();
        setImageUrl(''); setFileName(''); setImageReady(false); setImageLoading(false);
        setAnalysisStatus('idle'); setAnalysisId(''); setSurfaces([]); setActiveSurfaceId(''); setError('');
        setNotice('Sube una fotografía para comenzar el análisis automático.'); setCompare(false); setShowOriginal(false);
        if (inputRef.current) inputRef.current.value = '';
    };

    const sourcePoint = (event) => mapPointerToImage(event.clientX, event.clientY,
        maskCanvasRef.current.getBoundingClientRect(), sizeRef.current.width, sizeRef.current.height);

    const surfaceAtPoint = (point) => {
        if (analysisStatus !== 'ready') return null;
        return [...surfaces].reverse().find((surface) => maskContainsPoint(surface.mask, surface.maskWidth, surface.maskHeight,
            sizeRef.current.width, sizeRef.current.height, point)) || null;
    };

    const handlePointerMove = (event) => {
        if (!imageReady || compare || showOriginal || selectingSurfaceId) return;
        const surface = surfaceAtPoint(sourcePoint(event));
        const nextId = surface?.id || '';
        if (nextId !== hoveredSurfaceId) setHoveredSurfaceId(nextId);
    };

    const handleSurfaceClick = async (event) => {
        if (!imageReady || analysisStatus !== 'ready' || compare || showOriginal || selectingSurfaceId) return;
        const candidate = surfaceAtPoint(sourcePoint(event));
        if (!candidate) { setNotice('Haz clic sobre una superficie detectada para seleccionarla.'); return; }
        if (candidate.refined) {
            setActiveSurfaceId(candidate.id);
            setNotice(`Superficie seleccionada: ${candidate.name}. Elige el acabado que deseas visualizar.`);
            return;
        }
        selectionAbortRef.current?.abort();
        const controller = new AbortController(); selectionAbortRef.current = controller;
        setSelectingSurfaceId(candidate.id); setError('');
        setNotice(`Refinando ${candidate.name} y protegiendo los objetos visibles…`);
        const x = Math.floor(sourcePoint(event).x * analysisSize.width / sizeRef.current.width);
        const y = Math.floor(sourcePoint(event).y * analysisSize.height / sizeRef.current.height);
        try {
            const result = await refineShowroomSurface({ analysisId, surfaceId: candidate.id, x, y }, controller.signal);
            if (controller.signal.aborted) return;
            const refinedMask = decodeBinaryMask(result.mask, analysisSize.width, analysisSize.height);
            setSurfaces((current) => current.map((surface) => surface.id === candidate.id ? {
                ...surface,
                mask: refinedMask,
                bbox: result.bbox || surface.bbox,
                quad: result.quad || surface.quad,
                confidence: result.confidence ?? surface.confidence,
                refined: true,
            } : surface));
            setActiveSurfaceId(candidate.id);
            setNotice(`Superficie seleccionada: ${candidate.name}. Elige el acabado que deseas visualizar.`);
        } catch (selectionError) {
            if (controller.signal.aborted) return;
            setError(selectionError.message || 'No se pudo identificar esta superficie con suficiente confianza. Haz clic en otra zona.');
            setNotice('No se aplicó ningún material porque la superficie no pudo confirmarse.');
        } finally { if (!controller.signal.aborted) setSelectingSurfaceId(''); }
    };

    const chooseProduct = (product) => {
        if (!activeSurface || !activeSurface.refined) return;
        setSurfaces((current) => current.map((surface) => surface.id === activeSurface.id
            ? { ...surface, productId: product.id, scale: 100, rotation: 0, orientation: product.defaultOrientation }
            : surface));
        setNotice(`${product.name} aplicado a ${activeSurface.name}. Puedes probar otro acabado cuando quieras.`);
    };

    const saveProject = async () => {
        if (!imageReady || !surfaces.length) return;
        setSaving(true);
        try {
            const payload = {
                name: fileName,
                image: resultCanvasRef.current.toDataURL('image/jpeg', 0.88),
                original: baseCanvasRef.current.toDataURL('image/jpeg', 0.9),
                surfaces: surfaces.map((surface) => ({ ...surface, mask: surface.mask.slice() })),
                width: sizeRef.current.width,
                height: sizeRef.current.height,
                savedAt: new Date().toISOString(),
            };
            await saveShowroomProject(payload); setSaved(true); setNotice('Diseño guardado en este dispositivo.');
        } catch { setError('No se pudo guardar el proyecto en este dispositivo. Descarga la imagen para conservar el resultado.'); }
        finally { setSaving(false); }
    };

    const restoreOriginal = () => {
        setSurfaces((current) => current.map((surface) => ({ ...surface, productId: null, visible: true })));
        setShowOriginal(false); setCompare(false); setNotice('Se restauró la fotografía original en la vista.');
    };

    const changeZoom = (amount) => setZoom((current) => Math.max(0.5, Math.min(2.4, Math.round((current + amount) * 100) / 100)));
    const downloadResult = () => {
        const canvas = resultCanvasRef.current;
        if (!canvas || !imageReady) return;
        const link = document.createElement('a'); link.download = 'diseno-arkicons.jpg';
        link.href = canvas.toDataURL('image/jpeg', 0.92); link.click();
    };
    const compareClip = compare && !showOriginal ? `inset(0 0 0 ${comparePosition}%)` : 'none';

    return (
        <div className="showroom-page showroom-v2 ai-showroom">
            <header className="showroom-topbar">
                <h1 className="visually-hidden">Visualizador de acabados con inteligencia artificial</h1>
                <div className="showroom-brand"><span className="brand-mark">A</span><span>ARKICONS <small>VISUALIZADOR DE ACABADOS</small></span></div>
                <div className="project-title"><span>PROYECTO</span><strong>{fileName || 'Espacio sin título'}</strong></div>
                <div className="topbar-actions"><button onClick={restoreOriginal} disabled={!imageReady || !surfaces.some((surface) => surface.productId)}><i className="fas fa-sync-alt" /> <span>Restaurar</span></button><button className="save-project" onClick={saveProject} disabled={!imageReady || !surfaces.length || saving}><i className={`fas ${saved ? 'fa-check' : saving ? 'fa-spinner fa-spin' : 'fa-save'}`} /> {saved ? 'Guardado' : saving ? 'Guardando' : 'Guardar'}</button></div>
            </header>

            <p className={`showroom-service-notice showroom-service-${serviceStatus}`} role="status">
                <i className={`fas ${serviceStatus === 'ready' ? 'fa-circle-check' : serviceStatus === 'checking' ? 'fa-spinner fa-spin' : 'fa-circle-exclamation'}`} aria-hidden="true" />
                {serviceStatus === 'ready' ? 'Servicio conectado · refinamiento SAM 2.1 configurado.' : serviceStatus === 'limited' ? 'Servicio conectado, pero falta configurar SAM 2.1 para refinar superficies.' : serviceStatus === 'checking' ? 'Comprobando el servicio de visualización…' : 'Servicio de IA desconectado. Para analizar fotos, inicia el backend local o configura un servicio accesible.'}
            </p>

            <section className="showroom-layout" aria-label="Herramientas de visualización">
                <aside className="showroom-control-panel">
                    <section className="control-section upload-control">
                        <div className="control-heading"><span className="control-number">01</span><div><h2>Fotografía</h2><p>Sube una fotografía del espacio que deseas renovar.</p></div></div>
                        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { acceptFile(event.target.files[0]); event.target.value = ''; }} />
                        {!imageUrl ? <div className="upload-drop" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); acceptFile(event.dataTransfer.files[0]); }}><i className="far fa-image" /><strong>Sube tu fotografía</strong><small>JPG, PNG o WEBP · Máximo 12 MB</small><button onClick={() => inputRef.current?.click()}>Subir fotografía</button></div> : <div className="file-summary"><i className={`fas ${imageLoading ? 'fa-spinner fa-spin' : 'fa-check-circle'}`} /><span title={fileName}>{imageLoading ? 'Cargando fotografía…' : fileName}</span><button onClick={() => inputRef.current?.click()} aria-label="Reemplazar fotografía"><i className="fas fa-repeat" /></button><button onClick={clearImage} aria-label="Quitar fotografía"><i className="fas fa-trash" /></button></div>}
                        {error && <p className="showroom-message error-message" role="alert">{error}</p>}
                    </section>

                    <section className="control-section surface-control">
                        <div className="control-heading"><span className="control-number">02</span><div><h2>Superficies detectadas</h2><p>Haz clic en una zona de la fotografía.</p></div></div>
                        <p className={`ai-status ai-status-${analysisStatus}`} role="status"><i className={`fas ${analysisStatus === 'loading' ? 'fa-spinner fa-spin' : analysisStatus === 'ready' ? 'fa-check-circle' : analysisStatus === 'error' ? 'fa-circle-exclamation' : 'fa-wand-magic-sparkles'}`} />{analysisStatus === 'loading' ? 'Analizando tu espacio con inteligencia artificial…' : analysisStatus === 'ready' ? notice : analysisStatus === 'empty' ? notice : analysisStatus === 'error' ? 'No se pudo completar la detección automática.' : 'Las superficies se mostrarán después del análisis.'}</p>
                        {analysisStatus === 'ready' && <div className="surface-list">{surfaces.map((surface) => <button key={surface.id} className={`surface-row ${surface.id === activeSurfaceId ? 'active' : ''}`} onClick={() => { setActiveSurfaceId(surface.id); setNotice(`Superficie seleccionada: ${surface.name}. Elige el acabado que deseas visualizar.`); }}><span className="surface-select"><i className={`fas ${surface.type === 'floor' ? 'fa-border-all' : surface.type === 'ceiling' ? 'fa-house' : 'fa-square'}`} /><span>{surface.name}<small>{surfaceTypes.find((item) => item.id === surface.type)?.label} · {Math.round(surface.confidence * 100)}% de confianza</small></span></span><i className={`fas ${surface.id === activeSurfaceId ? 'fa-check-circle' : 'fa-arrow-pointer'}`} /></button>)}</div>}
                        {selectingSurfaceId && <small className="selection-progress">Refinando los límites y protegiendo objetos visibles…</small>}
                    </section>

                    <section className="control-section catalog-control">
                        <div className="control-heading"><span className="control-number">03</span><div><h2>Elige el acabado que deseas visualizar</h2><p>{activeSurface ? `Opciones compatibles con ${activeSurface.name}.` : 'Selecciona primero una superficie detectada.'}</p></div></div>
                        <select className="catalog-filter" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} aria-label="Filtrar acabados" disabled={!activeSurface}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
                        <div className="product-list">{visibleProducts.map((product) => <button key={product.id} className={`product-card-mini ${activeSurface?.productId === product.id ? 'selected' : ''}`} onClick={() => chooseProduct(product)} disabled={!imageReady || !activeSurface?.refined}><img src={product.thumbnail} alt="" /><span><strong>{product.name}</strong><small>{product.category}</small></span><i className={`fas ${activeSurface?.productId === product.id ? 'fa-check-circle' : 'fa-plus'}`} /></button>)}</div>
                        {!activeSurface && <p className="empty-products">El catálogo se activará al seleccionar una superficie detectada.</p>}
                        {activeSurface?.productId && <div className="material-controls"><strong>{showroomProducts.find((item) => item.id === activeSurface.productId)?.name}</strong><label>Escala <b>{activeSurface.scale}%</b><input type="range" min="60" max="160" value={activeSurface.scale} onChange={(event) => setSurfaces((current) => current.map((surface) => surface.id === activeSurface.id ? { ...surface, scale: Number(event.target.value) } : surface))} /></label><label>Orientación<select value={activeSurface.orientation} onChange={(event) => setSurfaces((current) => current.map((surface) => surface.id === activeSurface.id ? { ...surface, orientation: event.target.value } : surface))}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select></label><button onClick={() => setSurfaces((current) => current.map((surface) => surface.id === activeSurface.id ? { ...surface, productId: null } : surface))}><i className="fas fa-trash" /> Retirar acabado</button></div>}
                    </section>
                </aside>

                <section className="showroom-stage-panel">
                    <div className="stage-toolbar"><div className="stage-status"><span className={analysisStatus === 'ready' ? 'ready' : ''} />{analysisStatus === 'loading' ? 'ANÁLISIS EN CURSO' : analysisStatus === 'ready' ? 'SUPERFICIES LISTAS' : 'ESPERANDO FOTOGRAFÍA'}<small>{imageReady ? `${sizeRef.current.width} × ${sizeRef.current.height} px${analysisStatus === 'ready' ? ` · ${surfaces.length} superficie${surfaces.length === 1 ? '' : 's'}` : ''}` : 'Sube una fotografía para comenzar'}</small></div><div className="stage-tools"><button onClick={() => changeZoom(-0.15)} disabled={!imageReady} title="Alejar"><i className="fas fa-minus" /></button><span>{Math.round(zoom * 100)}%</span><button onClick={() => changeZoom(0.15)} disabled={!imageReady} title="Acercar"><i className="fas fa-plus" /></button><button onClick={() => setZoom(1)} disabled={!imageReady} title="Restablecer tamaño"><i className="fas fa-compress-arrows-alt" /></button><span className="stage-divider" /><button className={compare ? 'selected' : ''} onClick={() => { setCompare((current) => !current); setShowOriginal(false); }} disabled={!imageReady || !surfaces.some((surface) => surface.productId)}><i className="fas fa-columns" /> Comparar</button><button className={showOriginal ? 'selected' : ''} onClick={() => { setShowOriginal((current) => !current); setCompare(false); }} disabled={!imageReady}><i className="far fa-image" /> Original</button></div></div>

                    <div ref={roomViewRef} className={`room-view ${imageReady ? 'loaded' : ''}`} onWheel={(event) => { if (imageReady) { event.preventDefault(); changeZoom(event.deltaY < 0 ? 0.08 : -0.08); } }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); acceptFile(event.dataTransfer.files[0]); }}>
                        {imageUrl && <img ref={originalImageRef} src={imageUrl} alt="" className="source-image-hidden" onLoad={initializePhoto} onError={() => { setImageLoading(false); setImageReady(false); setAnalysisStatus('error'); setError('No se pudo abrir esta imagen. Prueba con otro archivo JPG, PNG o WEBP.'); }} />}
                        {imageUrl ? <>
                            <div className={`canvas-stack ${imageReady ? '' : 'canvas-stack-pending'}`} style={{ width: canvasFit.width || undefined, height: canvasFit.height || undefined, transform: `scale(${zoom})` }}>
                                <canvas ref={baseCanvasRef} className="base-canvas" role="img" aria-label="Fotografía original" aria-hidden={!showOriginal && !compare} />
                                <canvas ref={resultCanvasRef} className="result-canvas" role="img" aria-label="Resultado de la visualización de acabados" aria-hidden={showOriginal} style={{ display: showOriginal ? 'none' : 'block', clipPath: compare ? compareClip : 'none' }} />
                                <canvas ref={maskCanvasRef} className={`selection-canvas ${compare || showOriginal ? 'hidden' : ''} ${analysisStatus === 'ready' ? 'surface-clickable' : ''}`} onPointerMove={handlePointerMove} onPointerLeave={() => setHoveredSurfaceId('')} onPointerDown={handleSurfaceClick} role="img" aria-label="Mapa visual de superficies detectadas; también puedes elegir una superficie en la lista del panel" />
                                {compare && <div className="compare-line" style={{ left: `${comparePosition}%` }} />}
                            </div>
                            {!imageReady && <div className="image-loading" role="status"><i className={`fas ${imageLoading ? 'fa-spinner fa-spin' : 'fa-circle-exclamation'}`} /><strong>{imageLoading ? 'Cargando tu fotografía…' : 'No se pudo mostrar la fotografía'}</strong><small>{imageLoading ? 'La fotografía se mostrará al terminar la carga.' : 'Elige otro archivo para continuar.'}</small></div>}
                        </> : <div className="empty-workspace"><div className="empty-architectural-mark"><span /><span /><span /></div><h2>Tu espacio comienza aquí</h2><p>Sube una fotografía para que la inteligencia artificial identifique paredes y pisos.</p><button onClick={() => inputRef.current?.click()}>Subir fotografía</button></div>}
                        {compare && imageReady && <><div className="compare-labels"><span>ORIGINAL</span><span>RESULTADO</span></div><input className="compare-hit-area" type="range" min="5" max="95" value={comparePosition} aria-label="Comparar original y resultado" onChange={(event) => setComparePosition(Number(event.target.value))} /></>}
                    </div>
                    <div className="stage-bottom"><div className="stage-message"><i className="fas fa-info-circle" />{notice}</div><button onClick={downloadResult} disabled={!imageReady}><i className="fas fa-download" /> Descargar resultado</button></div>
                </section>
            </section>
        </div>
    );
};

export default Showroom;
