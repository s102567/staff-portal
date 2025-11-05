import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import th from './locales/th/translation.json';
import en from './locales/en/translation.json';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            th: { translation: th }
        },
        lng: 'th',
        fallbackLng: ["th", "en"],
        interpolation: {
            escapeValue: false // React already escapes
        }
    });

export default i18n;