import {createSlice} from "@reduxjs/toolkit";


// Domains are always identified by their catalog name (e.g., "0" for "domains/domain0").
const domainSlice = createSlice({
    name: "domains",
    initialState: {
        generated: [],          // Domains that were just generated; the domain list shows only them.
        editing: null,          // Domain open in the editor
        removeOnCancel: true,   // Whether leaving the editor removes the domain (i.e., a new manual domain)
        template: null,         // Domain used as a template by the domain generator
        viewing: null           // Domain open in the viewer
    },
    reducers: {
        setGeneratedDomains: (state, action) => {
            state.generated = action.payload;
        },
        startEditing: {
            reducer: (state, action) => {
                state.editing = action.payload.domain;
                state.removeOnCancel = action.payload.removeOnCancel;
            },
            prepare: (domain, removeOnCancel = false) => ({payload: {domain, removeOnCancel}})
        },
        setTemplate: (state, action) => {
            state.template = action.payload;
        },
        viewDomain: (state, action) => {
            state.viewing = action.payload;
        }
    }
});

export const {setGeneratedDomains, startEditing, setTemplate, viewDomain} = domainSlice.actions;

export default domainSlice.reducer;
