import React, { useRef, useState } from 'react';
import { quoteHref } from '../data/catalogProducts.mjs';
import ProductColorModal from './ProductColorModal';
import './WpcColorCatalog.css';

export const tumbadoColorData = [
    {
        id: 'blanco-liso',
        name: 'Blanco Liso',
        tone: '#f3f3f1',
        description:
            'Tumbado PVC en acabado blanco liso de 7 mm, ideal para cielos rasos luminosos en hogares, oficinas y comercios.',
        measurements: [['Espesor indicado', '7 mm']],
        slides: [
            {
                image: '/images/tumbado/catalogo/blanco-liso.jpg',
                alt: 'Tumbado PVC Blanco Liso con muestra de perfil e instalación en cielo raso',
            },
            {
                image: '/images/tumbado/tumbado-1.webp',
                alt: 'Tumbado PVC blanco instalado en interior residencial',
            },
        ],
    },
    {
        id: 'blanco-filo-plateado',
        name: 'Blanco Filo Plateado',
        tone: '#e5e7e9',
        description:
            'Tumbado PVC blanco de 7 mm con línea decorativa plateada para cielos rasos interiores.',
        measurements: [['Espesor indicado', '7 mm']],
        slides: [
            {
                image: '/images/tumbado/catalogo/blanco-filo-plateado.jpg',
                alt: 'Tumbado PVC Blanco con línea decorativa plateada e instalación en cielo raso',
            },
        ],
    },
    {
        id: 'gris-madera',
        name: 'Gris Madera',
        tone: '#b7b9b8',
        description:
            'Tumbado PVC de 7 mm en acabado gris madera con veta suave para interiores modernos.',
        measurements: [['Espesor indicado', '7 mm']],
        slides: [
            {
                image: '/images/tumbado/catalogo/gris-madera.jpg',
                alt: 'Tumbado PVC acabado Gris Madera con veta suave instalado en sala',
            },
        ],
    },
    {
        id: 'roble-natural',
        name: 'Roble Natural',
        tone: '#bd8f5e',
        description:
            'Tumbado PVC de 7 mm en tono roble natural cálido para cielos rasos de aspecto madera.',
        measurements: [['Espesor indicado', '7 mm']],
        slides: [
            {
                image: '/images/tumbado/catalogo/roble-natural.jpg',
                alt: 'Tumbado PVC acabado Roble Natural cálido instalado en cielo raso',
            },
        ],
    },
    {
        id: 'nogal-oscuro',
        name: 'Nogal Oscuro',
        tone: '#6b4226',
        description:
            'Tumbado PVC de 7 mm en tono nogal oscuro para cielos rasos interiores con acabado elegante.',
        measurements: [['Espesor indicado', '7 mm']],
        slides: [
            {
                image: '/images/tumbado/catalogo/nogal-oscuro.jpg',
                alt: 'Tumbado PVC acabado Nogal Oscuro instalado en sala moderna',
            },
        ],
    },
];

const TumbadoColorCard = ({ item, onOpenDetail }) => {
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
            aria-label={`Tumbado PVC acabado ${item.name}. Ver detalle`}
        >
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
            <div className="wpc-shop-body">
                <div className="wpc-shop-name-row">
                    <span className="wpc-shop-swatch" style={{ backgroundColor: item.tone }} aria-hidden="true" />
                    <h3>{item.name}</h3>
                </div>
                <p>Tumbado PVC · Espesor 7 mm</p>
                <a
                    className="wpc-shop-cta"
                    href={quoteHref(`Tumbado PVC acabado ${item.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Cotizar Tumbado PVC acabado ${item.name} por WhatsApp`}
                >
                    <i className="fab fa-whatsapp" aria-hidden="true" /> Cotizar
                </a>
            </div>
        </article>
    );
};

const TumbadoColorCatalog = ({ compact = false }) => {
    const [selected, setSelected] = useState(null);

    return (
        <section className={`wpc-shop-section${compact ? ' wpc-shop-section-compact' : ''}`} aria-labelledby="tumbado-shop-title">
            <div className="wpc-shop-header">
                <h2 id="tumbado-shop-title">Tumbado PVC</h2>
            </div>
            <div className="wpc-shop-grid tumbado-shop-grid">
                {tumbadoColorData.map((item) => (
                    <TumbadoColorCard
                        key={item.id}
                        item={item}
                        onOpenDetail={(colorItem, initialSlide) => setSelected({ item: colorItem, initialSlide })}
                    />
                ))}
            </div>
            <ProductColorModal
                isOpen={Boolean(selected)}
                onClose={() => setSelected(null)}
                productName="Tumbado PVC"
                categoryLabel="INTERIORES · ARKICONS"
                item={selected?.item}
                initialSlide={selected?.initialSlide || 0}
            />
        </section>
    );
};

export default TumbadoColorCatalog;
