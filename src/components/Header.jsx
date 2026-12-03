import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

const socialLinks = [
    { name: 'Facebook', href: 'https://www.facebook.com/share/1BbufgS9nH/', icon: 'fab fa-facebook-f', label: 'Arkicons en Facebook' },
    { name: 'Instagram', href: 'https://www.instagram.com/arkicons.ec?igsh=czc0amdqcTc0MnB2', icon: 'fab fa-instagram', label: 'Arkicons en Instagram' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@arkicons.ec?_r=1&_t=ZM-927Eou6akqe', icon: 'fab fa-tiktok', label: 'Arkicons en TikTok' },
];

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const location = useLocation();

    // Close menu on route change
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location]);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMenuOpen]);

    useEffect(() => {
        if (!isMenuOpen) return undefined;
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false);
                document.querySelector('.mobile-toggle')?.focus();
            }
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [isMenuOpen]);

    // Handle Scroll Effect
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMenu = () => setIsMenuOpen((open) => !open);

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        if (path === '/nosotros' && location.hash === '#contacto') return false;
        return location.pathname.startsWith(path);
    };

    return (
        <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
            <div className="main-nav">
                <div className="container nav-content">
                    {/* Logo */}
                    <Link to="/" className="brand-logo" aria-label="Arkicons - Inicio">
                        <img src="/images/logos/arkicons/logo_pestana.png" alt="Arkicons" className="brand-icon" />
                        <span className="brand-text">ARKICONS</span>
                    </Link>

                    {/* Desktop Navigation & Mobile Drawer */}
                    <nav id="main-navigation" aria-label="Navegación principal" className={`nav-links-container ${isMenuOpen ? 'active' : ''}`}>
                        {/* Mobile Drawer Header */}
                        <div className="mobile-drawer-header">
                            <span className="mobile-drawer-title">Menú de navegación</span>
                            <button
                                type="button"
                                className="mobile-drawer-close"
                                onClick={() => setIsMenuOpen(false)}
                                aria-label="Cerrar menú de navegación"
                            >
                                <i className="fas fa-times" aria-hidden="true" />
                            </button>
                        </div>

                        <ul className="nav-list" role="list">
                            <li>
                                <Link
                                    to="/"
                                    aria-current={isActive('/') ? 'page' : undefined}
                                    className={isActive('/') ? 'active' : ''}
                                >
                                    <span>Inicio</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/productos"
                                    aria-current={isActive('/productos') ? 'page' : undefined}
                                    className={isActive('/productos') ? 'active' : ''}
                                >
                                    <span>Productos</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/nosotros"
                                    aria-current={isActive('/nosotros') ? 'page' : undefined}
                                    className={isActive('/nosotros') ? 'active' : ''}
                                >
                                    <span>Nosotros</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/nosotros#contacto"
                                    aria-current={location.pathname === '/nosotros' && location.hash === '#contacto' ? 'page' : undefined}
                                    className={location.pathname === '/nosotros' && location.hash === '#contacto' ? 'active' : ''}
                                >
                                    <span>Contacto</span>
                                </Link>
                            </li>
                        </ul>

                        {/* Mobile Drawer Action & Single Social Group */}
                        <div className="mobile-drawer-actions">
                            <Link
                                to="/contacto"
                                className="mobile-drawer-quote-btn"
                            >
                                <i className="fas fa-file-invoice" aria-hidden="true" />
                                <span>Cotizar ahora</span>
                            </Link>
                            <div className="mobile-drawer-social">
                                <span className="mobile-drawer-social-label">Síguenos en redes</span>
                                <div className="header-social-items" aria-label="Redes sociales de Arkicons">
                                    {socialLinks.map((item) => (
                                        <a
                                            key={item.name}
                                            href={item.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={item.label}
                                            title={item.name}
                                        >
                                            <i className={item.icon} aria-hidden="true" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </nav>

                    {/* Desktop Primary CTA */}
                    <div className="desktop-nav-actions">
                        <Link
                            to="/contacto"
                            className="primary-header-cta"
                        >
                            <span>Cotizar ahora</span>
                            <i className="fas fa-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>

                    {/* Mobile Header Bar: Quick CTA + Hamburger Toggle */}
                    <div className="mobile-header-bar">
                        <Link
                            to="/contacto"
                            className="mobile-header-quote-btn"
                            aria-label="Cotizar ahora en la página de contacto"
                        >
                            <span>Cotizar</span>
                        </Link>
                        <button
                            type="button"
                            className="mobile-toggle"
                            onClick={toggleMenu}
                            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
                            aria-expanded={isMenuOpen}
                            aria-controls="main-navigation"
                        >
                            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
