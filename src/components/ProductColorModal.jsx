import React, { useCallback, useEffect, useRef, useState } from 'react';
import { quoteHref } from '../data/catalogProducts.mjs';
import './ProductColorModal.css';

const SWIPE_THRESHOLD = 40;

const ProductColorModal = ({ isOpen, onClose, productName, categoryLabel, item, initialSlide = 0 }) => {
    const [activeSlide, setActiveSlide] = useState(initialSlide);
    const [direction, setDirection] = useState(0); // -1 left, 1 right
    const touchStartRef = useRef(null);
    const galleryRef = useRef(null);

    useEffect(() => {
        setActiveSlide(initialSlide);
        setDirection(0);
    }, [initialSlide, item]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (item?.slides?.length > 1) {
                if (event.key === 'ArrowLeft') {
                    goSlide(-1);
                } else if (event.key === 'ArrowRight') {
                    goSlide(1);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, item, onClose]);

    if (!isOpen || !item) return null;

    const slides = item.slides && item.slides.length > 0
        ? item.slides
        : [{ image: item.image, alt: item.alt }];
    const total = slides.length;
    const current = slides[activeSlide] || slides[0];

    function goSlide(dir) {
        setDirection(dir);
        setActiveSlide((prev) => (prev + dir + total) % total);
    }

    const goPrev = () => goSlide(-1);
    const goNext = () => goSlide(1);

    const goToSlide = (idx) => {
        setDirection(idx > activeSlide ? 1 : -1);
        setActiveSlide(idx);
    };

    /* Touch swipe handlers */
    const handleTouchStart = (event) => {
        touchStartRef.current = event.touches[0].clientX;
    };

    const handleTouchEnd = (event) => {
        if (touchStartRef.current === null) return;
        const delta = touchStartRef.current - event.changedTouches[0].clientX;
        touchStartRef.current = null;
        if (Math.abs(delta) >= SWIPE_THRESHOLD) {
            goSlide(delta > 0 ? 1 : -1);
        }
    };

    return (
        <div
            className="color-modal-backdrop"
            role="presentation"
            onClick={onClose}
        >
            <div
                className="color-modal-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="color-modal-title"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    className="color-modal-close"
                    onClick={onClose}
                    aria-label="Cerrar detalle del producto"
                >
                    <i className="fas fa-times" aria-hidden="true" />
                </button>

                <div className="color-modal-grid">
                    {/* Columna izquierda: galería */}
                    <div className="color-modal-gallery">
                        <div
                            className="color-modal-main-frame"
                            ref={galleryRef}
                            onTouchStart={handleTouchStart}
                            onTouchEnd={handleTouchEnd}
                        >
                            <img
                                key={current.image}
                                src={current.image}
                                alt={current.alt}
                                className={`color-modal-main-img color-modal-slide-${direction > 0 ? 'left' : direction < 0 ? 'right' : 'fade'}`}
                            />
                            {total > 1 && (
                                <>
                                    <button
                                        type="button"
                                        className="color-modal-arrow color-modal-arrow-prev"
                                        onClick={goPrev}
                                        aria-label="Imagen anterior"
                                    >
                                        <i className="fas fa-chevron-left" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="color-modal-arrow color-modal-arrow-next"
                                        onClick={goNext}
                                        aria-label="Imagen siguiente"
                                    >
                                        <i className="fas fa-chevron-right" aria-hidden="true" />
                                    </button>
                                </>
                            )}
                        </div>

                        {total > 1 && (
                            <div className="color-modal-dots" role="group" aria-label="Navegación de imágenes">
                                {slides.map((slide, idx) => (
                                    <button
                                        key={slide.image}
                                        type="button"
                                        className={`color-modal-dot${idx === activeSlide ? ' is-active' : ''}`}
                                        onClick={() => goToSlide(idx)}
                                        aria-label={`Mostrar imagen ${idx + 1}`}
                                        aria-pressed={idx === activeSlide}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Columna derecha: información */}
                    <div className="color-modal-info">
                        <span className="page-kicker">{categoryLabel}</span>
                        <h2 id="color-modal-title" className="color-modal-title">
                            {productName} · {item.name}
                        </h2>
                        <div className="color-modal-swatch-row">
                            <span className="wpc-shop-swatch" style={{ backgroundColor: item.tone }} aria-hidden="true" />
                            <span>Acabado: <strong>{item.name}</strong></span>
                        </div>

                        <p className="color-modal-desc">{item.description}</p>

                        {item.measurements && item.measurements.length > 0 && (
                            <dl className="color-modal-specs" aria-label="Medidas disponibles">
                                {item.measurements.map(([label, value]) => (
                                    <div key={label} className="color-modal-spec-row">
                                        <dt>{label}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}

                        <a
                            className="color-modal-quote-btn"
                            href={quoteHref(`${productName} color ${item.name}`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Cotizar ${productName} color ${item.name} por WhatsApp`}
                        >
                            <i className="fab fa-whatsapp" aria-hidden="true" />
                            <span>Cotizar</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductColorModal;
