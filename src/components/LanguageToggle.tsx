import React from 'react';
import {Languages} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';

export const LanguageToggle: React.FC = () => {
  const {language, setLanguage} = useAirQuality();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/90 p-1 self-start"
    >
      <Languages className="h-3.5 w-3.5 text-blue-700 ml-2 mr-1" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
          language === 'en'
            ? 'bg-blue-700 text-yellow-300 shadow-xs'
            : 'text-blue-900 hover:bg-blue-100/70'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
          language === 'hi'
            ? 'bg-blue-700 text-yellow-300 shadow-xs'
            : 'text-blue-900 hover:bg-blue-100/70'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
};
