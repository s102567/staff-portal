import ReactDOM from 'react-dom/client';
// import '@assets/css/index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from "react-redux";
import { store, persistor } from "@store//";
import './i18n';
import { Suspense } from "react";
import BackdropLoader from "@components/common/Loader/BackdropLoader";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { msalConfig } from "./authConfig";
import { PersistGate } from 'redux-persist/integration/react'
import AxiosNavigation from '@services/AxiosNavigation';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';

const msalInstance = new PublicClientApplication(msalConfig);

const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
);

const nonce = window.__NONCE__;

const cache = createCache({
    key: 'css',
    nonce: nonce, // Same nonce as in your CSP
});

root.render(
    <CacheProvider value={cache}>
        <MsalProvider instance={msalInstance}>
            <Suspense fallback={<BackdropLoader invisible />}>
                <Provider store={store}>
                    <PersistGate persistor={persistor}>
                        <BrowserRouter basename='staff'>
                            <AxiosNavigation />
                            <Routes>
                                <Route path="/*" element={<App />} />
                            </Routes>
                        </BrowserRouter>
                    </PersistGate>
                </Provider>
            </Suspense>
        </MsalProvider>
    </CacheProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
