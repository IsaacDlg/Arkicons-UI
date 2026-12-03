import React, { useCallback, useRef, useState } from 'react';
import './BeforeAfterSection.css';

const comparisons = [
    {
        id: 'espejo-decorativo',
        title: 'Muro con espejo decorativo de marco arquitectónico',
        beforeImage: '/images/comparativas/espejo-1-antes.webp',
        afterImage: '/images/comparativas/espejo-1-despues.jpg',
        beforeAlt: 'Pared gris lisa antes de la instalación del espejo decorativo',
        afterAlt: 'Pared transformada después de instalar espejo vertical de gran formato con marco bronce y blanco',
        initialPosition: 50,
        fit: 'contain',
    },
    {
        id: 'showroom-pvc-wpc',
        title: 'Local comercial con tumbado PVC, panel WPC y mármol UV',
        beforeImage: '/images/comparativas/showroom-2-antes.jpg',
        afterImage: '/images/comparativas/showroom-2-despues.jpg',
        beforeAlt: 'Espacio interior antes de la remodelación con paredes lisas y cielo raso tradicional',
        afterAlt: 'Espacio transformado después de instalar tumbado PVC, panel ranurado WPC, lámina mármol e iluminación LED',
        initialPosition: 50,
    },
    {
        id: 'sala-wpc-madera',
        title: 'Sala moderna con panel ranurado WPC',
        beforeImage: '/images/comparativas/wpc-3-antes.webp',
        afterImage: '/images/comparativas/wpc-3-despues.webp',
        beforeAlt: 'Sala en obra gris antes de instalar revestimientos en pared',
        afterAlt: 'Sala terminada después de instalar panel ranurado WPC acabado madera y mobiliario contemporáneo',
        initialPosition: 50,
    },
];

const ComparisonCard = ({ item }) => {
    const [position, setPosition] = useState(item.initialPosition);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);

    const updatePositionFromClientX = useCallback((clientX) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0) return;
        const rawPercent = ((clientX - rect.left) / rect.width) * 100;
        const clamped = Math.min(100, Math.max(0, rawPercent));
        setPosition(clamped);
    }, []);

    const handlePointerDown = (event) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        event.preventDefault();
        setIsDragging(true);
        event.currentTarget.setPointerCapture?.(event.pointerId);
        updatePositionFromClientX(event.clientX);
    };

    const handlePointerMove = (event) => {
        if (!isDragging) return;
        updatePositionFromClientX(event.clientX);
    };

    const handlePointerUp = (event) => {
        if (!isDragging) return;
        setIsDragging(false);
        event.currentTarget.releasePointerCapture?.(event.pointerId);
    };

    const handleKeyDown = (event) => {
        const step = event.shiftKey ? 10 : 4;
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setPosition((prev) => Math.max(0, prev - step));
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            setPosition((prev) => Math.min(100, prev + step));
        } else if (event.key === 'Home') {
            event.preventDefault();
            setPosition(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            setPosition(100);
        }
    };

    const rounded = Math.round(position);

    return (
        <article className="before-after-card">
            <div
                ref={containerRef}
                className={`before-after-frame ${isDragging ? 'is-dragging' : ''} ${item.fit === 'contain' ? 'is-contain' : ''}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                <div className="before-after-layer before-after-layer-after">
                    {item.fit === 'contain' && (
                        <img
                            src={item.afterImage}
                            alt=""
                            aria-hidden="true"
                            className="before-after-img-backdrop"
                            draggable={false}
                            loading="lazy"
                        />
                    )}
                    <img
                        src={item.afterImage}
                        alt={item.afterAlt}
                        className="before-after-img"
                        draggable={false}
                        loading="lazy"
                        width="1600"
                        height="1000"
                    />
                </div>
                <div
                    className="before-after-layer before-after-layer-before"
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                >
                    {item.fit === 'contain' && (
                        <img
                            src={item.beforeImage}
                            alt=""
                            aria-hidden="true"
                            className="before-after-img-backdrop"
                            draggable={false}
                            loading="lazy"
                        />
                    )}
                    <img
                        src={item.beforeImage}
                        alt={item.beforeAlt}
                        className="before-after-img"
                        draggable={false}
                        loading="lazy"
                        width="1600"
                        height="1000"
                    />
                </div>

                <span className="before-after-badge before-after-badge-before" aria-hidden="true">
                    Antes
                </span>
                <span className="before-after-badge before-after-badge-after" aria-hidden="true">
                    Después
                </span>

                <div
                    className="before-after-divider"
                    style={{ left: `${position}%` }}
                >
                    <div
                        role="slider"
                        tabIndex={0}
                        className="before-after-handle"
                        aria-label={`Comparar antes y después: ${item.title}. Usa las flechas izquierda y derecha para ajustar.`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={rounded}
                        aria-valuetext={`${rounded}% antes, ${100 - rounded}% después`}
                        onKeyDown={handleKeyDown}
                    >
                        <i className="fas fa-caret-left" aria-hidden="true" />
                        <i className="fas fa-caret-right" aria-hidden="true" />
                    </div>
                </div>
            </div>
        </article>
    );
};

const BeforeAfterSection = () => {
    return (
        <section className="store-before-after" aria-labelledby="before-after-title">
            <div className="store-before-after-inner">
                <header className="store-before-after-header">
                    <span className="store-kicker">ANTES Y DESPUÉS</span>
                    <h2 id="before-after-title">¿Imaginas tus paredes así?</h2>
                    <p className="store-before-after-hint">
                        Desliza el control central en cada imagen para comparar el acabado final con revestimientos Arkicons.
                    </p>
                </header>

                <div className="before-after-grid">
                    {comparisons.map((item) => (
                        <ComparisonCard key={item.id} item={item} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default BeforeAfterSection;
