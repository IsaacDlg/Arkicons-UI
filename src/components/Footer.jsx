import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Brand Section */}
                    <div className="footer-col brand-col">
                        <div className="footer-logo">
                            <span className="brand-text">ARKICONS</span>
                        </div>
                        <p className="footer-desc">
                            Tejas PVC, cielos rasos y revestimientos para proyectos en Ecuador.
                        </p>
                        <div className="social-links" aria-label="Redes sociales de Arkicons">
                            <a href="https://www.facebook.com/share/1BbufgS9nH/" target="_blank" rel="noopener noreferrer" aria-label="Facebook de Arkicons (abre en una nueva pestaña)"><i className="fab fa-facebook-f" aria-hidden="true"></i></a>
                            <a href="https://www.instagram.com/arkicons.ec?igsh=czc0amdqcTc0MnB2" target="_blank" rel="noopener noreferrer" aria-label="Instagram de Arkicons (abre en una nueva pestaña)"><i className="fab fa-instagram" aria-hidden="true"></i></a>
                            <a href="https://www.tiktok.com/@arkicons.ec?_r=1&_t=ZM-927Eou6akqe" target="_blank" rel="noopener noreferrer" aria-label="TikTok de Arkicons (abre en una nueva pestaña)"><i className="fab fa-tiktok" aria-hidden="true"></i></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-col">
                        <h4>Enlaces Rápidos</h4>
                        <ul className="site-footer-links">
                            <li><Link to="/">Inicio</Link></li>
                            <li><Link to="/nosotros">Nosotros</Link></li>
                            <li><Link to="/productos">Productos</Link></li>
                            <li><Link to="/contacto">Contacto</Link></li>
                        </ul>
                    </div>

                    {/* Products Links */}
                    <div className="footer-col">
                        <h4>Explora</h4>
                        <ul className="site-footer-links">
                            <li><Link to="/productos/categoria/tejas">Tejas</Link></li>
                            <li><Link to="/productos/categoria/paneles">Paneles</Link></li>
                            <li><Link to="/productos/tumbado-pvc">Tumbados</Link></li>
                            <li><Link to="/productos/categoria/accesorios">Accesorios</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="footer-col contact-col">
                        <h4>Contacto</h4>
                        <ul className="contact-list">
                            <li>
                                <i className="fas fa-location-dot" aria-hidden="true"></i>
                                <div>
                                    <span className="contact-type">Matriz Sangolquí</span>
                                    <span>Av. de los Shyris y Calle Florida, Sangolquí</span>
                                </div>
                            </li>
                            <li>
                                <i className="fas fa-location-dot" aria-hidden="true"></i>
                                <div>
                                    <span className="contact-type">Sucursal Calderón</span>
                                    <span>Capitán Geovani Calles y Ricardo Calderón, entrada a Marianitas</span>
                                </div>
                            </li>
                            <li>
                                <i className="fas fa-phone" aria-hidden="true"></i>
                                <div>
                                    <span className="contact-type">Teléfono</span>
                                    <a href="tel:+593987676761" aria-label="Llamar al teléfono 098 767 6761">098 767 6761</a>
                                </div>
                            </li>
                            <li>
                                <i className="fas fa-envelope" aria-hidden="true"></i>
                                <div>
                                    <span className="contact-type">Correo electrónico</span>
                                    <a href="mailto:arkiconsec@gmail.com" aria-label="Enviar correo a arkiconsec@gmail.com">arkiconsec@gmail.com</a>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {currentYear} Arkicons. Todos los derechos reservados.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
