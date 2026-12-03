import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './ProductPages.css';

const companySlides = [
    { src: '/images/proyectos/cubierta-translucida.jpg', alt: 'Cubierta translúcida naranja instalada en una estructura metálica' },
    { src: '/images/proyectos/dji_fly_20250724_155310_0207_1753849375416_photo.jpg', alt: 'Instalación de una cubierta de teja PVC vista desde arriba' },
    { src: '/images/proyectos/project-1.jpg', alt: 'Techo de teja española PVC instalado en una vivienda' },
    { src: '/images/proyectos/project-2.jpg', alt: 'Cubierta de teja PVC naranja en una vivienda' },
];

const About = () => {
    const location = useLocation();
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        const preloadSlide = (index) => {
            const image = new Image();
            image.src = companySlides[index].src;
        };
        preloadSlide(1);
        let currentIndex = 0;
        const interval = window.setInterval(() => {
            currentIndex = (currentIndex + 1) % companySlides.length;
            setActiveSlide(currentIndex);
            preloadSlide((currentIndex + 1) % companySlides.length);
        }, 2000);
        return () => window.clearInterval(interval);
    }, []);

    useEffect(() => {
        if (location.hash !== '#contacto') return undefined;
        const frame = requestAnimationFrame(() => {
            const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
            document.getElementById('contacto')?.scrollIntoView({ behavior, block: 'start' });
        });
        return () => cancelAnimationFrame(frame);
    }, [location.hash]);

    return (
      <div className="company-page">
        <nav className="catalog-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span>/</span><span aria-current="page">Nosotros</span></nav>
        <section className="company-hero">
            <div className="company-hero-copy"><h1>¿Quiénes somos?</h1><p>Somos una empresa dedicada a la importación de productos para cubiertas, arreglos y estética de tu hogar, trabajo o construcción. <strong className="company-hero-brand">Arkicons</strong> se creó con la visión de traer productos de muy alta calidad a precios de fábrica para todos los ecuatorianos.</p><Link to="/productos" className="catalog-contact-button">Explorar productos <i className="fas fa-arrow-right" aria-hidden="true" /></Link></div>
            <div className="company-hero-carousel" role="region" aria-label="Proyectos de cubiertas Arkicons">
                <img
                    key={companySlides[activeSlide].src}
                    className="company-hero-slide"
                    src={companySlides[activeSlide].src}
                    alt={companySlides[activeSlide].alt}
                    fetchPriority="high"
                />
            </div>
        </section>
        <section id="contacto" className="company-locations" aria-labelledby="company-locations-title">
            <h2 id="company-locations-title">¿Dónde nos encuentras?</h2>
            <div className="company-location-grid">
                <article className="company-location" aria-labelledby="company-location-sangolqui">
                    <div className="company-location-map">
                        <iframe src="https://maps.google.com/maps?q=-0.3349866%2C-78.4418552&z=16&output=embed" title="Minimapa de Importadora Arkicons en Sangolquí" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                    </div>
                    <div className="company-location-copy">
                        <span className="page-kicker">MATRIZ</span>
                        <h3 id="company-location-sangolqui">Sangolquí</h3>
                        <p><strong>Importadora Arkicons</strong><br />171103, Sangolquí, Ecuador</p>
                        <a className="company-location-contact" href="https://wa.me/593987676761" target="_blank" rel="noopener noreferrer"><i className="fab fa-whatsapp" aria-hidden="true" /> 098 767 6761</a>
                        <a className="company-location-contact" href="mailto:arkiconsec@gmail.com"><i className="far fa-envelope" aria-hidden="true" /> arkiconsec@gmail.com</a>
                        <a href="https://maps.app.goo.gl/QAG4C8ud2TK9GLsu6" target="_blank" rel="noopener noreferrer" className="catalog-contact-button">Abrir en Google Maps <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /></a>
                    </div>
                </article>
                <article className="company-location" aria-labelledby="company-location-calderon">
                    <div className="company-location-map">
                        <iframe src="https://maps.google.com/maps?q=Capit%C3%A1n%20Geovani%20Calles%20y%20Ricardo%20Calder%C3%B3n%2C%20entrada%20a%20Marianitas&z=15&output=embed" title="Minimapa de Arkicons en Calderón" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                    </div>
                    <div className="company-location-copy">
                        <span className="page-kicker">SUCURSAL</span>
                        <h3 id="company-location-calderon">Calderón</h3>
                        <p><strong>Importadora Arkicons</strong><br />Capitán Geovani Calles y Ricardo Calderón, entrada a Marianitas, Calderón, Ecuador.</p>
                        <a href="https://www.google.com/maps/search/Capit%C3%A1n+Geovani+Calles+y+Ricardo+Calder%C3%B3n,+entrada+a+Marianitas/@-0.0958857,-78.4498502,14z/" target="_blank" rel="noopener noreferrer" className="catalog-contact-button">Abrir en Google Maps <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /></a>
                    </div>
                </article>
            </div>
        </section>
      </div>
    );
};

export default About;
