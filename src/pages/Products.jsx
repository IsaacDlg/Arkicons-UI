import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { catalogProducts, categoryBySlug, quoteHref } from '../data/catalogProducts.mjs';
import BeforeAfterSection from '../components/BeforeAfterSlider';
import WpcColorCatalog from '../components/WpcColorCatalog';
import TejasColorCatalog from '../components/TejasColorCatalog';
import TumbadoColorCatalog from '../components/TumbadoColorCatalog';
import './Home.css';
import './ProductPages.css';

const CatalogProductCard = ({ product }) => {
    const navigate = useNavigate();
    const slides = useMemo(() => {
        const list = [{ image: product.image, alt: product.alt }];
        if (Array.isArray(product.gallery)) {
            product.gallery.forEach((entry) => {
                if (entry?.image && !list.some((item) => item.image === entry.image)) {
                    list.push({ image: entry.image, alt: entry.alt || product.alt });
                }
            });
        }
        return list;
    }, [product]);

    const [activeIndex, setActiveIndex] = useState(0);
    const [slideDir, setSlideDir] = useState(0);
    const touchStartRef = useRef(null);
    const total = slides.length;
    const currentSlide = slides[activeIndex] || slides[0];

    const goSlide = (dir, event) => {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        setSlideDir(dir);
        setActiveIndex((prev) => (prev + dir + total) % total);
    };

    const goPrev = (event) => goSlide(-1, event);
    const goNext = (event) => goSlide(1, event);

    const handleTouchStart = (event) => { touchStartRef.current = event.touches[0].clientX; };
    const handleTouchEnd = (event) => {
        if (touchStartRef.current === null) return;
        const delta = touchStartRef.current - event.changedTouches[0].clientX;
        touchStartRef.current = null;
        if (total > 1 && Math.abs(delta) >= 40) goSlide(delta > 0 ? 1 : -1);
    };

    const handleCardKeyDown = (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            navigate(product.href);
        }
    };

    return (
        <article
            className="store-collection-card catalog-collection-card"
            onClick={() => navigate(product.href)}
            onKeyDown={handleCardKeyDown}
            tabIndex={0}
            aria-label={`${product.name}: ${product.description}. Abrir detalles`}
        >
            <div className="store-card-media" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
                <img key={currentSlide.image} src={currentSlide.image} alt={currentSlide.alt} loading="lazy" width="900" height="900" className={`catalog-card-slide-${slideDir > 0 ? 'left' : slideDir < 0 ? 'right' : 'none'}`} />
                <div className="store-card-scrim" />
                <div className="store-card-scrim-hover" />
                <span className="store-card-tag">{product.category}</span>

                {total > 1 && (
                    <>
                        <button
                            type="button"
                            className="catalog-card-arrow catalog-card-arrow-prev"
                            onClick={goPrev}
                            aria-label="Imagen anterior"
                        >
                            <i className="fas fa-chevron-left" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="catalog-card-arrow catalog-card-arrow-next"
                            onClick={goNext}
                            aria-label="Imagen siguiente"
                        >
                            <i className="fas fa-chevron-right" aria-hidden="true" />
                        </button>
                    </>
                )}
            </div>
            <div className="store-card-body">
                <h3 className="store-card-title">{product.name}</h3>
                <div className="store-card-reveal">
                    <div className="store-card-reveal-inner">
                        <p className="store-card-desc">{product.description}</p>
                        <div className="catalog-card-cta-row">
                            <Link
                                to={product.href}
                                className="store-card-btn catalog-card-detail-btn"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <span>Ver detalles</span>
                                <i className="fas fa-arrow-right" aria-hidden="true" />
                            </Link>
                            <a
                                href={quoteHref(product.name)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="catalog-card-whatsapp-btn"
                                onClick={(event) => event.stopPropagation()}
                                aria-label={`Cotizar ${product.name} por WhatsApp`}
                            >
                                <i className="fab fa-whatsapp" aria-hidden="true" />
                                <span>Cotizar</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
};

const finishTones = {
    'maderado-claro': '#c49a68',
    'maderado-medio': '#a47a4f',
    'maderado-oscuro': '#60432f',
    gris: '#777d80',
    'gris-claro': '#d9d9d5',
    beige: '#cbb99a',
    'beige-mate': '#c9bda8',
    'blanco-dorado': '#e6dfd1',
    'blanco-negro': '#d9d7d2',
    celeste: '#aabfc9',
    'negro-dorado': '#48413a',
    rosa: '#d9b5b2',
    volcan: '#74716d',
};

const CatalogFinishCard = ({ product }) => {
    const navigate = useNavigate();
    const slides = useMemo(() => {
        const entries = [{ image: product.image, alt: product.alt }];
        (product.gallery || []).forEach((entry) => {
            if (entry?.image && !entries.some((slide) => slide.image === entry.image)) {
                entries.push({ image: entry.image, alt: entry.alt || product.alt });
            }
        });
        return entries;
    }, [product]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [slideDir, setSlideDir] = useState(0);
    const touchStartRef = useRef(null);
    const currentSlide = slides[activeIndex] || slides[0];
    const tone = finishTones[product.id.replace(/^piso-pvc-/, '').replace(/^marmol-pvc-/, '')] || '#c9c2b6';
    const finishName = product.name.replace(/^(Piso PVC|Mármol PVC)\s*/i, '');

    const goSlide = (direction, event) => {
        event?.preventDefault();
        event?.stopPropagation();
        setSlideDir(direction);
        setActiveIndex((index) => (index + direction + slides.length) % slides.length);
    };
    const handleTouchEnd = (event) => {
        if (touchStartRef.current === null) return;
        const delta = touchStartRef.current - event.changedTouches[0].clientX;
        touchStartRef.current = null;
        if (slides.length > 1 && Math.abs(delta) >= 40) goSlide(delta > 0 ? 1 : -1);
    };

    return (
        <article
            className="wpc-shop-card wpc-shop-card-interactive catalog-finish-card"
            onClick={() => navigate(product.href)}
            onKeyDown={(event) => {
                if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    navigate(product.href);
                }
            }}
            tabIndex={0}
            aria-label={`${product.name}. Ver detalles`}
        >
            <div
                className="wpc-shop-img-wrap catalog-finish-img-wrap"
                onTouchStart={(event) => { touchStartRef.current = event.touches[0].clientX; }}
                onTouchEnd={handleTouchEnd}
            >
                <img
                    key={currentSlide.image}
                    src={currentSlide.image}
                    alt={currentSlide.alt}
                    loading="lazy"
                    width="900"
                    height="1200"
                    className={`wpc-shop-slide-${slideDir > 0 ? 'left' : slideDir < 0 ? 'right' : 'none'}`}
                />
                {slides.length > 1 && <>
                    <button className="wpc-shop-arrow wpc-shop-arrow-l" type="button" onClick={(event) => goSlide(-1, event)} aria-label="Imagen anterior">
                        <i className="fas fa-chevron-left" aria-hidden="true" />
                    </button>
                    <button className="wpc-shop-arrow wpc-shop-arrow-r" type="button" onClick={(event) => goSlide(1, event)} aria-label="Imagen siguiente">
                        <i className="fas fa-chevron-right" aria-hidden="true" />
                    </button>
                </>}
            </div>
            <div className="wpc-shop-body">
                <div className="wpc-shop-name-row">
                    <span className="wpc-shop-swatch" style={{ backgroundColor: tone }} aria-hidden="true" />
                    <h3>{finishName}</h3>
                </div>
                <p>{product.category} · Consulta medidas y disponibilidad</p>
                <a
                    className="wpc-shop-cta"
                    href={quoteHref(product.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Cotizar ${product.name} por WhatsApp`}
                >
                    <i className="fab fa-whatsapp" aria-hidden="true" /> Cotizar
                </a>
            </div>
        </article>
    );
};

const heroBannerSlides = [
    {
        id: 'banner-teja',
        type: 'product',
        aspectRatio: '3 / 1',
        imageWidth: 3456,
        imageHeight: 1152,
        desktopImage: '/images/publicidad/portada-teja.jpg',
        mobileImage: '/images/publicidad/Gemini_Generated_Image_rnrrvbrnrrvbrnrr.jpg',
        mobileTitle: 'Teja española PVC',
        alt: 'Teja española PVC terracota en primer plano con una vivienda Arkicons al fondo',
        ctaLabel: 'Ver catálogo de tejas',
        ariaLabel: 'Ver catálogo de tejas Arkicons',
        href: '/productos/categoria/tejas',
    },
    {
        id: 'banner-wpc',
        type: 'product',
        aspectRatio: '3 / 1',
        imageWidth: 3456,
        imageHeight: 1152,
        desktopImage: '/images/publicidad/paneles-portada.jpg',
        mobileImage: '/images/publicidad/Gemini_Generated_Image_57y5vi57y5vi57y5.jpg',
        mobileTitle: 'Paneles WPC para tus espacios',
        alt: 'Paneles WPC Arkicons ranurados en varios acabados instalados en un interior moderno',
        ctaLabel: 'Ver catálogo de paneles',
        ariaLabel: 'Ver catálogo de paneles Arkicons',
        href: '/productos/categoria/paneles',
    },
    {
        id: 'banner-descuento',
        type: 'quote',
        aspectRatio: '3 / 1',
        imageWidth: 3456,
        imageHeight: 1152,
        desktopImage: '/images/publicidad/10-descuento-portada.jpg',
        mobileImage: '/images/portada/10%25movil.jpg',
        mobileTitle: '10% de descuento en tu primera compra',
        alt: 'Promoción Arkicons del 10% de descuento en la primera compra con tejas y acabados para interiores',
        ctaLabel: 'Cotiza ya por WhatsApp',
        ariaLabel: 'Cotizar por WhatsApp y consultar el descuento de primera compra',
        href: quoteHref('Promoción de primera compra: 10% de descuento'),
    },
    {
        id: 'banner-foco',
        type: 'promo-scroll',
        aspectRatio: '3 / 1',
        imageWidth: 3456,
        imageHeight: 1152,
        desktopImage: '/images/publicidad/foco-portada.jpg',
        mobileImage: '/images/publicidad/Gemini_Generated_Image_7r5lfr7r5lfr7r5l.jpg',
        mobileTitle: 'Foco recargable de 40 W',
        alt: 'Promoción de foco recargable 40W con hasta 6 horas de duración de batería y recarga por USB',
        ariaLabel: 'Explorar productos Arkicons',
        ctaHint: 'Explorar productos Arkicons',
    },
];

const CatalogCampaignBanner = ({ type }) => {
    if (type === 'shipping') return (
        <aside className="catalog-campaign-banner catalog-shipping-banner">
            <img src="/images/publicidad/envios.jpg" alt="Arkicons realiza envíos a todas partes del Ecuador" loading="lazy" width="3456" height="1152" />
        </aside>
    );

    return (
        <aside className="catalog-campaign-banner catalog-floor-banner">
            <img src="/images/publicidad/piso-pvc.jpg" alt="Nuevo piso PVC Arkicons para transformar tu hogar" loading="lazy" width="3456" height="1152" />
            <a href={quoteHref('Piso PVC')} target="_blank" rel="noopener noreferrer" className="catalog-floor-cta">Cotiza YA! <i className="fas fa-arrow-right" aria-hidden="true" /></a>
        </aside>
    );
};

const paymentBrandLogos = [
    { name: 'Visa', src: '/images/logos/SVG/visa.svg' },
    { name: 'Mastercard', src: '/images/logos/SVG/mastercard.svg' },
    { name: 'Diners Club', src: '/images/logos/SVG/diners-club.svg' },
    { name: 'American Express', src: '/images/logos/SVG/american-express.svg' },
    { name: 'Discover', src: '/images/logos/SVG/discover.svg' },
    { name: 'Banco Guayaquil', src: '/images/logos/SVG/banco-guayaquil.svg' },
    { name: 'Banco Pichincha', src: '/images/logos/SVG/banco-pichincha.svg' },
];

const CatalogPaymentMethods = () => (
    <section className="catalog-payment-strip" aria-label="Métodos de pago">
        <p>Aceptamos todas las tarjetas de crédito</p>
        <div className="catalog-payment-brands" aria-label="Visa, Mastercard, Diners Club, American Express y Discover">
            <div className="catalog-payment-track">
                {Array.from({ length: 8 }, (_, copy) => <div className="catalog-payment-brand-group" key={copy} aria-hidden={copy > 0}>
                    {paymentBrandLogos.map((brand) => <span className="catalog-payment-logo-shell" key={brand.name}>
                        <img className="catalog-payment-logo" src={brand.src} alt={copy === 0 ? brand.name : ''} aria-hidden={copy > 0 ? 'true' : undefined} width="120" height="40" />
                    </span>)}
                </div>)}
            </div>
        </div>
    </section>
);

const catalogHomeGroups = [
    { id: 'tejas', title: 'Teja española', colorCatalog: <TejasColorCatalog compact /> },
    { id: 'envios', campaign: <CatalogCampaignBanner type="shipping" /> },
    { id: 'pagos', campaign: <CatalogPaymentMethods /> },
    {
        id: 'paneles',
        title: 'Paneles',
        colorCatalog: <WpcColorCatalog compact title="Paneles" />,
    },
    { id: 'campana-pisos-pvc', campaign: <CatalogCampaignBanner type="floor" /> },
    { id: 'pisos-pvc', title: 'Pisos PVC', category: 'Pisos PVC' },
    { id: 'marmol-pvc', title: 'Mármol PVC', category: 'Mármol PVC' },
    { id: 'tumbados', title: 'Tumbado PVC', colorCatalog: <TumbadoColorCatalog compact /> },
    { id: 'accesorios', title: 'Accesorios' },
];

const CatalogHeroBannerCarousel = ({ onScrollToCatalog }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [isPageVisible, setIsPageVisible] = useState(() => !document.hidden);
    const touchStartRef = useRef(null);
    const carouselRef = useRef(null);
    const total = heroBannerSlides.length;

    useEffect(() => {
        const carousel = carouselRef.current;
        if (!carousel || typeof IntersectionObserver === 'undefined') return undefined;
        const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting && entry.intersectionRatio >= 0.25), { threshold: [0, 0.25, 1] });
        observer.observe(carousel);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const updatePageVisibility = () => setIsPageVisible(!document.hidden);
        document.addEventListener('visibilitychange', updatePageVisibility);
        return () => document.removeEventListener('visibilitychange', updatePageVisibility);
    }, []);

    useEffect(() => {
        if (total <= 1 || !isVisible || !isPageVisible) return undefined;
        if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % total);
        }, 2600);
        return () => window.clearInterval(timer);
    }, [total, isVisible, isPageVisible, activeIndex]);

    const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
    const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

    const handleTouchStart = (event) => {
        touchStartRef.current = event.touches[0].clientX;
    };

    const handleTouchEnd = (event) => {
        if (touchStartRef.current === null) return;
        const delta = touchStartRef.current - event.changedTouches[0].clientX;
        touchStartRef.current = null;
        if (total > 1 && Math.abs(delta) >= 40) {
            if (delta > 0) goNext();
            else goPrev();
        }
    };

    return (
        <header
            ref={carouselRef}
            className="catalog-banner-carousel"
            aria-label="Portada destacada de productos Arkicons"
            aria-roledescription="carrusel"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div
                className="catalog-banner-track"
                style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
                {heroBannerSlides.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    const media = (
                        <>
                            <picture className="catalog-banner-picture">
                                <source media="(max-width: 640px)" srcSet={slide.mobileImage} />
                                <img
                                    src={slide.desktopImage}
                                    alt={slide.alt}
                                    width={slide.imageWidth}
                                    height={slide.imageHeight}
                                    className="catalog-banner-img-contain"
                                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                                />
                            </picture>
                            <span className="catalog-banner-mobile-title" aria-hidden="true">{slide.mobileTitle}</span>
                        </>
                    );

                    const overlay = slide.type === 'promo-scroll' ? (
                        <span className="catalog-banner-promo-hint">
                            <span>{slide.ctaHint}</span>
                            <i className="fas fa-arrow-down" aria-hidden="true" />
                        </span>
                    ) : (
                        <span className="catalog-banner-image-cta">
                            <span>{slide.ctaLabel}</span>
                            <i className="fas fa-arrow-right" aria-hidden="true" />
                        </span>
                    );

                    return (
                        <div key={slide.id} className="catalog-banner-slide" data-slide-id={slide.id} aria-hidden={!isActive}>
                            {slide.type === 'product' ? (
                                <Link
                                    to={slide.href}
                                    className="catalog-banner-slide-link"
                                    aria-label={slide.ariaLabel}
                                    tabIndex={isActive ? 0 : -1}
                                >
                                    {media}
                                    {overlay}
                                </Link>
                            ) : slide.type === 'quote' ? (
                                <a
                                    href={slide.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="catalog-banner-slide-link"
                                    aria-label={slide.ariaLabel}
                                    tabIndex={isActive ? 0 : -1}
                                >
                                    {media}
                                    {overlay}
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    className="catalog-banner-slide-link catalog-banner-slide-btn"
                                    onClick={onScrollToCatalog}
                                    aria-label={slide.ariaLabel}
                                    tabIndex={isActive ? 0 : -1}
                                >
                                    {media}
                                    {overlay}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            {total > 1 && (
                <>
                    <button
                        type="button"
                        className="catalog-banner-arrow catalog-banner-arrow-prev"
                        onClick={goPrev}
                        aria-label="Portada anterior"
                    >
                        <i className="fas fa-chevron-left" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="catalog-banner-arrow catalog-banner-arrow-next"
                        onClick={goNext}
                        aria-label="Portada siguiente"
                    >
                        <i className="fas fa-chevron-right" aria-hidden="true" />
                    </button>
                    <div className="catalog-banner-controls" role="group" aria-label="Controles de portada">
                        <div className="catalog-banner-dots">
                            {heroBannerSlides.map((slide, idx) => (
                                <button
                                    key={slide.id}
                                    type="button"
                                    className={`catalog-banner-dot${idx === activeIndex ? ' is-active' : ''}`}
                                    onClick={() => setActiveIndex(idx)}
                                    aria-label={`Mostrar portada ${idx + 1}`}
                                    aria-pressed={idx === activeIndex}
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </header>
    );
};

const CatalogPromoTicker = () => {
    const promoUrl = quoteHref('Promoción de primera compra: 10% de descuento');
    const message = '10% de descuento en tu primera compra • Cotiza ya!!';

    return (
        <a
            className="catalog-promo-ticker"
            href={promoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="10% de descuento en tu primera compra. Cotiza ya por WhatsApp."
        >
            <div className="catalog-promo-ticker-track">
                {Array.from({ length: 8 }, (_, dup) => (
                    <div key={dup} className="catalog-promo-ticker-group" aria-hidden={dup > 0}>
                        <span className="catalog-promo-ticker-item">{message}</span>
                    </div>
                ))}
            </div>
        </a>
    );
};

const Products = () => {
    const { categorySlug } = useParams();
    const catalogSectionRef = useRef(null);
    const [searchQuery, setSearchQuery] = useState('');
    const selectedCategory = categorySlug ? categoryBySlug(categorySlug) : null;
    const category = selectedCategory?.name || 'Todos';
    const usesColorCatalog = selectedCategory?.id === 'tejas' || selectedCategory?.id === 'tumbados';
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const searchResults = useMemo(() => {
        if (!normalizedQuery) return [];
        return catalogProducts.filter((product) => {
            const searchableText = `${product.name} ${product.category} ${product.description} ${product.searchTerms || ''}`
                .toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            return searchableText.includes(normalizedQuery);
        }).slice(0, 6);
    }, [normalizedQuery]);
    const visibleProducts = useMemo(() => {
        return catalogProducts.filter((product) => {
            if (category !== 'Todos' && product.category !== category) return false;
            if (usesColorCatalog && (product.id === 'teja-espanola-pvc' || product.id === 'tumbado-pvc')) return false;
            if (!normalizedQuery) return true;
            const searchableText = `${product.name} ${product.category} ${product.description} ${product.searchTerms || ''}`
                .toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            return searchableText.includes(normalizedQuery);
        });
    }, [category, normalizedQuery, usesColorCatalog]);
    const heading = selectedCategory ? selectedCategory.name : 'Productos Arkicons';

    if (categorySlug && !selectedCategory) return <Navigate to="/productos" replace />;

    const scrollToCatalog = () => {
        const target = catalogSectionRef.current || document.getElementById('catalog-section');
        if (!target) return;
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    };

    return (
        <div className="catalog-page">
            {selectedCategory ? (
                <header className="catalog-hero">
                    <div className="catalog-hero-bg">
                        <img
                            src={selectedCategory.heroImage?.src || '/images/proyectos/project-1.jpg'}
                            srcSet={selectedCategory.heroImage?.srcSet}
                            sizes="100vw"
                            alt=""
                            aria-hidden="true"
                            width="1920"
                            height="1080"
                            fetchPriority="high"
                        />
                        <div className="catalog-hero-overlay" aria-hidden="true" />
                    </div>
                    <div className="catalog-hero-content">
                        <span className="page-kicker">MATERIALES PARA TU PROYECTO</span>
                        <h1>{heading}</h1>
                        <p>{selectedCategory.description}</p>
                        <a className="catalog-hero-link" href={quoteHref(heading)} target="_blank" rel="noopener noreferrer">
                            Solicitar catálogo <i className="fas fa-arrow-right" aria-hidden="true" />
                        </a>
                    </div>
                </header>
            ) : (
                <CatalogHeroBannerCarousel onScrollToCatalog={scrollToCatalog} />
            )}

            <CatalogPromoTicker />

            <section id="catalog-section" ref={catalogSectionRef} className="catalog-section" aria-labelledby={usesColorCatalog ? (selectedCategory.id === 'tejas' ? 'tejas-shop-title' : 'tumbado-shop-title') : 'catalog-heading'}>
                {!usesColorCatalog && <div className="catalog-heading-row">
                    <div><h2 id="catalog-heading">{selectedCategory ? selectedCategory.name : 'Encuentra el producto que buscabas'}</h2></div>
                </div>}
                {!selectedCategory && <div className="catalog-search-wrap">
                    <div className="catalog-search-row">
                        <img className="catalog-search-logo" src="/images/logos/arkicons/logo_pestana.png" alt="Arkicons" width="40" height="40" />
                        <form className="catalog-product-search" role="search" onSubmit={(event) => { event.preventDefault(); scrollToCatalog(); }}>
                            <label className="visually-hidden" htmlFor="catalog-search-input">Buscar productos</label>
                            <i className="fas fa-search" aria-hidden="true" />
                            <input id="catalog-search-input" type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="¿Qué producto estás buscando?" autoComplete="off" aria-controls="catalog-search-results" />
                            <button type="submit">Buscar</button>
                        </form>
                    </div>
                    {normalizedQuery && <div id="catalog-search-results" className="catalog-search-results" aria-live="polite">
                        {searchResults.length ? searchResults.map((product) => <Link key={product.id} to={product.href} className="catalog-search-result"><img src={product.image} alt="" loading="lazy" /><span><strong>{product.name}</strong><small>{product.category}</small></span><i className="fas fa-arrow-right" aria-hidden="true" /></Link>) : <p>No encontramos productos para “{searchQuery}”.</p>}
                    </div>}
                </div>}
                {selectedCategory?.id === 'tejas' && <TejasColorCatalog />}
                {selectedCategory?.id === 'tumbados' && <TumbadoColorCatalog />}
                {!selectedCategory && !normalizedQuery && <div className="catalog-home-groups">
                    {catalogHomeGroups.map((group) => {
                        if (group.campaign) return <React.Fragment key={group.id}>{group.campaign}</React.Fragment>;
                        if (group.colorCatalog) return <React.Fragment key={group.id}>{group.colorCatalog}</React.Fragment>;
                        const products = catalogProducts.filter((product) => product.category === (group.category || group.title || group.id));
                        return (
                            <section key={group.id} className="catalog-category-group" aria-labelledby={`catalog-group-${group.id}`}>
                                <h3 id={`catalog-group-${group.id}`}>{group.title}</h3>
                                <div className="catalog-product-grid">
                                    {products.map((product) => (
                                        ['Pisos PVC', 'Mármol PVC'].includes(product.category)
                                            ? <CatalogFinishCard key={product.id} product={product} />
                                            : <CatalogProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>}
                {(selectedCategory || normalizedQuery) && !usesColorCatalog && visibleProducts.length ? <div className="catalog-product-grid" id="catalog-grid">
                    {visibleProducts.map((product) => (
                        ['Pisos PVC', 'Mármol PVC'].includes(product.category)
                            ? <CatalogFinishCard key={product.id} product={product} />
                            : <CatalogProductCard key={product.id} product={product} />
                    ))}
                </div> : (selectedCategory || normalizedQuery) && !usesColorCatalog && <p className="catalog-empty" role="status">No encontramos productos con esa búsqueda. Prueba otro nombre o categoría.</p>}
            </section>

            {selectedCategory?.id === 'paneles' && (
                <>
                    <WpcColorCatalog />
                    <BeforeAfterSection />
                </>
            )}

            <section className="catalog-contact-strip"><div><span className="page-kicker">¿BUSCAS UNA MEDIDA O ACABADO ESPECÍFICO?</span><h2>Te ayudamos a encontrarlo.</h2></div><Link to="/contacto" className="catalog-contact-button">Hablar con Arkicons <i className="fas fa-arrow-right" aria-hidden="true" /></Link></section>
        </div>
    );
};

export default Products;
