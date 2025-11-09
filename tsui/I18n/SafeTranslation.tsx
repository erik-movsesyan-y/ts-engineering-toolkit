import {useTranslation as useI18nTranslation, getI18n} from 'react-i18next';

import {i18nEnabled} from '@/i18n';




export function useSafeTranslation(namespace?: string) {
    if (i18nEnabled) {
        return useI18nTranslation(namespace);
    }

    const t = (key: string, _?: any) => key;

    return {t, i18n: null};
}

export function i18nt(text: string | undefined) {
    if (!i18nEnabled) return text;
    
    if (!text) return text;
    let i18t = getI18n();
    if (!i18t || !i18t.t) return text;
    return i18t.t(text);
}
