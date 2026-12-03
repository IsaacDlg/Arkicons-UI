import React, { useEffect, useRef, useState } from 'react';
import { quoteHref } from '../data/catalogProducts.mjs';
import ProductColorModal from './ProductColorModal';
import './WpcColorCatalog.css';

export const tejasColorData = [
    {
        id: 'naranja',
        name: 'Naranja',
        tone: '#d95b26',
        description:
            'Teja española PVC de perfil ondulado tradicional en tono naranja, pensada para cubiertas residenciales y comerciales.',
        measurements: [
            ['Ancho total', '1,05 m'],
            ['Ancho útil', '0,95 m'],
            ['Espesor', '2,5 mm'],
            ['Rango de largos disponibles', '2,40 m a 7,00 m'],
        ],
        slides: [
            {
                image: '/images/tejas/teja-naranja/muestra-tnaranja.jpg',
                alt: 'Portada Arkicons de teja española PVC naranja con sus características y detalles',
            },
            {
                image: '/images/tejas/teja-naranja/teja-naranja-hd.jpg',
                alt: 'Teja española PVC en color Naranja con cubierta residencial de fondo',
            },
            {
                image: '/images/tejas/teja-naranja/20261123_154302.jpg',
                alt: 'Muestra física de teja española PVC en color Naranja',
            },
            {
                image: '/images/tejas/teja-naranja/20261123_154329.jpg',
                alt: 'Detalle lateral de teja española PVC en color Naranja',
            },
        ],
    },
    {
        id: 'terracota',
        name: 'Terracota',
        tone: '#a64d36',
        description:
            'Teja española PVC de perfil ondulado tradicional en tono terracota, ideal para viviendas y proyectos arquitectónicos.',
        measurements: [
            ['Ancho total', '1,05 m'],
            ['Ancho útil', '0,95 m'],
            ['Espesor', '2,5 mm'],
            ['Rango de largos disponibles', '2,40 m a 7,00 m'],
        ],
        slides: [
            {
                image: '/images/tejas/teja-terracota/muestra-tterracota.jpg',
                alt: 'Portada Arkicons de teja española PVC terracota con sus características y detalles',
            },
            {
                image: '/images/tejas/teja-terracota/teja-terracota.jpg',
                alt: 'Teja española PVC en color Terracota con cubierta residencial de fondo',
            },
            {
                image: '/images/tejas/teja-terracota/casa-terracota.jpg',
                alt: 'Vivienda con cubierta completa de teja española PVC Terracota',
            },
            {
                image: '/images/tejas/teja-terracota/teja-terracota-percha.jpg',
                alt: 'Láminas apiladas de teja española PVC color Terracota',
            },
        ],
    },
    {
        id: 'gris',
        name: 'Gris',
        tone: '#6b7075',
        description:
            'Teja española PVC de perfil ondulado en tono gris sobrio, ideal para cubiertas contemporáneas residenciales y comerciales.',
        measurements: [
            ['Ancho total', '1,05 m'],
            ['Ancho útil', '0,95 m'],
            ['Espesor', '2,5 mm'],
            ['Largos disponibles', 'Hasta 6,00 m'],
        ],
        slides: [
            {
                image: '/images/tejas/teja-gris/Gemini_Generated_Image_7pz3d67pz3d67pz3.jpg',
                alt: 'Portada Arkicons de teja española PVC gris con sus características y detalles',
            },
            {
                image: '/images/tejas/teja-gris/teja-gris.jpg',
                alt: 'Teja española PVC en color Gris con cubierta residencial de fondo',
            },
            {
                image: '/images/tejas/teja-gris/casa-gris.jpg',
                alt: 'Vivienda con cubierta instalada en teja española PVC Gris',
            },
            {
                image: '/images/tejas/teja-gris/teja-gris-percha.jpg',
                alt: 'Láminas apiladas de teja española PVC color Gris',
            },
        ],
    },
    {
        id: 'transparente',
        name: 'Transparente',
        tone: '#e5eaee',
        description:
            'Teja española de perfil ondulado en acabado transparente para permitir el paso de luz natural en cubiertas, pérgolas e invernaderos.',
        measurements: [
            ['Ancho total', '1,05 m'],
            ['Ancho útil', '0,95 m'],
            ['Espesor', '2,5 mm'],
            ['Largos disponibles', 'Hasta 6,00 m'],
        ],
        slides: [
            {
                image: '/images/tejas/teja-transparente/muestra-ttransparente.jpg',
                alt: 'Portada Arkicons de teja española transparente con sus características y detalles',
            },
            {
                image: '/images/tejas/teja-transparente/teja-transparente.jpg',
                alt: 'Teja española PVC en acabado Transparente sobre fondo neutro',
            },
            {
                image: '/images/tejas/teja-transparente/muestra-teja-transparente.webp',
                alt: 'Cubierta con teja española transparente instalada para iluminación natural',
            },
            {
                image: '/images/tejas/teja-transparente/teja-transparente-percha.jpg',
                alt: 'Muestra de perfil en teja española transparente',
            },
        ],
    },
    {
        id: 'opal',
        name: 'Opal',
        tone: '#f2f1ed',
        description:
            'Teja española de perfil ondulado en acabado opal translúcido, diseñada para difuminar la luz natural en cubiertas y espacios exteriores.',
        measurements: [
            ['Ancho total', '1,05 m'],
            ['Ancho útil', '0,95 m'],
            ['Espesor', '2,5 mm'],
            ['Largos disponibles', 'Hasta 6,00 m'],
        ],
        slides: [
            {
                image: '/images/tejas/teja-opal/Gemini_Generated_Image_kcgr3zkcgr3zkcgr.jpg',
                alt: 'Portada Arkicons de teja colonial Opal con sus características y detalles',
            },
            {
                image: '/images/tejas/teja-opal/Gemini_Generated_Image_a6cggea6cggea6cg.jpg',
                alt: 'Teja española PVC en color Opal con vivienda residencial de fondo',
            },
            {
                image: '/images/tejas/teja-opal/Gemini_Generated_Image_u94i31u94i31u94i.jpg',
                alt: 'Detalle de perfil ondulado en teja española Opal',
            },
            {
                image: '/images/tejas/teja-opal/1795751206722.jpg',
                alt: 'Muestra física de teja española en color Opal',
            },
        ],
    },
];

const TejaColorCard = ({ item, onOpenDetail }) => {
    const [idx, setIdx] = useState(0);
    const [slideDir, setSlideDir] = useState(0);
    const touchRef = useRef(null);
    const hoverTimerRef = useRef(null);
    const total = item.slides.length;
    const slide = item.slides[idx] || item.slides[0];
    const lengthLabel = item.measurements.find(([k]) => k.toLowerCase().includes('largo'))?.[1] || '1,05 × 0,95 m útil';

    const goSlide = (dir, event) => {
        if (event) {
            event.stopPropagation();
            stopHoverPreview();
        }
        setSlideDir(dir);
        setIdx((prev) => (prev + dir + total) % total);
    };

    const goPrev = (event) => goSlide(-1, event);
    const goNext = (event) => goSlide(1, event);

    const stopHoverPreview = () => {
        if (hoverTimerRef.current) {
            window.clearInterval(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    };
    const startHoverPreview = () => {
        stopHoverPreview();
        if (total > 1) hoverTimerRef.current = window.setInterval(() => goSlide(1), 2000);
    };
    const resetHoverPreview = () => {
        stopHoverPreview();
        setIdx(0);
        setSlideDir(0);
    };

    useEffect(() => () => stopHoverPreview(), []);

    const handleTouchStart = (e) => { touchRef.current = e.touches[0].clientX; };
    const handleTouchEnd = (e) => {
        if (touchRef.current === null) return;
        const delta = touchRef.current - e.changedTouches[0].clientX;
        touchRef.current = null;
        if (total > 1 && Math.abs(delta) >= 40) goSlide(delta > 0 ? 1 : -1);
    };

    const handleCardKeyDown = (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpenDetail(item, idx);
        }
    };

    return (
        <article
            className="wpc-shop-card wpc-shop-card-interactive"
            onClick={() => onOpenDetail(item, idx)}
            onKeyDown={handleCardKeyDown}
            tabIndex={0}
            aria-label={`Teja española PVC color ${item.name}. Ver detalle`}
        >
            <div
                className="wpc-shop-img-wrap tejas-shop-img-wrap"
                onMouseEnter={startHoverPreview}
                onMouseLeave={resetHoverPreview}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <img
                    key={slide.image}
                    src={slide.image}
                    alt={slide.alt}
                    loading="lazy"
                    width="800"
                    height="800"
                    className={`wpc-shop-slide-${slideDir > 0 ? 'left' : slideDir < 0 ? 'right' : 'none'}`}
                />
                {total > 1 && (
                    <>
                        <button
                            className="wpc-shop-arrow wpc-shop-arrow-l"
                            type="button"
                            onClick={goPrev}
                            aria-label="Imagen anterior"
                        >
                            <i className="fas fa-chevron-left" aria-hidden="true" />
                        </button>
                        <button
                            className="wpc-shop-arrow wpc-shop-arrow-r"
                            type="button"
                            onClick={goNext}
                            aria-label="Imagen siguiente"
                        >
                            <i className="fas fa-chevron-right" aria-hidden="true" />
                        </button>

                    </>
                )}
            </div>
            <div className="wpc-shop-body">
                <div className="wpc-shop-name-row">
                    <span className="wpc-shop-swatch" style={{ backgroundColor: item.tone }} aria-hidden="true" />
                    <h3>{item.name}</h3>
                </div>
                <p>Teja española PVC · Largos: {lengthLabel}</p>
                <a
                    className="wpc-shop-cta"
                    href={quoteHref(`Teja española PVC color ${item.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Cotizar Teja española PVC color ${item.name} por WhatsApp`}
                >
                    <i className="fab fa-whatsapp" aria-hidden="true" /> Cotizar
                </a>
            </div>
        </article>
    );
};

const TejasColorCatalog = ({ compact = false }) => {
    const [selected, setSelected] = useState(null);

    return (
        <section className={`wpc-shop-section${compact ? ' wpc-shop-section-compact' : ''}`} aria-labelledby="tejas-shop-title">
            <div className="wpc-shop-header">
                <h2 id="tejas-shop-title">Teja española</h2>
            </div>
            <div className="wpc-shop-grid tejas-shop-grid">
                {tejasColorData.map((item) => (
                    <TejaColorCard
                        key={item.id}
                        item={item}
                        onOpenDetail={(colorItem, initialSlide) => setSelected({ item: colorItem, initialSlide })}
                    />
                ))}
            </div>
            <ProductColorModal
                isOpen={Boolean(selected)}
                onClose={() => setSelected(null)}
                productName="Teja española PVC"
                categoryLabel="CUBIERTAS · ARKICONS"
                item={selected?.item}
                initialSlide={selected?.initialSlide || 0}
            />
        </section>
    );
};

export default TejasColorCatalog;
