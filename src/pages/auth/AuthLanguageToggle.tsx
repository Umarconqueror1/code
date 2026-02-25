import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function AuthLanguageToggle() {
    const { t, i18n } = useTranslation();
    const isEnglish = i18n.language === 'en';
    const currentLabel = isEnglish ? t('auth_lang_en') : t('auth_lang_nl');
    const nextLabel = isEnglish ? t('auth_lang_nl') : t('auth_lang_en');

    const toggleLanguage = () => {
        const newLang = isEnglish ? 'nl' : 'en';
        i18n.changeLanguage(newLang);
    };

    return (
        <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center space-x-1.5 text-[#0B2B26] hover:text-[#163832] transition-colors focus:outline-none"
            aria-label={`Switch language to ${nextLabel}`}
            title={`Switch language to ${nextLabel}`}
        >
            <Globe className="h-4 w-4" />
            <span className="font-medium text-sm">{currentLabel}</span>
        </button>
    );
}
