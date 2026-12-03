import React from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children }) => {
    return (
        <>
            <a href="#contenido-principal" className="skip-link">Ir al contenido principal</a>
            <Header />

            <main id="contenido-principal" tabIndex="-1">
                {children}
            </main>

            <Footer />

            <a href="https://wa.me/593987676761?text=Hola%20Arkicons%2C%20quiero%20cotizar%20materiales%20para%20mi%20proyecto." className="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Cotizar por WhatsApp (abre en una nueva pestaña)">
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
            </a>
        </>
    );
};

export default Layout;
