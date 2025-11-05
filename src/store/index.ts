import createSagaMiddleware from "redux-saga";
import { applyMiddleware, createStore } from "redux";
import RootReducer from "./reducers";
import rootSaga from "@saga/index";
import { persistStore, persistReducer } from "redux-persist";
import cookieStorage from './cookieStorage';
// import storage from "redux-persist/lib/storage"

const persistConfig = {
    key: "root",
    storage: cookieStorage,
    whitelist: [
        "AuthReducer",
        "ApprovalReducer",
        "ConfigInquiryReducer",
        "ProductInquiryReducer",
        "MerchantInquiryReducer",
        "PageInquiryReducer",
    ],
}

const sagaMiddleware = createSagaMiddleware();
const store = createStore(persistReducer(persistConfig, RootReducer), applyMiddleware(sagaMiddleware));
const persistor = persistStore(store);
sagaMiddleware.run(rootSaga);

export { store, persistor };