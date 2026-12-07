import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface CatalogFilterState {
    category: string;
    levelCode: string;
    search: string;
}

const initialState: CatalogFilterState = {
    category: 'all',
    levelCode: 'all',
    search: '',
};

const catalogFilterSlice = createSlice({
    name: 'catalogFilter',
    initialState,
    reducers: {
        setCatalogCategory(state, action: PayloadAction<string>) {
            state.category = action.payload;
        },
        setCatalogLevelCode(state, action: PayloadAction<string>) {
            state.levelCode = action.payload;
        },
        setCatalogSearch(state, action: PayloadAction<string>) {
            state.search = action.payload;
        },
        resetCatalogFilters(state) {
            state.category = 'all';
            state.levelCode = 'all';
            state.search = '';
        },
    },
});

export const {
    setCatalogCategory,
    setCatalogLevelCode,
    setCatalogSearch,
    resetCatalogFilters,
} = catalogFilterSlice.actions;

export default catalogFilterSlice.reducer;
