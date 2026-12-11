import React, {useEffect, useRef, useState} from 'react';
import {Bookmark, BookmarkCheck, Loader2, LocateFixed, MapPin, Search, X} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import {searchCities} from '../services/openMeteo';
import type {CityLocation} from '../types/airQuality';

interface CitySearchBarProps {
  selectedLocation: CityLocation;
  pinnedCities: CityLocation[];
  isPinned: boolean;
  onTogglePin: () => void;
  onSelectLocation: (location: CityLocation) => void;
  onUseCurrentLocation: () => void;
  isLocating: boolean;
  locationError: string | null;
}

export const CitySearchBar: React.FC<CitySearchBarProps> = ({
  selectedLocation,
  pinnedCities,
  isPinned,
  onTogglePin,
  onSelectLocation,
  onUseCurrentLocation,
  isLocating,
  locationError,
}) => {
  const {t} = useAirQuality();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searchError, setSearchError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const cities = await searchCities(trimmed, controller.signal);
        setResults(cities);
        setIsOpen(true);
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchError('Could not fetch city results.');
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handlePickCity = (city: CityLocation) => {
    onSelectLocation(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      handlePickCity(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <section aria-label="City and location selector" className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <div ref={containerRef} className="relative flex-1">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-blue-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length >= 2) {
                  setIsOpen(true);
                }
              }}
              onFocus={() => {
                if (results.length > 0) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder={t.search.placeholder}
              aria-label="Search city for air quality"
              aria-expanded={isOpen}
              role="combobox"
              aria-autocomplete="list"
              className="w-full min-h-[42px] rounded-xl border border-blue-200 bg-white pl-10 pr-10 text-sm text-blue-950 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition"
            />
            {isSearching ? (
              <Loader2
                className="absolute right-3.5 h-4 w-4 animate-spin text-blue-600"
                aria-hidden="true"
              />
            ) : query.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setIsOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 hover:text-blue-900"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {isOpen && query.trim().length >= 2 && (
            <div
              role="listbox"
              className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-blue-200 bg-white shadow-lg"
            >
              {searchError ? (
                <div className="px-4 py-3 text-sm text-rose-600">{searchError}</div>
              ) : results.length === 0 && !isSearching ? (
                <div className="px-4 py-3 text-sm text-slate-500">
                  {t.search.noResults} &ldquo;{query.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-blue-100 max-h-64 overflow-y-auto">
                  {results.map((city, idx) => (
                    <li key={city.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={idx === activeIndex}
                        onClick={() => handlePickCity(city)}
                        className={`flex w-full min-h-[42px] items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                          idx === activeIndex ? 'bg-blue-50' : 'hover:bg-blue-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-blue-950 truncate">
                              {city.name}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {[city.region, city.country].filter(Boolean).join(', ')}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-blue-700/70 tabular-nums shrink-0">
                          {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating}
            className="inline-flex flex-1 sm:flex-none min-h-[42px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-blue-900 hover:bg-blue-50 hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-60 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
            ) : (
              <LocateFixed className="h-4 w-4 text-blue-700" aria-hidden="true" />
            )}
            <span>{isLocating ? t.search.locating : t.search.useGps}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePin}
            aria-label={isPinned ? 'Remove from saved cities' : 'Pin city to favorites'}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
              isPinned
                ? 'border-yellow-400 bg-yellow-400 text-blue-950 hover:bg-yellow-300'
                : 'border-blue-200 bg-white text-blue-900 hover:bg-blue-50'
            }`}
          >
            {isPinned ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4 text-blue-700" aria-hidden="true" />
            )}
            <span>{isPinned ? t.search.saved : t.search.saveCity}</span>
          </button>
        </div>
      </div>

      {locationError && (
        <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
          {locationError}
        </p>
      )}

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="text-xs text-blue-900/70 font-medium mr-1 whitespace-nowrap shrink-0">
          {t.search.pinnedLabel}
        </span>
        {pinnedCities.map((city) => {
          const isActive =
            !selectedLocation.isCurrentLocation &&
            Math.abs(selectedLocation.latitude - city.latitude) < 0.05 &&
            Math.abs(selectedLocation.longitude - city.longitude) < 0.05;
          return (
            <button
              key={`${city.name}-${city.latitude.toFixed(2)}`}
              type="button"
              onClick={() => onSelectLocation(city)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-blue-700 text-yellow-300 font-semibold shadow-xs'
                  : 'bg-white border border-blue-200 text-blue-900 hover:bg-blue-50'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </section>
  );
};
