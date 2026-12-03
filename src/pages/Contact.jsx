import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './ProductPages.css';

const Contact = () => {
    const [draftOpened, setDraftOpened] = useState(false);
    const [searchParams] = useSearchParams();
    const product = searchParams.get('producto')?.replaceAll('-', ' ') || '';

    const prepareEmail = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const subject = `Consulta Arkicons${product ? ` · ${product}` : ''} · ${form.get('name')}`;
        const body = `Nombre: ${form.get('name')}\nCorreo: ${form.get('email')}\nProducto de interés: ${product || 'Por definir'}\n\n${form.get('message')}`;
        window.location.href = `mailto:arkiconsec@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setDraftOpened(true);
    };

    return (
        <div className="contact-page">
            <nav className="catalog-breadcrumb" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span>/</span><span aria-current="page">Contacto</span></nav>
            <header className="contact-hero"><span className="page-kicker">ATENCIÓN ARKICONS · ECUADOR</span><h1>Conversemos sobre tu proyecto.</h1><p>Consulta medidas, colores, disponibilidad o solicita una cotización para tu obra.</p><a href="https://wa.me/593987676761?text=Hola%2C%20quiero%20consultar%20por%20los%20productos%20Arkicons." target="_blank" rel="noopener noreferrer" className="catalog-contact-button"><i className="fab fa-whatsapp" aria-hidden="true" /> Escribir por WhatsApp</a></header>

            <section className="contact-content">
                <div className="contact-info-panel">
                    <span className="page-kicker">HABLEMOS</span><h2>Estamos para orientarte.</h2><p>Elige el canal que prefieras para consultar por nuestros productos.</p>
                    <a className="contact-info-line" href="https://wa.me/593987676761" target="_blank" rel="noopener noreferrer"><i className="fab fa-whatsapp" aria-hidden="true" /><span><small>WhatsApp</small><strong>098 767 6761</strong></span><i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /></a>
                    <a className="contact-info-line" href="mailto:arkiconsec@gmail.com"><i className="far fa-envelope" aria-hidden="true" /><span><small>Correo electrónico</small><strong>arkiconsec@gmail.com</strong></span><i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /></a>
                    <div className="contact-addresses"><h3>Visítanos</h3><p><strong>Matriz</strong><br />Av. de los Shyris y Calle Florida<br />Sangolquí, Ecuador</p><p><strong>Sucursal</strong><br />Capitán Geovani Calles y Ricardo Calderón<br />Marianitas – Calderón</p></div>
                    <div className="contact-social-section" aria-label="Redes sociales oficiales">
                        <small>Síguenos en redes sociales</small>
                        <div className="contact-social-icons">
                            <a href="https://www.facebook.com/share/1BbufgS9nH/" target="_blank" rel="noopener noreferrer" aria-label="Arkicons en Facebook"><i className="fab fa-facebook-f" aria-hidden="true" /> Facebook</a>
                            <a href="https://www.instagram.com/arkicons.ec?igsh=czc0amdqcTc0MnB2" target="_blank" rel="noopener noreferrer" aria-label="Arkicons en Instagram"><i className="fab fa-instagram" aria-hidden="true" /> Instagram</a>
                            <a href="https://www.tiktok.com/@arkicons.ec?_r=1&_t=ZM-927Eou6akqe" target="_blank" rel="noopener noreferrer" aria-label="Arkicons en TikTok"><i className="fab fa-tiktok" aria-hidden="true" /> TikTok</a>
                        </div>
                    </div>
                </div>

                <form className="contact-message-form" onSubmit={prepareEmail}>
                    <span className="page-kicker">ENVÍANOS TU CONSULTA</span><h2>¿Qué necesitas?</h2><p>El formulario abre un borrador en tu aplicación de correo para que lo revises y envíes.</p>
                    {product && <p className="contact-product-context">Producto de interés: <strong>{product}</strong></p>}
                    <label htmlFor="contact-name">Nombre</label><input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Tu nombre" required />
                    <label htmlFor="contact-email">Correo electrónico</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="tu@correo.com" required />
                    <label htmlFor="contact-message">Mensaje</label><textarea id="contact-message" name="message" rows="5" placeholder="Cuéntanos qué producto o medidas buscas" required />
                    <button type="submit" className="catalog-contact-button">Preparar correo <i className="fas fa-arrow-right" aria-hidden="true" /></button>
                    {draftOpened && <p className="contact-email-status" role="status">Si tienes una aplicación de correo configurada, se abrirá un borrador. El mensaje no se envía hasta que lo confirmes.</p>}
                </form>
            </section>
        </div>
    );
};

export default Contact;
