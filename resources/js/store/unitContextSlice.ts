import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UnitContextState {
    activeUnitId: number | null;
    activeUnitCode: string | null;
    switching: boolean;
}

const initialState: UnitContextState = {
    activeUnitId: null,
    activeUnitCode: null,
    switching: false,
};

const unitContextSlice = createSlice({
    name: 'unitContext',
    initialState,
    reducers: {
        syncUnitContext(state, action: PayloadAction<{ id: number | null; code: string | null }>) {
            state.activeUnitId = action.payload.id;
            state.activeUnitCode = action.payload.code;
            state.switching = false;
        },
        setUnitSwitching(state, action: PayloadAction<boolean>) {
            state.switching = action.payload;
        },
    },
});

export const { syncUnitContext, setUnitSwitching } = unitContextSlice.actions;
export default unitContextSlice.reducer;
