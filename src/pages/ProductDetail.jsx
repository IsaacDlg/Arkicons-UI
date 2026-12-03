import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalogCategories, catalogProducts, productBySlug, quoteHref } from '../data/catalogProducts.mjs';
import BeforeAfterSection from '../components/BeforeAfterSlider';
import WpcColorCatalog, { wpcColorData } from '../components/WpcColorCatalog';
import TumbadoColorCatalog from '../components/TumbadoColorCatalog';
import TejasColorCatalog from '../components/TejasColorCatalog';
import './ProductPages.css';

const ProductDetail = () => {
    const { slug } = useParams();
    const product = productBySlug(slug);
    const [activeImage, setActiveImage] = useState(0);
    const [zoomed, setZoomed] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const touchStartX = useRef(null);
    const lightboxTouchX = useRef(null);
    const thumbnailRefs = useRef([]);

    const relatedProducts = useMemo(() => product
        ? product.related.map((id) => catalogProducts.find((item) => item.id === id)).filter(Boolean)
        : [], [product]);

    /* Cambio suave de imagen principal con transición de opacidad */
    const changeImage = useCallback((newIndex) => {
        if (!product || newIndex === activeImage) return;
        setIsTransitioning(true);
        const timer = setTimeout(() => {
            setActiveImage(newIndex);
            setIsTransitioning(false);
        }, 120);
        return () => clearTimeout(timer);
    }, [activeImage, product]);

    const nextImage = useCallback(() => {
        if (!product || product.gallery.length < 2) return;
        changeImage((activeImage + 1) % product.gallery.length);
    }, [activeImage, changeImage, product]);

    const prevImage = useCallback(() => {
        if (!product || product.gallery.length < 2) return;
        changeImage((activeImage - 1 + product.gallery.length) % product.gallery.length);
    }, [activeImage, changeImage, product]);

    /* Scroll suave para mantener el thumbnail activo visible */
    useEffect(() => {
        if (thumbnailRefs.current[activeImage]) {
            thumbnailRefs.current[activeImage].scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }, [activeImage]);

    /* Navegación del Lightbox */
    const navigateLightbox = useCallback((dir) => {
        if (!product) return;
        setActiveImage((c) => (c + dir + product.gallery.length) % product.gallery.length);
    }, [product]);

    /* Teclas de acceso rápido: flechas para galería y Escape para Lightbox */
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (zoomed) {
                if (event.key === 'Escape') setZoomed(false);
                else if (event.key === 'ArrowLeft') navigateLightbox(-1);
                else if (event.key === 'ArrowRight') navigateLightbox(1);
            } else {
                if (event.key === 'ArrowLeft') prevImage();
                else if (event.key === 'ArrowRight') nextImage();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [zoomed, navigateLightbox, prevImage, nextImage]);

    if (!product) {
        return (
            <section className="store-not-found">
                <span className="page-kicker">PRODUCTO NO ENCONTRADO</span>
                <h1>Busquemos otra opción.</h1>
                <p>El producto que buscas no se encuentra en el catálogo vigente de Arkicons.</p>
                <Link to="/productos" className="catalog-contact-button">Ver todos los productos</Link>
            </section>
        );
    }

    const currentPhoto = product.gallery[activeImage] || product.gallery[0];
    const quoteLink = quoteHref(product.name);

    /* Extraer atributos clave para badges rápidos */
    const quickBadges = product.specs.slice(0, 3);

    const productBanners = {
        'panel-ranurado-wpc': {
            image: '/images/banners/paneles-banner.jpg',
            title: 'Paneles',
            alt: 'Muestras de paneles ranurados WPC en varios acabados',
        },
        'marmol-pvc': {
            image: '/images/banners/laminas-banner.jpg',
            title: 'Mármol PVC',
            alt: 'Muestras de láminas de mármol PVC en distintos diseños y vetas',
        },
        'lamina-adhesiva-estilo-marmol': {
            image: '/images/banners/laminas-banner.jpg',
            title: 'Láminas adhesivas',
            alt: 'Muestras de láminas adhesivas estilo mármol en varios acabados',
        },
        'tumbado-pvc': {
            image: '/images/banners/tumbado-banner.jpg',
            title: 'Tumbado PVC',
            alt: 'Muestras y acabados de tumbados PVC para interiores',
            position: 'center 76%',
            isTall: true,
        },
        'teja-espanola-pvc': {
            image: '/images/banners/tejas-banner.jpg',
            title: 'Tejas',
            alt: 'Muestras de teja española PVC en distintos colores y acabado traslúcido',
        },
    };

    const categoryBanner = productBanners[product.id] || null;
    const hideDetailSections =
        product.id === 'panel-ranurado-wpc' ||
        product.id === 'tumbado-pvc' ||
        product.id === 'teja-espanola-pvc';

    return (
        <div className="product-detail-page">
            {/* Breadcrumb contextual compacto */}
            <nav className="catalog-breadcrumb" aria-label="Ruta de navegación">
                <Link to="/">Inicio</Link>
                <span>/</span>
                <Link to="/productos">Productos</Link>
                <span>/</span>
                <Link to={`/productos/categoria/${catalogCategories.find((category) => category.name === product.category)?.id || product.category.toLocaleLowerCase('es')}`}>{product.category}</Link>
                <span>/</span>
                <span aria-current="page">{product.name}</span>
            </nav>

            {categoryBanner && (
                <header className={`product-category-banner ${categoryBanner.isTall ? 'product-category-banner-tall' : ''}`} aria-label={categoryBanner.title}>
                    <img
                        src={categoryBanner.image}
                        alt={categoryBanner.alt}
                        className="product-category-banner-img"
                        style={categoryBanner.position ? { objectPosition: categoryBanner.position } : undefined}
                        fetchPriority="high"
                    />
                    <div className="product-category-banner-overlay" aria-hidden="true" />
                    <div className="product-category-banner-content">
                        <span>{categoryBanner.title}</span>
                    </div>
                </header>
            )}

            {!hideDetailSections && (
                <>
                    <main className="product-detail">
                {/* ── Galería fotográfica con transición fluida ── */}
                <section className="product-gallery" aria-label={`Galería fotográfica de ${product.name}`}>
                    <div
                        className="product-main-frame"
                        onTouchStart={(e) => { touchStartX.current = e.changedTouches[0].screenX; }}
                        onTouchEnd={(e) => {
                            if (touchStartX.current === null || product.gallery.length < 2) return;
                            const distance = e.changedTouches[0].screenX - touchStartX.current;
                            if (Math.abs(distance) > 40) {
                                if (distance < 0) nextImage();
                                else prevImage();
                            }
                            touchStartX.current = null;
                        }}
                    >
                        {/* Imagen principal con fade contenido */}
                        <div className={`product-main-image-viewport ${isTransitioning ? 'fading' : ''}`}>
                            <button
                                className={`product-main-image-btn ${currentPhoto.isProductShot ? 'product-main-image-cutout' : ''}`}
                                type="button"
                                onClick={() => setZoomed(true)}
                                aria-label={`Ampliar imagen ${activeImage + 1} de ${product.gallery.length}: ${currentPhoto.alt}`}
                            >
                                <img
                                    key={currentPhoto.image}
                                    src={currentPhoto.image}
                                    alt={currentPhoto.alt}
                                    fetchPriority="high"
                                    width="1200"
                                    height="1000"
                                />
                            </button>
                        </div>

                        {/* Botón flotante para abrir lightbox */}
                        <button
                            type="button"
                            className="product-zoom-hint"
                            onClick={() => setZoomed(true)}
                            aria-label="Abrir imagen en pantalla completa"
                        >
                            <i className="fas fa-expand" aria-hidden="true" />
                            <span>Pantalla completa</span>
                        </button>

                        {/* Controles de navegación anterior / siguiente */}
                        {product.gallery.length > 1 && (
                            <>
                                <button
                                    className="product-carousel-arrow product-carousel-previous"
                                    type="button"
                                    onClick={prevImage}
                                    aria-label="Ver imagen anterior"
                                >
                                    <i className="fas fa-chevron-left" aria-hidden="true" />
                                </button>
                                <button
                                    className="product-carousel-arrow product-carousel-next"
                                    type="button"
                                    onClick={nextImage}
                                    aria-label="Ver imagen siguiente"
                                >
                                    <i className="fas fa-chevron-right" aria-hidden="true" />
                                </button>
                                <span className="product-carousel-count" aria-live="polite">
                                    {String(activeImage + 1).padStart(2, '0')} / {String(product.gallery.length).padStart(2, '0')}
                                </span>
                            </>
                        )}
                    </div>

                    {/* ── Tira de miniaturas compacta de una sola fila ── */}
                    {product.gallery.length > 1 && (
                        <div className="product-thumbnails-container">
                            <div className="product-thumbnails-strip" role="group" aria-label="Seleccionar imagen del producto">
                                {product.gallery.map((photo, index) => {
                                    const isSelected = activeImage === index;
                                    return (
                                        <button
                                            type="button"
                                            ref={(el) => (thumbnailRefs.current[index] = el)}
                                            className={`product-thumb-btn ${isSelected ? 'selected' : ''}`}
                                            key={photo.image}
                                            onClick={() => changeImage(index)}
                                            aria-label={`Ver imagen ${index + 1} de ${product.gallery.length}`}
                                            aria-pressed={isSelected}
                                        >
                                            <img
                                                src={photo.thumb || photo.image}
                                                alt=""
                                                width="96"
                                                height="72"
                                                loading="lazy"
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                className="product-view-all-photos-btn"
                                onClick={() => setZoomed(true)}
                                aria-label={`Ver las ${product.gallery.length} fotos en alta resolución`}
                            >
                                <i className="fas fa-images" aria-hidden="true" />
                                <span>Ver todas ({product.gallery.length})</span>
                            </button>
                        </div>
                    )}
                </section>

                {/* ── Resumen y ficha de cotización integrada ── */}
                <section className="product-summary" aria-labelledby="product-title">
                    <div className="product-summary-header">
                        <div className="product-category-badge">
                            <Link to={`/productos/categoria/${product.category.toLocaleLowerCase('es')}`}>
                                {product.category}
                            </Link>
                            <span className="dot-sep" aria-hidden="true">·</span>
                            <span>Arkicons Ecuador</span>
                        </div>
                        <span className="product-status-pill">
                            <span className="status-dot" aria-hidden="true" /> Venta y distribución directa
                        </span>
                    </div>

                    <h1 id="product-title">{product.name}</h1>
                    <p className="product-summary-lede">{product.description}</p>

                    {/* Badges rápidos de especificaciones verificadas */}
                    {quickBadges.length > 0 && (
                        <div className="product-quick-chips" aria-label="Características destacadas">
                            {quickBadges.map(([name, value]) => (
                                <span className="product-chip" key={name}>
                                    <strong>{name}:</strong> {value}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Selector de acabados/colores verificados si aplica */}
                    {product.id === 'panel-ranurado-wpc' && (
                        <div className="product-color-selector-preview">
                            <div className="product-color-selector-label">
                                <span>Colores disponibles en catálogo:</span>
                                <a href="#catalogo-colores" className="product-color-anchor">Ver en detalle ↓</a>
                            </div>
                            <div className="product-color-swatches-strip">
                                {wpcColorData.map((color) => (
                                    <a
                                        key={color.id}
                                        href="#catalogo-colores"
                                        className="product-swatch-chip"
                                        title={`Ver acabado ${color.name}`}
                                    >
                                        <span className="product-swatch-circle" style={{ backgroundColor: color.tone }} aria-hidden="true" />
                                        <span>{color.name}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tarjeta de acción y cotización destacada */}
                    <div className="product-action-card">
                        <div className="product-pricing-lead">
                            <span className="product-pricing-kicker">SOLICITUD DE COTIZACIÓN</span>
                            <p className="product-pricing-text">Confirma precio, largos y stock vigente para tu ciudad</p>
                        </div>

                        <a
                            className="product-quote-button"
                            href={quoteLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Cotizar ${product.name} por WhatsApp con un asesor de Arkicons`}
                        >
                            <i className="fab fa-whatsapp" aria-hidden="true" />
                            <span>Cotizar por WhatsApp</span>
                        </a>

                        <ul className="product-reassurance-list">
                            <li><i className="fas fa-check" aria-hidden="true" /> Asesoría técnica sin compromiso</li>
                            <li><i className="fas fa-truck-fast" aria-hidden="true" /> Despacho a proyectos en todo el país</li>
                            <li><i className="fas fa-file-lines" aria-hidden="true" /> Ficha y medidas según documento comercial</li>
                        </ul>
                    </div>

                    {/* Ficha técnica compacta */}
                    <section className="product-specifications-compact" aria-labelledby="specifications-heading">
                        <h2 id="specifications-heading">Especificaciones técnicas</h2>
                        {product.specs.length > 0 ? (
                            <dl className="product-specs-table">
                                {product.specs.map(([name, value]) => (
                                    <div key={name} className="product-spec-row">
                                        <dt>{name}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        ) : (
                            <p className="product-specs-empty">Consulta medidas, disponibilidad y piezas complementarias al cotizar.</p>
                        )}
                        <p className="product-specs-disclaimer">
                            Datos verificados en fichas y documentos comerciales de Arkicons.
                        </p>
                    </section>
                </section>
            </main>

            {/* ── Sección de información técnica y descriptiva ── */}
            <section className="product-technical-section" aria-labelledby="technical-details-title">
                <div className="product-technical-container">
                    <div className="product-technical-header">
                        <span className="page-kicker">INFORMACIÓN DEL PRODUCTO</span>
                        <h2 id="technical-details-title">Detalles y aplicaciones de {product.name}</h2>
                    </div>
                    <div className="product-technical-body">
                        <p>{product.descriptionLong}</p>
                        {product.accessories && product.accessories.length > 0 && (
                            <div className="product-accessories-block">
                                <h3>Piezas y complementos para la instalación:</h3>
                                <ul className="product-accessory-list">
                                    {product.accessories.map((accessory) => (
                                        <li key={accessory}>
                                            <i className="fas fa-cube" aria-hidden="true" />
                                            <span>{accessory}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </section>
                </>
            )}

            {/* Catálogo de acabados por color para Panel WPC */}
            {product.id === 'panel-ranurado-wpc' && (
                <div id="catalogo-colores">
                    <WpcColorCatalog />
                </div>
            )}

            {/* Catálogo de acabados por color para Tumbado PVC */}
            {product.id === 'tumbado-pvc' && (
                <div id="catalogo-colores-tumbado">
                    <TumbadoColorCatalog />
                </div>
            )}

            {/* Catálogo de colores disponibles para Teja española PVC */}
            {product.id === 'teja-espanola-pvc' && (
                <div id="catalogo-colores-tejas">
                    <TejasColorCatalog />
                </div>
            )}

            {/* Comparativa interactiva Antes/Después para revestimientos */}
            {(product.id === 'marmol-pvc' || (product.category === 'Paneles' && product.id !== 'panel-ranurado-wpc')) && (
                <BeforeAfterSection />
            )}

            {/* ── Productos relacionados / complementarios ── */}
            {relatedProducts.length > 0 && (
                <section className="related-products" aria-labelledby="related-heading">
                    <div className="related-heading">
                        <span className="page-kicker">COMPLEMENTA TU PROYECTO</span>
                        <h2 id="related-heading">Productos relacionados</h2>
                    </div>
                    <div className="related-grid">
                        {relatedProducts.map((item) => (
                            <Link to={item.href} className="related-card" key={item.id}>
                                <div className="related-card-img-wrap">
                                    <img src={item.image} alt={item.alt} loading="lazy" width="400" height="320" />
                                </div>
                                <div className="related-card-content">
                                    <small>{item.category}</small>
                                    <strong>{item.name}</strong>
                                    <span className="related-card-link">
                                        Ver detalles <i className="fas fa-arrow-right" aria-hidden="true" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ── Lightbox de pantalla completa accesible ── */}
            {zoomed && (
                <div
                    className="product-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Visualizador de imagen: ${product.name}`}
                    onClick={(e) => { if (e.target === e.currentTarget) setZoomed(false); }}
                    onTouchStart={(e) => { lightboxTouchX.current = e.changedTouches[0].screenX; }}
                    onTouchEnd={(e) => {
                        if (lightboxTouchX.current === null) return;
                        const dx = e.changedTouches[0].screenX - lightboxTouchX.current;
                        if (Math.abs(dx) > 40) navigateLightbox(dx < 0 ? 1 : -1);
                        lightboxTouchX.current = null;
                    }}
                >
                    <button
                        type="button"
                        className="product-lightbox-close"
                        onClick={() => setZoomed(false)}
                        aria-label="Cerrar vista de pantalla completa (Escape)"
                    >
                        <i className="fas fa-times" aria-hidden="true" />
                    </button>

                    {product.gallery.length > 1 && (
                        <button
                            type="button"
                            className="product-lightbox-arrow product-lightbox-prev"
                            onClick={() => navigateLightbox(-1)}
                            aria-label="Imagen anterior (Flecha izquierda)"
                        >
                            <i className="fas fa-chevron-left" aria-hidden="true" />
                        </button>
                    )}

                    <div className="product-lightbox-stage">
                        <img src={currentPhoto.image} alt={currentPhoto.alt} />
                        <div className="product-lightbox-footer">
                            <p>{currentPhoto.alt}</p>
                            <span className="product-lightbox-counter">
                                {activeImage + 1} / {product.gallery.length}
                            </span>
                        </div>
                    </div>

                    {product.gallery.length > 1 && (
                        <button
                            type="button"
                            className="product-lightbox-arrow product-lightbox-next"
                            onClick={() => navigateLightbox(1)}
                            aria-label="Imagen siguiente (Flecha derecha)"
                        >
                            <i className="fas fa-chevron-right" aria-hidden="true" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProductDetail;
