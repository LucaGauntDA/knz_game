import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CountryInfo, COUNTRIES, COUNTRY_BY_OVAL } from '../data/countries';
import { FlagIcon } from './FlagIcon';
import { PlateManifestEntry } from '../data/platesManifest';
import { COUNTRY_SUBDIVISIONS, Subdivision } from '../data/subdivisions';

interface GalleryViewProps {
  plates: PlateManifestEntry[];
  onSelectCountry: (code: string) => void;
}

// Map approximate bounding box regions on the world map (percentages 0..100 for x, y)
// Format: oval: { xMin, xMax, yMin, yMax }
const COUNTRY_MAP_REGIONS: Record<string, { xMin: number; xMax: number; yMin: number; yMax: number }> = {
  D: { xMin: 50, xMax: 54, yMin: 18, yMax: 26 },
  A: { xMin: 52, xMax: 55, yMin: 23, yMax: 28 },
  CH: { xMin: 50, xMax: 52, yMin: 24, yMax: 28 },
  I: { xMin: 51, xMax: 55, yMin: 25, yMax: 35 },
  F: { xMin: 47, xMax: 51, yMin: 22, yMax: 30 },
  NL: { xMin: 48, xMax: 50, yMin: 18, yMax: 21 },
  B: { xMin: 48, xMax: 50, yMin: 21, yMax: 23 },
  DK: { xMin: 50, xMax: 53, yMin: 15, yMax: 19 },
  S: { xMin: 52, xMax: 57, yMin: 8, yMax: 18 },
  PL: { xMin: 54, xMax: 58, yMin: 17, yMax: 23 },
  CZ: { xMin: 54, xMax: 57, yMin: 21, yMax: 25 },
  SK: { xMin: 56, xMax: 59, yMin: 22, yMax: 25 },
  SLO: { xMin: 54, xMax: 56, yMin: 25, yMax: 27 },
  HR: { xMin: 55, xMax: 58, yMin: 25, yMax: 30 },
  SRB: { xMin: 57, xMax: 60, yMin: 25, yMax: 30 },
  H: { xMin: 57, xMax: 60, yMin: 22, yMax: 26 },
  RO: { xMin: 59, xMax: 64, yMin: 22, yMax: 28 },
  GR: { xMin: 58, xMax: 62, yMin: 29, yMax: 35 },
  TR: { xMin: 62, xMax: 70, yMin: 27, yMax: 34 },
  E: { xMin: 44, xMax: 50, yMin: 28, yMax: 36 },
  FIN: { xMin: 56, xMax: 62, yMin: 7, yMax: 16 },
  J: { xMin: 84, xMax: 89, yMin: 24, yMax: 34 },
  RKS: { xMin: 57, xMax: 59, yMin: 27, yMax: 30 },
  USA: { xMin: 12, xMax: 26, yMin: 20, yMax: 38 },
  CDN: { xMin: 12, xMax: 31, yMin: 8, yMax: 24 },
  MEX: { xMin: 15, xMax: 24, yMin: 35, yMax: 46 },
  AUS: { xMin: 78, xMax: 88, yMin: 60, yMax: 82 },
  BR: { xMin: 30, xMax: 39, yMin: 55, yMax: 78 },
  RUS: { xMin: 56, xMax: 88, yMin: 8, yMax: 28 },
  CHN: { xMin: 71, xMax: 84, yMin: 24, yMax: 42 },
  IND: { xMin: 69, xMax: 76, yMin: 35, yMax: 48 },
  GB: { xMin: 45, xMax: 48, yMin: 18, yMax: 24 },
  UK: { xMin: 45, xMax: 48, yMin: 18, yMax: 24 },
};

export const GalleryView: React.FC<GalleryViewProps> = ({ plates, onSelectCountry }) => {
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Determine all countries that have plates in the game
  const availableOvals = new Set(plates.map((p) => p.oval.toUpperCase()));

  const allCountries: CountryInfo[] = Array.from(availableOvals)
    .map((oval) => COUNTRY_BY_OVAL[oval] || { oval, code: oval.slice(0, 2), nameDe: oval, nameEn: oval })
    .sort((a, b) => a.nameDe.localeCompare(b.nameDe, 'de'));

  // Custom flags (territories with custom flag url, like Alderney GBA)
  const customFlagCountries = allCountries.filter(
    (c) => c.customFlagUrl || c.oval.toUpperCase() === 'GBA'
  );

  // Handle keyboard typing for instant search without search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when modals are open
      if (showInfoModal) return;
      if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) {
        if (e.key === 'Backspace') {
          setSearchQuery((prev) => {
            const next = prev.slice(0, -1);
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
            if (next.length > 0) {
              searchTimeoutRef.current = setTimeout(() => setSearchQuery(''), 2500);
            }
            return next;
          });
        }
        return;
      }

      const char = e.key.toLowerCase();
      setSearchQuery((prev) => {
        const next = prev + char;
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => {
          setSearchQuery('');
        }, 2500);

        // Find best matching country
        const match = allCountries.find(
          (c) =>
            c.nameDe.toLowerCase().startsWith(next) ||
            c.nameEn?.toLowerCase().startsWith(next) ||
            c.oval.toLowerCase().startsWith(next)
        );

        if (match && itemRefs.current[match.oval]) {
          itemRefs.current[match.oval]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }

        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [allCountries, showInfoModal]);

  const matchesSearch = (name: string, oval: string) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return name.toLowerCase().includes(q) || oval.toLowerCase().includes(q);
  };

  return (
    <div className="w-full h-dvh bg-[#0a0c10] text-slate-100 flex flex-col overflow-hidden antialiased font-sans select-none relative">
      {/* Search HUD feedback overlay */}
      {searchQuery && (
        <div className="absolute top-4 right-6 z-40 bg-sky-500/20 border border-sky-400/40 backdrop-blur-md px-4 py-2 rounded-2xl text-sky-200 font-mono text-sm shadow-xl flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-slate-400">Search:</span>
          <span className="font-bold">{searchQuery}</span>
        </div>
      )}

      {/* Scrollable container */}
      <div ref={containerRef} className="flex-1 w-full overflow-y-auto">
        {/* Main Plates Gallery */}
        <div className="px-4 sm:px-8 py-6 sm:py-10 max-w-4xl mx-auto">
          <div className="grid grid-cols-4 gap-y-6 sm:gap-y-8 md:gap-y-10 gap-x-4 sm:gap-x-6 md:gap-x-8 items-center justify-items-center">
            {allCountries.map((country) => {
              const isMatch = matchesSearch(country.nameDe, country.oval) || matchesSearch(country.nameEn || '', country.oval);
              const isDimmed = searchQuery && !isMatch;

              return (
                <motion.button
                  ref={(el) => {
                    itemRefs.current[country.oval] = el;
                  }}
                  key={country.oval}
                  type="button"
                  onClick={() => onSelectCountry(country.oval)}
                  whileTap={{ scale: 0.88 }}
                  whileHover={{ scale: 1.15 }}
                  className={`relative aspect-[3/2] w-full flex items-center justify-center p-0 m-0 bg-transparent border-0 outline-none focus:outline-none transition-all duration-200 cursor-pointer ${
                    isDimmed ? 'opacity-20 grayscale' : 'opacity-100 hover:drop-shadow-[0_8px_20px_rgba(255,255,255,0.25)]'
                  }`}
                  title={`${country.nameDe} (${country.oval})`}
                  aria-label={`${country.nameDe} (${country.oval})`}
                >
                  <div className="w-full h-full flex items-center justify-center pointer-events-none">
                    <FlagIcon oval={country.oval} className="w-full h-full" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Custom Flags Section */}
        <div className="w-full bg-[#0a0c10] px-4 sm:px-8 pb-16">
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.2em] text-sky-400 mb-12 drop-shadow-md">
              flags
            </h2>

            {/* Subdivisions Galleries per Country */}
            {Object.entries(COUNTRY_SUBDIVISIONS).map(([oval, config]) => {
              const countryInfo = COUNTRY_BY_OVAL[oval] || { nameDe: oval };
              return (
                <div key={`gallery-sub-${oval}`} className="w-full mb-12">
                  <h3 className="text-base font-bold text-sky-300 uppercase tracking-wider mb-6 pb-2">
                    {countryInfo.nameDe} (Subdivisions)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-6 items-center justify-items-center">
                    {config.allPool.map((sub: Subdivision) => {
                      const isMatch = matchesSearch(sub.nameDe, sub.code);
                      const isDimmed = searchQuery && !isMatch;
                      return (
                        <div
                          key={`flag-item-${oval}-${sub.code}`}
                          className={`flex flex-col items-center justify-center gap-2 p-2 w-full max-w-[130px] transition-opacity duration-200 ${
                            isDimmed ? 'opacity-20 grayscale' : 'opacity-100'
                          }`}
                        >
                          <div className="w-full aspect-[3/2] flex items-center justify-center overflow-hidden bg-transparent">
                            <img
                              src={sub.flagUrl || '/flags/no_flag_yet.jpeg'}
                              alt={`Flagge ${sub.nameDe}`}
                              decoding="async"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/flags/no_flag_yet.jpeg';
                              }}
                              className="w-full h-full object-contain p-0.5 drop-shadow"
                              draggable={false}
                            />
                          </div>
                          <span className="text-[11px] sm:text-xs font-semibold text-slate-300 text-center truncate w-full">
                            {sub.nameDe}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Other Custom Flags (e.g. Alderney / GBA) */}
            {customFlagCountries.length > 0 && (
              <div className="w-full mb-12">
                <h3 className="text-base font-bold text-sky-300 uppercase tracking-wider mb-6 pb-2">
                  Custom Flags
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-6 items-center justify-items-center">
                  {customFlagCountries.map((country) => {
                    const isMatch = matchesSearch(country.nameDe, country.oval) || matchesSearch(country.nameEn || '', country.oval);
                    const isDimmed = searchQuery && !isMatch;
                    return (
                      <div
                        key={`custom-flag-${country.oval}`}
                        className={`flex flex-col items-center justify-center gap-2 p-2 w-full max-w-[130px] transition-opacity duration-200 ${
                          isDimmed ? 'opacity-20 grayscale' : 'opacity-100'
                        }`}
                      >
                        <div className="w-full aspect-[3/2] flex items-center justify-center overflow-hidden bg-transparent">
                          <FlagIcon oval={country.oval} className="w-full h-full p-0.5" />
                        </div>
                        <span className="text-[11px] sm:text-xs font-semibold text-slate-300 text-center truncate w-full">
                          {country.nameDe}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Uploaded World Map Image Section (Non-interactive) */}
            <div className="w-full mb-12 flex flex-col items-center">
              <div className="w-full max-w-2xl flex items-center justify-center bg-transparent">
                <img
                  src="/assets/aistudio/IMG_8556_cb42e792.jpeg"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/img_7808.jpeg';
                  }}
                  alt="World Map"
                  className="w-full h-auto object-contain select-none drop-shadow-md rounded-lg pointer-events-none"
                  draggable={false}
                />
              </div>
            </div>

            {/* Info Symbol & Section at the bottom */}
            <div className="w-full flex justify-end mt-8">
              <button
                type="button"
                onClick={() => setShowInfoModal(true)}
                className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-semibold transition-all cursor-pointer shadow-md"
                title="How I generate my custom flags"
              >
                <span className="w-5 h-5 rounded-full bg-sky-500/30 flex items-center justify-center font-bold text-xs text-sky-100">
                  i
                </span>
                <span>How I generate my custom flags</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md bg-[#161b22] border border-white/15 rounded-2xl p-6 text-slate-100 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-sky-400 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-sky-500/20 flex items-center justify-center text-xs font-bold">
                    i
                  </span>
                  How I generate my custom flags
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInfoModal(false)}
                  className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                For transparency: At the beginning I just gave ChatGPT (with Images 2.5) the flags and this worked surprisingly well. You can recognize the first few flags from ChatGPT as they’re bigger then the rest. For these I built a mini app with Wabi, hence I didn’t want to pay or wait for the limit to reset. The Wabi app works with putting the plain image from Google into a placeholder manually. You can recognize these manually created flags by its smaller size. 
              </p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowInfoModal(false)}
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition-all cursor-pointer shadow"
                >
                  Got it!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
