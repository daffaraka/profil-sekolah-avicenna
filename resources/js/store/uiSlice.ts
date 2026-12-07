import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ToastNotification, ToastVariant } from '@/types/dashboard';

interface UiState {
    sidebarCollapsed: boolean;
    mobileDrawerOpen: boolean;
    darkMode: boolean;
    toasts: ToastNotification[];
}

const getInitialDarkMode = (): boolean => {
    if (typeof window === 'undefined') {
        return false;
    }
    return window.localStorage.getItem('avicenna_dark_mode') === '1';
};

const initialState: UiState = {
    sidebarCollapsed: false,
    mobileDrawerOpen: false,
    darkMode: getInitialDarkMode(),
    toasts: [],
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleSidebarCollapsed(state) {
            state.sidebarCollapsed = !state.sidebarCollapsed;
        },
        setSidebarCollapsed(state, action: PayloadAction<boolean>) {
            state.sidebarCollapsed = action.payload;
        },
        setMobileDrawerOpen(state, action: PayloadAction<boolean>) {
            state.mobileDrawerOpen = action.payload;
        },
        toggleDarkMode(state) {
            state.darkMode = !state.darkMode;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('avicenna_dark_mode', state.darkMode ? '1' : '0');
            }
        },
        setDarkMode(state, action: PayloadAction<boolean>) {
            state.darkMode = action.payload;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('avicenna_dark_mode', action.payload ? '1' : '0');
            }
        },
        pushToast(state, action: PayloadAction<{ variant: ToastVariant; message: string }>) {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            state.toasts.push({
                id,
                variant: action.payload.variant,
                message: action.payload.message,
            });
        },
        dismissToast(state, action: PayloadAction<string>) {
            state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
        },
    },
});

export const {
    toggleSidebarCollapsed,
    setSidebarCollapsed,
    setMobileDrawerOpen,
    toggleDarkMode,
    setDarkMode,
    pushToast,
    dismissToast,
} = uiSlice.actions;

export default uiSlice.reducer;
