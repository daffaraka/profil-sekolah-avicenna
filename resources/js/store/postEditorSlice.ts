import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type EditorTabKey = 'content' | 'media' | 'seo';

interface PostEditorState {
    activeTab: EditorTabKey;
    hasUnsavedChanges: boolean;
}

const initialState: PostEditorState = {
    activeTab: 'content',
    hasUnsavedChanges: false,
};

const postEditorSlice = createSlice({
    name: 'postEditor',
    initialState,
    reducers: {
        setActiveEditorTab(state, action: PayloadAction<EditorTabKey>) {
            state.activeTab = action.payload;
        },
        setHasUnsavedChanges(state, action: PayloadAction<boolean>) {
            state.hasUnsavedChanges = action.payload;
        },
    },
});

export const { setActiveEditorTab, setHasUnsavedChanges } = postEditorSlice.actions;
export default postEditorSlice.reducer;
