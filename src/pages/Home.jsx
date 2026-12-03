import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BeforeAfterSection from '../components/BeforeAfterSection';
import './Home.css';

const collections = [
    {
        title: 'Tejas',
        category: 'Cubiertas',
        image: '/images/colecciones/teja-espanola.jpg',
        to: '/productos/categoria/tejas',
        number: '01',
        backTitle: 'Teja española PVC',
        description: 'Teja española PVC de la más alta calidad, ligera, termoacústica y con alta resistencia a la intemperie para cubiertas residenciales y comerciales.',
    },
    {
        title: 'Paneles',
        category: 'Revestimientos',
        image: '/images/colecciones/paneles-wpc.jpg',
        to: '/productos/categoria/paneles',
        number: '02',
        backTitle: 'Paneles',
        description: 'Paneles decorativos para renovar y dar carácter a tus espacios interiores.',
    },
    {
        title: 'Tumbados PVC',
        category: 'Interiores',
        image: '/images/colecciones/tumbados-pvc.jpg',
        to: '/productos/tumbado-pvc',
        number: '03',
        backTitle: 'Tumbados PVC',
        description: 'Cielos rasos de PVC lavables, impermeables y resistentes a plagas, diseñados para una instalación rápida y acabados limpios.',
    },
    {
        title: 'Mármol PVC',
        category: 'Acabados',
        image: '/images/productos/marmol-pvc/celeste/1796136992791.jpg',
        to: '/productos/categoria/marmol-pvc',
        number: '04',
        backTitle: 'Mármol PVC',
        description: 'Acabados marmolizados para transformar paredes y crear espacios con personalidad.',
    },
    {
        title: 'Pisos PVC',
        category: 'Interiores',
        image: '/images/productos/piso-pvc/maderado-claro/1796135988188.jpg',
        to: '/productos/categoria/pisos-pvc',
        number: '05',
        backTitle: 'Pisos PVC',
        description: 'Pisos PVC en distintos tonos para renovar tus espacios interiores.',
    },
];

const typewriterWords = ['tu proyecto.', 'tus sueños.', 'tus ideas.', 'tu espacio.', 'tu hogar.'];

const Home = () => {
    const categoryTrackRef = useRef(null);
    const liquidationRef = useRef(null);
    const tileFeatureRef = useRef(null);
    const distributorCardRef = useRef(null);
    const [wordIndex, setWordIndex] = useState(0);
    const [currentText, setCurrentText] = useState('tu proyecto.');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isPageVisible, setIsPageVisible] = useState(() => !document.hidden);
    const [visibleCategoryCount, setVisibleCategoryCount] = useState(3);
    const [activeCategoryPage, setActiveCategoryPage] = useState(0);
    const categoryPageCount = Math.max(1, collections.length - visibleCategoryCount + 1);
    const selectedCategoryPage = Math.min(activeCategoryPage, categoryPageCount - 1);

    useEffect(() => {
        const sections = [liquidationRef.current, tileFeatureRef.current, distributorCardRef.current].filter(Boolean);
        if (!sections.length) return undefined;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-entered');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -25% 0px', threshold: 0 });
        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const updateVisibleCategoryCount = () => {
            const width = window.innerWidth;
            setVisibleCategoryCount(width <= 560 ? 1 : width <= 900 ? 2 : 3);
        };
        updateVisibleCategoryCount();
        window.addEventListener('resize', updateVisibleCategoryCount);
        return () => window.removeEventListener('resize', updateVisibleCategoryCount);
    }, []);

    const scrollToCategoryPage = (page) => {
        const track = categoryTrackRef.current;
        if (!track) return;
        const nextPage = Math.max(0, Math.min(page, categoryPageCount - 1));
        const card = track.children[nextPage];
        if (!card) return;
        setActiveCategoryPage(nextPage);
        const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
        track.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };

    const handleCategoryTrackScroll = () => {
        const track = categoryTrackRef.current;
        const firstCard = track?.children[0];
        if (!track || !firstCard) return;
        const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
        const step = firstCard.getBoundingClientRect().width + gap;
        if (step > 0) setActiveCategoryPage(Math.min(Math.round(track.scrollLeft / step), categoryPageCount - 1));
    };

    const handleDistributorSubmit = (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const products = formData.getAll('products').join(', ') || 'Por definir';
        const message = [
            'Hola Arkicons, quiero trabajar como distribuidor.',
            `Nombre: ${formData.get('name')}`,
            `Negocio: ${formData.get('business')}`,
            `Teléfono: ${formData.get('phone')}`,
            `Correo: ${formData.get('email') || 'No indicado'}`,
            `Ciudad y provincia: ${formData.get('location')}`,
            `Canal de venta: ${formData.get('salesChannel')}`,
            `Productos de interés: ${products}`,
            `Compra mensual estimada: ${formData.get('monthlyVolume')}`,
            `Experiencia o consulta: ${formData.get('message') || 'Sin mensaje adicional'}`,
        ].join('\n');
        window.open(`https://wa.me/593983875544?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    };

    /* Efecto máquina de escribir (Typewriter) para el titular */
    useEffect(() => {
        if (!isPageVisible) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setCurrentText(typewriterWords[wordIndex]);
            return undefined;
        }

        const fullWord = typewriterWords[wordIndex];
        let speed = isDeleting ? 45 : 90;

        if (!isDeleting && currentText === fullWord) {
            // Pausa al terminar de escribir la palabra
            const timer = setTimeout(() => setIsDeleting(true), 2100);
            return () => clearTimeout(timer);
        }

        if (isDeleting && currentText === '') {
            // Pausa al terminar de borrar antes de la siguiente palabra
            setIsDeleting(false);
            setWordIndex((prev) => (prev + 1) % typewriterWords.length);
            const timer = setTimeout(() => {}, 300);
            return () => clearTimeout(timer);
        }

        const timer = setTimeout(() => {
            setCurrentText((prev) =>
                isDeleting
                    ? fullWord.substring(0, prev.length - 1)
                    : fullWord.substring(0, prev.length + 1)
            );
        }, speed);

        return () => clearTimeout(timer);
    }, [currentText, isDeleting, wordIndex, isPageVisible]);

    useEffect(() => {
        const updateVisibility = () => setIsPageVisible(!document.hidden);
        document.addEventListener('visibilitychange', updateVisibility);
        return () => {
            document.removeEventListener('visibilitychange', updateVisibility);
        };
    }, []);

    return (
    <div className="store-home">
        <section className="store-hero" aria-labelledby="home-title">
            <video
                className="store-hero-video"
                src="/images/portada/1126.mp4"
                poster="/images/proyectos/cubierta-residencial-terracota.jpg"
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
            />
            <div className="store-hero-shade" aria-hidden="true" />
            <div className="store-hero-content">
                <h1 id="home-title" aria-label="Materiales que hacen tu proyecto, tus sueños y tus ideas">
                    <span className="store-hero-static-title">Materiales<br />que hacen</span>
                    <span className="store-hero-dynamic-title">
                        <em>{currentText}</em><span className="typewriter-cursor" aria-hidden="true" />
                    </span>
                </h1>
                <p className="store-hero-subtitle">
                    Teja española PVC, paneles WPC, tumbados y accesorios para cubiertas duraderas y acabados limpios.
                </p>
                <div className="store-hero-actions">
                    <Link to="/productos" className="store-button store-button-orange">Explorar productos <i className="fas fa-arrow-right" aria-hidden="true" /></Link>
                    <a href="https://wa.me/593987676761?text=Hola%20Arkicons%2C%20quiero%20cotizar%20materiales%20para%20mi%20proyecto." target="_blank" rel="noopener noreferrer" className="store-button store-button-outline" aria-label="Cotizar por WhatsApp (abre en una nueva pestaña)">Cotizar por WhatsApp <i className="fab fa-whatsapp" aria-hidden="true" /></a>
                </div>
            </div>
        </section>

        <section className="store-intro" aria-label="Categorías principales de productos Arkicons">
            <div className="store-categories-heading">
                <h2 id="home-categories-title">Categorías principales</h2>
            </div>
            <div className="store-category-carousel" aria-label="Categorías principales">
                <button
                    className="store-category-arrow store-category-arrow-prev"
                    type="button"
                    onClick={() => scrollToCategoryPage(selectedCategoryPage - 1)}
                    disabled={selectedCategoryPage === 0}
                    aria-label="Categorías anteriores"
                >
                    <i className="fas fa-chevron-left" aria-hidden="true" />
                </button>
                <div
                    className="store-collections store-collections-categories"
                    ref={categoryTrackRef}
                    onScroll={handleCategoryTrackScroll}
                    role="region"
                    aria-labelledby="home-categories-title"
                    aria-roledescription="carrusel"
                    tabIndex={0}
                >
                {collections.map((item) => (
                    <Link
                        to={item.to}
                        className="store-collection-card"
                        key={item.number}
                        aria-label={`${item.backTitle}: ${item.description}`}
                    >
                        <div className="store-card-media">
                            <img src={item.image} alt={item.backTitle} loading="lazy" width="800" height="600" />
                            <div className="store-card-scrim" />
                            <div className="store-card-scrim-hover" />
                            <span className="store-card-tag">{item.category}</span>
                        </div>
                        <div className="store-card-body">
                            <h3 className="store-card-title">{item.backTitle}</h3>
                            <div className="store-card-reveal">
                                <div className="store-card-reveal-inner">
                                    <p className="store-card-desc">{item.description}</p>
                                    <span className="store-card-btn">
                                        <span>Ver productos</span>
                                        <i className="fas fa-arrow-right" aria-hidden="true" />
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
                </div>
                <button
                    className="store-category-arrow store-category-arrow-next"
                    type="button"
                    onClick={() => scrollToCategoryPage(selectedCategoryPage + 1)}
                    disabled={selectedCategoryPage >= categoryPageCount - 1}
                    aria-label="Más categorías"
                >
                    <i className="fas fa-chevron-right" aria-hidden="true" />
                </button>
                <div className="store-category-dots" role="group" aria-label="Seleccionar sección de categorías">
                    {Array.from({ length: categoryPageCount }, (_, page) => (
                        <button
                            type="button"
                            key={page}
                            className={`store-category-dot${selectedCategoryPage === page ? ' is-active' : ''}`}
                            onClick={() => scrollToCategoryPage(page)}
                            aria-label={`Mostrar categorías desde ${collections[page].title}`}
                            aria-pressed={selectedCategoryPage === page}
                        />
                    ))}
                </div>
            </div>
            <section ref={tileFeatureRef} className="home-tile-feature" aria-labelledby="home-tile-feature-title">
                <div className="home-tile-feature-copy">
                    <h2 id="home-tile-feature-title">¿Por qué elegir la teja española de PVC <span>Arkicons?</span></h2>
                    <p className="home-tile-feature-intro">Una cubierta de perfil clásico, fabricada en PVC para ofrecer una solución liviana y práctica en proyectos residenciales.</p>
                    <div className="home-tile-benefits">
                        <article>
                            <span aria-hidden="true"><i className="fas fa-feather-alt" /></span>
                            <div><h3>Liviana</h3><p>Reduce la carga estructural y facilita el transporte.</p></div>
                        </article>
                        <article>
                            <span aria-hidden="true"><i className="fas fa-tools" /></span>
                            <div><h3>Fácil instalación</h3><p>Ahorra tiempo y costos de mano de obra.</p></div>
                        </article>
                        <article>
                            <span aria-hidden="true"><i className="fas fa-cloud-sun-rain" /></span>
                            <div><h3>Resistente a la intemperie</h3><p>Soporta el sol y la lluvia, conserva el color y requiere poco mantenimiento.</p></div>
                        </article>
                        <article>
                            <span aria-hidden="true"><i className="fas fa-boxes" /></span>
                            <div><h3>Importación directa</h3><p>Precios competitivos sin intermediarios.</p></div>
                        </article>
                    </div>
                    <a
                        href="https://wa.me/593987676761?text=Hola%20Arkicons%2C%20quiero%20cotizar%20la%20teja%20espa%C3%B1ola%20PVC%20color%20naranja."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-tile-feature-cta"
                    >
                        <span>Cotizar teja</span> <i className="fas fa-arrow-right" aria-hidden="true" />
                    </a>
                </div>
                <div className="home-tile-feature-media">
                    <div className="home-tile-feature-video">
                        <iframe
                            src="https://www.tiktok.com/player/v1/7702110471184403733?music_info=1&description=1"
                            title="Video de Arkicons: teja española PVC naranja"
                            loading="lazy"
                            allow="fullscreen; encrypted-media; picture-in-picture; web-share"
                            allowFullScreen
                        />
                    </div>
                </div>
            </section>
            <section className="home-promo-strip" aria-label="Productos destacados Arkicons">
                <h2 className="home-promo-heading">¡Todo lo que necesitas para tu <strong>hogar</strong>!</h2>
                <div className="home-promo-tiles">
                    <Link to="/productos/categoria/pisos-pvc" className="home-promo-tile home-promo-floor">
                        <img src="/images/productos/piso-pvc/maderado-claro/1796135988188.jpg" alt="Piso PVC maderado claro instalado en comedor" loading="lazy" width="1024" height="1024" />
                        <span className="home-promo-eyebrow">Nuevo</span>
                        <div className="home-promo-tile-copy">
                            <h3>Pisos PVC</h3>
                            <span className="home-promo-action">Cotiza ya <i className="fas fa-arrow-right" aria-hidden="true" /></span>
                        </div>
                    </Link>
                    <Link to="/productos/categoria/marmol-pvc" className="home-promo-tile home-promo-marble">
                        <img src="/images/productos/marmol-pvc/celeste/1796136992791.jpg" alt="Panel de mármol PVC celeste instalado en una sala" loading="lazy" width="1024" height="1024" />
                        <span className="home-promo-eyebrow">Acabados que destacan</span>
                        <div className="home-promo-tile-copy">
                            <h3>Mármol PVC</h3>
                            <span className="home-promo-action">Ver acabados <i className="fas fa-arrow-right" aria-hidden="true" /></span>
                        </div>
                    </Link>
                </div>
                <div className="home-trend-ticker" role="region" aria-label="Tendencias 2027, Pisos PVC y Mármol PVC">
                    <div className="home-trend-track" aria-hidden="true">
                        {[0, 1, 2, 3].map((copy) => (
                            <div className="home-trend-group" key={copy}>
                                <span>TENDENCIAS 2027</span><i />
                                <span>Pisos PVC</span><i />
                                <span>Mármol PVC</span><i />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </section>

        <BeforeAfterSection />

        <section ref={liquidationRef} className="home-liquidation" aria-labelledby="home-liquidation-title">
          <div className="home-liquidation-stage">
            <div className="home-liquidation-copy">
                <h2 id="home-liquidation-title">Productos en <span>liquidación</span></h2>
                <p>En Arkicons damos una segunda oportunidad a productos con detalles, pero en perfecto estado. Aprovecha su precio más accesible. <strong className="home-liquidation-highlight">COTIZA YA</strong> y no pierdas esta oportunidad.</p>
                <div className="home-liquidation-actions">
                    <a href="https://wa.me/593983875544?text=Hola%20Arkicons%2C%20quiero%20consultar%20los%20productos%20en%20liquidaci%C3%B3n%20y%20su%20disponibilidad." target="_blank" rel="noopener noreferrer" className="home-liquidation-cta home-liquidation-message">
                        Enviar mensaje <i className="fab fa-whatsapp" aria-hidden="true" />
                    </a>
                    <a href="tel:+593983875544" className="home-liquidation-cta home-liquidation-call">
                        Llamar <i className="fas fa-phone" aria-hidden="true" />
                    </a>
                </div>
            </div>
            <div className="home-liquidation-video">
                <iframe
                    src="https://www.tiktok.com/player/v1/7704277075384913172?music_info=1&description=1"
                    title="Productos en liquidación de Arkicons en TikTok"
                    loading="lazy"
                    allow="fullscreen; encrypted-media; picture-in-picture; web-share"
                    allowFullScreen
                />
            </div>
          </div>
        </section>

        <section className="distributor-section" aria-labelledby="distributor-title">
            <div className="distributor-intro">
                <h2 id="distributor-title">¿Eres distribuidor? Escríbenos y trabaja con nosotros.</h2>
                <p>Cuéntanos sobre tu negocio y las líneas que te interesan. Nuestro equipo revisará tu solicitud y te contactará por WhatsApp.</p>
            </div>
            <div ref={distributorCardRef} className="distributor-card">
                <h3>Cuéntanos de tu negocio</h3>
                <p className="distributor-form-hint">Completa estos datos para iniciar la conversación.</p>
                {/* From Uiverse.io by themrsami - https://uiverse.io/themrsami/ordinary-shrimp-82
                    MIT License, Copyright (c) themrsami (themrsami) */}
                <form className="distributor-form" onSubmit={handleDistributorSubmit}>
                    <label>Nombre completo<input name="name" type="text" autoComplete="name" placeholder="Tu nombre" required /></label>
                    <label>Nombre del negocio<input name="business" type="text" autoComplete="organization" placeholder="Empresa o tienda" required /></label>
                    <label>Teléfono / WhatsApp<input name="phone" type="tel" autoComplete="tel" placeholder="09..." required /></label>
                    <label>Correo electrónico<input name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" /></label>
                    <label>Ciudad y provincia<input name="location" type="text" placeholder="Ej. Quito, Pichincha" required /></label>
                    <label>¿Cómo comercializas?
                        <select name="salesChannel" defaultValue="" required>
                            <option value="" disabled>Selecciona una opción</option>
                            <option>Tienda física</option>
                            <option>Venta en línea</option>
                            <option>Proyectos y construcción</option>
                            <option>Otro canal</option>
                        </select>
                    </label>
                    <fieldset className="distributor-products">
                        <legend>¿Qué productos te interesan?</legend>
                        <label><input type="checkbox" name="products" value="Teja PVC y accesorios" /> Teja PVC y accesorios</label>
                        <label><input type="checkbox" name="products" value="Paneles y revestimientos" /> Paneles y revestimientos</label>
                        <label><input type="checkbox" name="products" value="Tumbados PVC" /> Tumbados PVC</label>
                        <label><input type="checkbox" name="products" value="Pisos PVC" /> Pisos PVC</label>
                    </fieldset>
                    <label>Compra mensual estimada
                        <select name="monthlyVolume" defaultValue="" required>
                            <option value="" disabled>Selecciona un rango</option>
                            <option>Estoy empezando</option>
                            <option>Compras ocasionales</option>
                            <option>Compras mensuales</option>
                            <option>Volumen por proyecto</option>
                        </select>
                    </label>
                    <label className="distributor-message">Cuéntanos sobre tu experiencia o consulta<textarea name="message" rows="3" placeholder="¿Qué tipo de clientes atiendes?" /></label>
                    <button type="submit">Enviar solicitud por WhatsApp <i className="fab fa-whatsapp" aria-hidden="true" /></button>
                </form>
                <p className="distributor-privacy">Al enviar, se abrirá WhatsApp con tus respuestas para que puedas revisarlas y compartirlas.</p>
            </div>
        </section>

        <aside className="home-feature-socials" aria-label="Redes sociales de Arkicons">
            <a href="https://www.tiktok.com/@arkicons.ec" target="_blank" rel="noopener noreferrer" aria-label="TikTok de Arkicons (abre en una nueva pestaña)">
                <i className="fab fa-tiktok" aria-hidden="true" />
            </a>
            <a href="https://www.instagram.com/arki.consec/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Arkicons (abre en una nueva pestaña)">
                <i className="fab fa-instagram" aria-hidden="true" />
            </a>
            <a href="https://www.facebook.com/Arkiconsec/" target="_blank" rel="noopener noreferrer" aria-label="Facebook de Arkicons (abre en una nueva pestaña)">
                <i className="fab fa-facebook-f" aria-hidden="true" />
            </a>
            <span>Síguenos</span>
        </aside>
    </div>
    );
};

export default Home;
