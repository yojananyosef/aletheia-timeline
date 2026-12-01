'use client';

import { useEffect } from 'react';

/**
 * Registra el service worker propio de Aletheia Timeline.
 * Solo en producción: en desarrollo un worker cacheado entorpece el HMR.
 */
export function ServiceWorkerRegister() {
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production') return;
        if (!('serviceWorker' in navigator)) return;

        const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
        const register = () => {
            navigator.serviceWorker
                .register(`${base}/sw.js`)
                .catch((error) => console.error('service worker:', error));
        };

        if (document.readyState === 'complete') register();
        else window.addEventListener('load', register, { once: true });
    }, []);

    return null;
}
