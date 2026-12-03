import React, { useRef, useState } from 'react';
import { quoteHref } from '../data/catalogProducts.mjs';
import ProductColorModal from './ProductColorModal';
import './WpcColorCatalog.css';

/* ── Datos del catálogo WPC por color ── */
export const wpcColorData = [
    {
        id: 'negro-mate',
        name: 'Negro Mate',
        tone: '#1b1d1f',
        description:
            'Panel decorativo ranurado WPC en tono negro mate para muros de acento contemporáneos y espacios interiores.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/negro-mate.jpg', alt: 'Panel ranurado WPC Negro Mate sobre escritorio de estudio' },
            { image: '/images/wpc/colores/panel-wpc-negro-instalacion.jpg', alt: 'Panel WPC Negro instalado en muro interior con iluminación cenital' },
            { image: '/images/wpc/colores/panel-wpc-negro-instalacion-2.jpg', alt: 'Ambiente interior revestido con panel WPC Negro' },
        ],
    },
    {
        id: 'gris-grafito',
        name: 'Gris Grafito',
        tone: '#6d7276',
        description:
            'Panel decorativo ranurado WPC en tono gris grafito, ideal para revestimientos interiores modernos.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/gris-grafito.jpg', alt: 'Panel ranurado WPC Gris Grafito sobre escritorio de estudio' },
            { image: '/images/wpc/colores/panel-wpc-gris-instalacion.jpg', alt: 'Sala con pared revestida en panel WPC Gris Grafito' },
        ],
    },
    {
        id: 'nogal-clasico',
        name: 'Nogal Clásico',
        tone: '#8b5732',
        description:
            'Panel decorativo ranurado WPC con veta cálida tono nogal clásico para salas, oficinas y comercios.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/nogal-clasico.jpg', alt: 'Panel ranurado WPC Nogal Clásico sobre escritorio de estudio' },
            { image: '/images/wpc/colores/panel-wpc-nogal-instalacion-1.jpg', alt: 'Sala de TV con panel WPC Nogal instalado' },
            { image: '/images/wpc/colores/panel-wpc-nogal-instalacion-tv.jpg', alt: 'Pared de televisor con panel WPC Nogal e iluminación cálida' },
        ],
    },
    {
        id: 'roble-negro',
        name: 'Roble y Negro',
        tone: '#4d3a27',
        description:
            'Panel ranurado WPC bicolor con listones tono roble sobre fondo negro para destacar muros interiores.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/roble-negro.jpg', alt: 'Panel ranurado WPC con listones Roble sobre fondo Negro' },
            { image: '/images/wpc/colores/panel-wpc-roble-natural-instalacion.jpg', alt: 'Comedor moderno con panel WPC tono roble' },
        ],
    },
    {
        id: 'roble-cobre',
        name: 'Roble Filo Cobre',
        tone: '#b58d63',
        description:
            'Panel ranurado WPC en tono roble claro con detalles metálicos en color cobre para acabados interiores.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/roble-cobre.jpg', alt: 'Panel ranurado WPC Roble con detalle metálico cobre' },
        ],
    },
    {
        id: 'marmol-blanco',
        name: 'Mármol Blanco',
        tone: '#e8e5df',
        description:
            'Panel ranurado WPC en acabado mármol blanco con vetas grises para muros interiores luminosos.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/marmol-blanco.jpg', alt: 'Panel ranurado WPC acabado Mármol Blanco con vetas grises' },
        ],
    },
    {
        id: 'marmol-crema-dorado',
        name: 'Mármol Crema Dorado',
        tone: '#e2d7c2',
        description:
            'Panel ranurado WPC en acabado mármol crema con líneas doradas para revestimientos decorativos.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/marmol-crema-dorado.jpg', alt: 'Panel ranurado WPC Mármol Crema con líneas doradas' },
        ],
    },
    {
        id: 'marmol-negro-dorado',
        name: 'Mármol Negro Dorado',
        tone: '#1f1c18',
        description:
            'Panel ranurado WPC acabado mármol negro con vetas doradas para espacios interiores de alto contraste.',
        measurements: [['Medidas indicadas', '2,90 × 0,15 m']],
        slides: [
            { image: '/images/wpc/catalogo/marmol-negro-dorado.jpg', alt: 'Panel ranurado WPC Mármol Negro con vetas doradas' },
        ],
    },
];

/* ── Tarjeta tipo tienda virtual ── */
const WpcShopCard = ({ item, onOpenDetail }) => {
    const [idx, setIdx] = useState(0);
    const [slideDir, setSlideDir] = useState(0);
    const touchRef = useRef(null);
    const total = item.slides.length;
    const slide = item.slides[idx] || item.slides[0];

    const goSlide = (dir, event) => {
        if (event) event.stopPropagation();
        setSlideDir(dir);
        setIdx((prev) => (prev + dir + total) % total);
    };

    const goPrev = (event) => goSlide(-1, event);
    const goNext = (event) => goSlide(1, event);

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
            aria-label={`Panel ranurado WPC color ${item.name}. Ver detalle`}
        >
            {/* Imagen principal */}
            <div className="wpc-shop-img-wrap" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
                <img
                    key={slide.image}
                    src={slide.image}
                    alt={slide.alt}
                    loading="lazy"
                    width="600"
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

            {/* Info */}
            <div className="wpc-shop-body">
                <div className="wpc-shop-name-row">
                    <span className="wpc-shop-swatch" style={{ backgroundColor: item.tone }} aria-hidden="true" />
                    <h3>{item.name}</h3>
                </div>
                <p>Panel ranurado WPC · 2,90 × 0,15 m</p>
                <a
                    className="wpc-shop-cta"
                    href={quoteHref(`Panel ranurado WPC color ${item.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Cotizar Panel ranurado WPC color ${item.name} por WhatsApp`}
                >
                    <i className="fab fa-whatsapp" aria-hidden="true" /> Cotizar
                </a>
            </div>
        </article>
    );
};

/* ── Sección del catálogo ── */
const WpcColorCatalog = ({ compact = false, title = 'Panel ranurado WPC' }) => {
    const [selected, setSelected] = useState(null);

    return (
        <section className={`wpc-shop-section wpc-shop-section-wpc${compact ? ' wpc-shop-section-compact' : ''}`} aria-labelledby="wpc-shop-title">
            <div className="wpc-shop-header">
                <h2 id="wpc-shop-title">{title}</h2>
            </div>
            <div className="wpc-shop-grid">
                {wpcColorData.map((c) => (
                    <WpcShopCard
                        key={c.id}
                        item={c}
                        onOpenDetail={(colorItem, initialSlide) => setSelected({ item: colorItem, initialSlide })}
                    />
                ))}
            </div>
            <ProductColorModal
                isOpen={Boolean(selected)}
                onClose={() => setSelected(null)}
                productName="Panel ranurado WPC"
                categoryLabel="REVESTIMIENTOS · ARKICONS"
                item={selected?.item}
                initialSlide={selected?.initialSlide || 0}
            />
        </section>
    );
};

export default WpcColorCatalog;
