const API_BASE = (import.meta.env?.VITE_SHOWROOM_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 120_000;

async function readJsonResponse(response, fallbackMessage) {
    let payload = {};
    try { payload = await response.json(); } catch { /* Keep the Spanish fallback for non-JSON server errors. */ }
    if (!response.ok) {
        const detail = typeof payload.detail === 'string' ? payload.detail : fallbackMessage;
        throw new Error(detail || fallbackMessage);
    }
    return payload;
}

async function request(path, options, fallbackMessage, signal, timeoutMs = REQUEST_TIMEOUT_MS) {
    const timeout = AbortSignal.timeout(timeoutMs);
    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    try {
        const response = await fetch(`${API_BASE}${path}`, { ...options, signal: requestSignal });
        return await readJsonResponse(response, fallbackMessage);
    } catch (error) {
        if (signal?.aborted) throw error;
        if (error.name === 'TimeoutError') throw new Error('El análisis tardó demasiado. Inténtalo de nuevo con una imagen más pequeña.');
        if (error instanceof TypeError) throw new Error('No se pudo conectar con el servicio de análisis de Arkicons.');
        throw error;
    }
}

export function analyzeShowroomPhoto(file, signal) {
    const data = new FormData();
    data.append('image', file, file.name);
    return request('/api/showroom/analyze', { method: 'POST', body: data },
        'No se pudo analizar la fotografía.', signal);
}

export function refineShowroomSurface({ analysisId, surfaceId, x, y }, signal) {
    return request('/api/showroom/select-surface', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysis_id: analysisId, surface_id: surfaceId, x, y }),
    }, 'No se pudo seleccionar esta superficie. Intenta tocar otra zona.', signal);
}

export function getShowroomAiHealth(signal) {
    return request('/api/showroom/health', { method: 'GET' },
        'El servicio de detección no está disponible.', signal, 2500);
}

export function decodeBinaryMask(encodedMask, width, height) {
    if (typeof encodedMask !== 'string' || !width || !height) throw new Error('La máscara de la superficie no es válida.');
    const binary = atob(encodedMask);
    if (binary.length !== width * height) throw new Error('La máscara recibida no coincide con las dimensiones de la fotografía.');
    const mask = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) mask[index] = binary.charCodeAt(index) ? 255 : 0;
    return mask;
}

export function showroomApiBase() {
    return API_BASE;
}
