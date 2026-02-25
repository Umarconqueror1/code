import { useState, useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'unidesk_mock_data';

/** Read the mock-data toggle from localStorage. Defaults to ON. */
function getSnapshot(): boolean {
    try {
        const val = localStorage.getItem(STORAGE_KEY);
        return val === null ? true : val === 'true';
    } catch {
        return true;
    }
}

/** Subscribe to storage events so all tabs stay in sync. */
function subscribe(callback: () => void): () => void {
    const handler = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY) callback();
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
}

/**
 * Hook: provides mock-data toggle state + setter.
 * Persisted in localStorage under `unidesk_mock_data`.
 * When OFF, pages should show empty states.
 */
export function useMockData() {
    // useSyncExternalStore keeps React in sync with localStorage
    const isMockEnabled = useSyncExternalStore(subscribe, getSnapshot, () => true);

    const toggleMock = useCallback(() => {
        const next = !getSnapshot();
        localStorage.setItem(STORAGE_KEY, String(next));
        // Trigger re-render across all components using this hook
        window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: String(next) }));
    }, []);

    const setMock = useCallback((value: boolean) => {
        localStorage.setItem(STORAGE_KEY, String(value));
        window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: String(value) }));
    }, []);

    return { isMockEnabled, toggleMock, setMock };
}
