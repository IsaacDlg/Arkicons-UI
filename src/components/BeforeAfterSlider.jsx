import React, { useCallback, useRef, useState } from 'react';
import './BeforeAfterSlider.css';

export const transformationPairs = [
    {
        id: 'transformacion-1',
        title: 'Renovación de showroom con paneles y mármol PVC',
        description: 'Un espacio comercial transformado con paneles decorativos, mármol PVC e iluminación.',
        beforeImage: '/images/comparativas/oficina-antes.jpg',
        afterImage: '/images/comparativas/oficina-despues.jpg',
        altBefore: 'Área comercial antes de instalar los revestimientos decorativos',
        altAfter: 'Showroom terminado con paneles decorativos y mármol PVC',
    },
    {
        id: 'transformacion-2',
        title: 'Sala con panel ranurado WPC',
        description: 'Una pared sencilla se convierte en un punto focal cálido con panel ranurado WPC.',
        beforeImage: '/images/comparativas/wpc-3-antes.webp',
        afterImage: '/images/comparativas/wpc-3-despues.webp',
        altBefore: 'Sala antes de instalar el panel ranurado WPC',
        altAfter: 'Sala renovada con pared de acento en panel ranurado WPC color madera',
    },
    {
        id: 'transformacion-3',
        title: 'Sala moderna con panel ranurado WPC',
        description: 'Compara el espacio en obra gris con una sala terminada con paneles ranurados y luz ambiental.',
        beforeImage: '/images/comparativas/panel-ranurado-antes.webp',
        afterImage: '/images/comparativas/panel-ranurado-despues.webp',
        altBefore: 'Sala en obra gris antes de revestir la pared',
        altAfter: 'Sala moderna terminada con pared de panel ranurado WPC',
    },
];

export const BeforeAfterItem = ({ pair }) => {
    const [sliderPos, setSliderPos] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);

    const updatePosition = useCallback((clientX) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const offsetX = clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
        setSliderPos(percentage);
    }, []);

    const onPointerDown = (e) => {
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updatePosition(e.clientX);
    };

    const onPointerMove = (e) => {
        if (!isDragging) return;
        updatePosition(e.clientX);
    };

    const onPointerUp = (e) => {
        setIsDragging(false);
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (_) {}
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setSliderPos((prev) => Math.max(0, prev - 5));
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setSliderPos((prev) => Math.min(100, prev + 5));
        }
    };

    return (
        <div className="ba-card">
            <div
                ref={containerRef}
                className="ba-container"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                role="region"
                aria-label={`Comparador antes y después: ${pair.title}`}
            >
                {/* Imagen del Después (Fondo Completo) */}
                <img
                    className="ba-image ba-image-after"
                    src={pair.afterImage}
                    alt={pair.altAfter}
                    loading="lazy"
                    draggable="false"
                />

                {/* Imagen del Antes (Recortada según sliderPos) */}
                <div
                    className="ba-before-wrapper"
                    style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
                >
                    <img
                        className="ba-image ba-image-before"
                        src={pair.beforeImage}
                        alt={pair.altBefore}
                        loading="lazy"
                        draggable="false"
                    />
                </div>

                {/* Etiquetas Antes / Después */}
                <span
                    className="ba-badge ba-badge-before"
                    style={{ opacity: sliderPos < 15 ? 0 : 1 }}
                >
                    Antes
                </span>
                <span
                    className="ba-badge ba-badge-after"
                    style={{ opacity: sliderPos > 85 ? 0 : 1 }}
                >
                    Después
                </span>

                {/* Línea divisoria y botón deslizable */}
                <div
                    className="ba-divider"
                    style={{ left: `${sliderPos}%` }}
                    tabIndex="0"
                    role="slider"
                    aria-label={`Control de antes y después para ${pair.title}`}
                    aria-valuenow={Math.round(sliderPos)}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    onKeyDown={onKeyDown}
                >
                    <div className="ba-handle" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                            <path d="M8.5 7l-5 5 5 5V7zm7 0v10l5-5-5-5z" />
                        </svg>
                    </div>
                </div>
            </div>
            <div className="ba-meta">
                <h3>{pair.title}</h3>
                <p>{pair.description}</p>
            </div>
        </div>
    );
};

export const BeforeAfterSection = ({
    title = '¿Imaginas tus paredes así?',
    subtitle = 'Desliza el botón central en cada ambiente para comprobar la transformación antes y después de revestir con Mármol PVC Arkicons.',
    showCta = true,
}) => {
    return (
        <section className="ba-section" aria-labelledby="ba-section-title">
            <div className="ba-header">
                <span className="ba-kicker">TRANSFORMACIÓN DE ESPACIOS</span>
                <h2 id="ba-section-title">{title}</h2>
                {subtitle && <p className="ba-subtitle">{subtitle}</p>}
            </div>

            <div className="ba-grid">
                {transformationPairs.map((pair) => (
                    <BeforeAfterItem key={pair.id} pair={pair} />
                ))}
            </div>

            {showCta && (
                <div className="ba-cta-strip">
                    <p>¿Quieres lograr este acabado en tu sala, cocina o baño?</p>
                    <a
                        href="https://wa.me/593987676761?text=Hola%20Arkicons%2C%20vi%20la%20transformaci%C3%B3n%20con%20M%C3%A1rmol%20PVC%20y%20quiero%20cotizar%20para%20mis%20paredes."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ba-cta-button"
                    >
                        <i className="fab fa-whatsapp" aria-hidden="true" /> Cotizar Mármol PVC por WhatsApp
                    </a>
                </div>
            )}
        </section>
    );
};

export default BeforeAfterSection;
