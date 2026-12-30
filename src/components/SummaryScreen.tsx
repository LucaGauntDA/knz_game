import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameMode, RoundResult } from '../types/game';
import { AppleEmoji } from '../utils/appleEmoji';

interface SummaryScreenProps {
  mode: GameMode;
  results: RoundResult[];
  onPlayAgain: () => void;
  onSwitchMode: () => void;
  onStartEndless?: () => void;
  onStartFlags?: () => void;
  onOpenGallery?: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  results,
  onPlayAgain,
  onStartEndless,
  onSwitchMode,
  onStartFlags,
  onOpenGallery,
}) => {
  const totalScore = results.reduce((acc, r) => acc + r.score, 0);
  const hasResults = results.length > 0;
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHint(true);
    }, 3000);

    const handleUserActivity = () => {
      setShowHint(false);
    };

    window.addEventListener('pointerdown', handleUserActivity);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', handleUserActivity);
    };
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center select-none text-center px-4">
      {/* Groß die Punktzahl (nur anzeigen wenn Ergebnisse vorliegen) */}
      {hasResults && (
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="text-8xl sm:text-9xl md:text-[11rem] font-bold font-mono tracking-tight text-white leading-none select-none drop-shadow-2xl mb-8 sm:mb-12"
        >
          {totalScore}
        </motion.div>
      )}

      {/* 2x2 Emoji Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.25 }}
        className="flex flex-col items-center gap-6 sm:gap-8"
      >
        {/* Obere Reihe: 🔄 und ♾️ */}
        <div className="flex items-center justify-center gap-10 sm:gap-14">
          {/* 🔄 Wiederholen / Erneut spielen */}
          <div className="relative">
            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 flex flex-col items-center pointer-events-none z-30 whitespace-nowrap"
                >
                  <div
                    className="text-red-400 font-bold text-sm sm:text-base tracking-wide select-none rotate-[-4deg] mb-1"
                    style={{
                      fontFamily: '"Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive, sans-serif',
                      textShadow: '0 0 4px rgba(255,60,60,0.9), 0 0 8px rgba(255,100,100,0.6)',
                    }}
                  >
                    click here
                  </div>
                  <motion.svg
                    animate={{ y: [0, 4, 0] }}
                    transition={{ repeat: 3, duration: 0.8, ease: 'easeInOut' }}
                    className="w-7 h-7 text-red-400 rotate-90"
                    viewBox="0 0 100 100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ filter: 'drop-shadow(0 0 4px rgba(255,80,80,0.9))' }}
                  >
                    <path d="M20 50 L 80 50 M 55 25 L 80 50 L 55 75" />
                  </motion.svg>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              onClick={onPlayAgain}
              whileTap={{ scale: 0.86 }}
              whileHover={{ scale: 1.15 }}
              className="bg-transparent border-0 outline-none focus:outline-none p-2 cursor-pointer transition-transform duration-150 flex items-center justify-center"
              title="Erneut spielen"
              aria-label="Erneut spielen"
            >
              <AppleEmoji
                emoji="🔄"
                hex="1f504"
                alt="Wiederholen"
                className="text-5xl sm:text-6xl md:text-7xl leading-none filter drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)]"
                imgClassName="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)] select-none pointer-events-none"
              />
            </motion.button>
          </div>

          {/* ♾️ Endlosmodus */}
          <motion.button
            type="button"
            onClick={onStartEndless || onSwitchMode}
            whileTap={{ scale: 0.86 }}
            whileHover={{ scale: 1.15 }}
            className="bg-transparent border-0 outline-none focus:outline-none p-2 cursor-pointer transition-transform duration-150 flex items-center justify-center"
            title="Endlosmodus spielen"
            aria-label="Endlosmodus"
          >
            <AppleEmoji
              emoji="♾️"
              hex="267e-fe0f"
              alt="Endlosmodus"
              className="text-5xl sm:text-6xl md:text-7xl leading-none filter drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)]"
              imgClassName="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)] select-none pointer-events-none"
            />
          </motion.button>
        </div>

        {/* Untere Reihe: 🖼️ (Galerie) und 🏳️ (Flaggen-Quiz) */}
        <div className="flex items-center justify-center gap-10 sm:gap-14">
          {/* 🖼️ Gemälde / Galerie */}
          <motion.button
            type="button"
            onClick={onOpenGallery}
            whileTap={{ scale: 0.86 }}
            whileHover={{ scale: 1.15 }}
            className="bg-transparent border-0 outline-none focus:outline-none p-2 cursor-pointer transition-transform duration-150 flex items-center justify-center"
            title="Galerie öffnen"
            aria-label="Galerie"
          >
            <AppleEmoji
              emoji="🖼️"
              hex="1f5bc-fe0f"
              alt="Galerie"
              className="text-5xl sm:text-6xl md:text-7xl leading-none filter drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)]"
              imgClassName="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)] select-none pointer-events-none"
            />
          </motion.button>

          {/* 🏳️ Leere weiße Flagge / Flaggen-Quiz */}
          <motion.button
            type="button"
            onClick={onStartFlags}
            whileTap={{ scale: 0.86 }}
            whileHover={{ scale: 1.15 }}
            className="bg-transparent border-0 outline-none focus:outline-none p-2 cursor-pointer transition-transform duration-150 flex items-center justify-center"
            title="Flaggen-Quiz spielen"
            aria-label="Flaggen-Quiz"
          >
            <AppleEmoji
              emoji="🏳️"
              hex="1f3f3"
              alt="Flaggen-Quiz"
              className="text-5xl sm:text-6xl md:text-7xl leading-none filter drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)]"
              imgClassName="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_4px_12px_rgba(255,255,255,0.25)] select-none pointer-events-none"
            />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
