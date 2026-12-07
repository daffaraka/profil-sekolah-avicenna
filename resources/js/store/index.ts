import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './uiSlice';
import unitContextReducer from './unitContextSlice';
import catalogFilterReducer from './catalogFilterSlice';
import postEditorReducer from './postEditorSlice';

export const store = configureStore({
    reducer: {
        ui: uiReducer,
        unitContext: unitContextReducer,
        catalogFilter: catalogFilterReducer,
        postEditor: postEditorReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
