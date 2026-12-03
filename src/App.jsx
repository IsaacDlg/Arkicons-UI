import React, { useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Contact from './pages/Contact';
import { catalogCategories, catalogProducts, categoryBySlug, productBySlug } from './data/catalogProducts.mjs';
import './index.css';

const routeMetadata = {
    '/': { title: 'Arkicons | Teja PVC, paneles y acabados', description: 'Teja española PVC, tumbados, paneles y accesorios para construcción en Ecuador. Explora el catálogo y solicita una cotización a Arkicons.' },
    '/productos': { title: 'Catálogo de tejas, paneles y accesorios | Arkicons', description: 'Explora tejas, paneles y láminas, tumbados PVC y accesorios para cubiertas. Consulta opciones y cotiza con Arkicons.' },
    '/nosotros': { title: 'Importadora Arkicons | Materiales y acabados de construcción', description: 'Conoce Importadora Arkicons, sus líneas de materiales para cubiertas y acabados, asesoría y opciones de instalación.' },
    '/contacto': { title: 'Contacto y cotizaciones | Importadora Arkicons', description: 'Consulta productos, medidas y disponibilidad con Arkicons por WhatsApp o correo. Atención en Sangolquí y Calderón.' },
};

function getPage(pathname) {
    if (pathname === '/') return { title: routeMetadata['/'].title, description: routeMetadata['/'].description, crumbs: [] };
    if (pathname === '/productos') return { ...routeMetadata['/productos'], crumbs: [['Inicio', '/'], ['Productos', '/productos']] };
    if (pathname === '/nosotros' || pathname === '/contacto') {
        const data = routeMetadata[pathname];
        const label = pathname === '/nosotros' ? 'Nosotros' : 'Contacto';
        return { ...data, crumbs: [['Inicio', '/'], [label, pathname]] };
    }

    const categoryRoute = pathname.match(/^\/productos\/categoria\/([^/]+)$/);
    if (categoryRoute) {
        const category = categoryBySlug(categoryRoute[1]);
        if (!category) return null;
        return {
            title: `${category.name} para construcción | Arkicons`,
            description: `${category.description} Consulta los productos de ${category.name.toLocaleLowerCase('es')} de Arkicons y solicita una cotización.`,
            crumbs: [['Inicio', '/'], ['Productos', '/productos'], [category.name, pathname]],
        };
    }

    const productRoute = pathname.match(/^\/productos\/([^/]+)$/);
    if (productRoute) {
        const product = productBySlug(productRoute[1]);
        if (!product) return null;
        const category = catalogCategories.find((item) => item.name === product.category);
        return {
            title: `${product.name} | Ficha y cotización | Arkicons`,
            description: `${product.description} Consulta características y solicita una cotización a Arkicons.`,
            product,
            crumbs: [['Inicio', '/'], ['Productos', '/productos'], [product.category, `/productos/categoria/${category.id}`], [product.name, pathname]],
        };
    }
    return null;
}

function setMeta(selector, key, value, content) {
    let element = document.head.querySelector(selector);
    if (!element) {
        element = document.createElement('meta');
        document.head.append(element);
    }
    element.setAttribute(key, value);
    element.setAttribute('content', content);
}

function setCanonical(url) {
    let element = document.head.querySelector('link[rel="canonical"]');
    if (!url) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement('link');
        element.rel = 'canonical';
        document.head.append(element);
    }
    element.href = url;
}

function rootSchemas() {
    const origin = window.location.origin;
    const siteRoot = new URL(import.meta.env.BASE_URL, origin).toString().replace(/\/$/, '');
    const orgId = `${siteRoot}/#organization`;
    const organization = { '@context': 'https://schema.org', '@type': 'Organization', '@id': orgId, name: 'Importadora Arkicons', logo: new URL('images/logos/arkicons/arkicons_logo_transparent.png', `${siteRoot}/`).toString(), email: 'arkiconsec@gmail.com', telephone: '+593987676761', sameAs: ['https://www.facebook.com/share/1BbufgS9nH/', 'https://www.instagram.com/arkicons.ec', 'https://www.tiktok.com/@arkicons.ec'] };
    const locations = [
        { name: 'Importadora Arkicons - Matriz', streetAddress: 'Av. de los Shyris y Calle Florida', addressLocality: 'Sangolquí' },
        { name: 'Importadora Arkicons - Sucursal Marianitas', streetAddress: 'Capitán Geovani Calles y Ricardo Calderón, entrada a Marianitas', addressLocality: 'Calderón' },
    ].map((location) => ({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: location.name, parentOrganization: { '@id': orgId }, telephone: '+593987676761', email: 'arkiconsec@gmail.com', address: { '@type': 'PostalAddress', streetAddress: location.streetAddress, addressLocality: location.addressLocality, addressCountry: 'EC' } }));
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Arkicons', publisher: { '@id': orgId }, inLanguage: 'es-EC' };
    const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
        ['¿Qué líneas de productos ofrece Arkicons?', 'Teja española PVC, accesorios para cubierta, panel ranurado WPC, revestimientos de mármol PVC, lámina adhesiva estilo mármol y tumbado PVC.'],
        ['¿Cómo consulto precio y disponibilidad?', 'Escríbenos por WhatsApp e indica el producto, las medidas que buscas y tu ciudad. El equipo confirmará las opciones vigentes.'],
        ['¿Arkicons ofrece instalación?', 'La información comercial de Arkicons indica asesoría profesional e instalación opcional. Consulta cobertura, condiciones y disponibilidad con el equipo.'],
        ['¿Puedo confirmar colores y medidas antes de comprar?', 'Sí. Consulta las muestras, medidas y disponibilidad vigentes al solicitar tu cotización.'],
    ].map(([name, answer]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } })) };
    return [organization, ...locations, website, faq];
}

function setStructuredData(data) {
    let script = document.head.querySelector('script[data-arkicons-schema]');
    if (!data) {
        script?.remove();
        return;
    }
    if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.arkiconsSchema = 'true';
        document.head.append(script);
    }
    script.textContent = JSON.stringify(data);
}

function RouteEffects() {
    const { pathname, hash } = useLocation();
    const normalizedPath = pathname.replace(/\/$/, '') || '/';
    const page = useMemo(() => getPage(normalizedPath), [normalizedPath]);

    useEffect(() => {
        const title = page?.title || 'Página no encontrada | Arkicons';
        const description = page?.description || 'No encontramos esa página. Explora el catálogo de productos Arkicons.';
        const siteUrl = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
        document.title = title;
        document.documentElement.lang = 'es-EC';
        setMeta('meta[name="description"]', 'name', 'description', description);
        setMeta('meta[property="og:title"]', 'property', 'og:title', title);
        setMeta('meta[property="og:description"]', 'property', 'og:description', description);
        setMeta('meta[property="og:type"]', 'property', 'og:type', page?.product ? 'product' : 'website');
        setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
        setMeta('meta[name="robots"]', 'name', 'robots', page ? 'index, follow' : 'noindex, follow');
        setCanonical(page && siteUrl ? `${siteUrl}${normalizedPath}` : null);
        if (siteUrl && page) {
            setMeta('meta[property="og:url"]', 'property', 'og:url', `${siteUrl}${normalizedPath}`);
            const imagePath = page.product?.gallery?.[0]?.image || '/images/proyectos/project-2.jpg';
            const absoluteImageUrl = new URL(imagePath, window.location.origin).toString();
            setMeta('meta[property="og:image"]', 'property', 'og:image', absoluteImageUrl);
            setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImageUrl);
        } else {
            document.head.querySelector('meta[property="og:url"]')?.remove();
            document.head.querySelector('meta[property="og:image"]')?.remove();
            document.head.querySelector('meta[name="twitter:image"]')?.remove();
        }

        let structuredData = null;
        if (normalizedPath === '/') structuredData = rootSchemas();
        else if (page?.product) structuredData = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: page.product.name,
            description: page.product.descriptionLong,
            image: page.product.gallery.map((photo) => new URL(photo.image, window.location.origin).toString()),
            brand: { '@type': 'Brand', name: 'Arkicons' },
            category: page.product.category,
        };
        if (page?.crumbs?.length > 1) structuredData = [structuredData, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: page.crumbs.map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${siteUrl || window.location.origin}${path}` })) }].filter(Boolean);
        setStructuredData(structuredData);
        if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [normalizedPath, hash, page]);

    return null;
}

function NotFound() {
    return (
        <section className="store-not-found">
            <span className="page-kicker">PÁGINA NO ENCONTRADA</span>
            <h1>Busquemos otra solución.</h1>
            <p>La dirección que abriste no existe o ya cambió.</p>
            <div><Link to="/productos" className="catalog-contact-button">Ver productos <i className="fas fa-arrow-right" aria-hidden="true" /></Link><Link to="/" className="store-not-found-home">Volver al inicio</Link></div>
        </section>
    );
}

function App() {
    return (
            <Router basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <RouteEffects />
            <Layout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/productos" element={<Products />} />
                    <Route path="/productos/categoria/tumbados" element={<Navigate to="/productos/tumbado-pvc" replace />} />
                    <Route path="/productos/categoria/:categorySlug" element={<Products />} />
                    <Route path="/productos/:slug" element={<ProductDetail />} />
                    <Route path="/nosotros" element={<About />} />
                    <Route path="/contacto" element={<Contact />} />
                    <Route path="/about" element={<Navigate to="/nosotros" replace />} />
                    <Route path="/products" element={<Navigate to="/productos" replace />} />
                    <Route path="/contact" element={<Navigate to="/contacto" replace />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;
