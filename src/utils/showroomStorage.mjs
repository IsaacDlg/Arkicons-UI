const DATABASE = 'arkicons-showroom';
const STORE = 'projects';
const CURRENT_PROJECT = 'latest';

function openDatabase() {
    return new Promise((resolve, reject) => {
        if (!globalThis.indexedDB) { reject(new Error('El almacenamiento local no está disponible.')); return; }
        const request = indexedDB.open(DATABASE, 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('No se pudo abrir el almacenamiento local.'));
    });
}

export async function saveShowroomProject(project) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE, 'readwrite');
        transaction.objectStore(STORE).put(project, CURRENT_PROJECT);
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onerror = () => { database.close(); reject(transaction.error || new Error('No se pudo guardar el diseño.')); };
        transaction.onabort = () => { database.close(); reject(transaction.error || new Error('No se pudo guardar el diseño.')); };
    });
}

export async function loadShowroomProject() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE, 'readonly');
        const request = transaction.objectStore(STORE).get(CURRENT_PROJECT);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error('No se pudo leer el diseño guardado.'));
        transaction.oncomplete = () => database.close();
        transaction.onerror = () => { database.close(); reject(transaction.error || new Error('No se pudo leer el diseño guardado.')); };
    });
}
