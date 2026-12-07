import {configureStore} from "@reduxjs/toolkit";
import configReducer from "./configSlice";
import domainReducer from "./domainSlice";


const store = configureStore({
    reducer: {
        config: configReducer,
        domains: domainReducer
    }
});

export default store;
