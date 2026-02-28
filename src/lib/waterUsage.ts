'use client';

export interface WaterState {
    waterUsed: number;
    maxLimit: number;
    isStopped: boolean;
    lastResetDate: string;
}

const STORAGE_KEY = 'titli-water-usage';

export function getTodayDateStr(): string {
    return new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in user's local timezone
}

export function getWaterState(): WaterState {
    const defaultState: WaterState = {
        waterUsed: 0,
        maxLimit: 550,
        isStopped: false,
        lastResetDate: getTodayDateStr(),
    };

    if (typeof window === 'undefined') return defaultState;

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const state: WaterState = JSON.parse(stored);
            if (state.lastResetDate !== getTodayDateStr()) {
                saveWaterState(defaultState);
                return defaultState;
            }
            return state;
        }
    } catch {
        // ignore
    }

    saveWaterState(defaultState);
    return defaultState;
}

export function saveWaterState(state: WaterState): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getRandomWaterUsage(): number {
    return Math.round((2 + Math.random()) * 10) / 10;
}
