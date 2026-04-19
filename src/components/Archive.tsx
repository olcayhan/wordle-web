import React from 'react';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Check, XCircle } from 'lucide-react';
import { TURKISH_WORDS } from '../data/words';

interface ArchiveProps {
  onClose: () => void;
  onSelectDay: (dayNumber: number) => void;
  currentDay: number;
}

interface ArchiveDay {
  day: number;
  won: boolean;
  played: boolean;
}

export const Archive: React.FC<ArchiveProps> = ({ onClose, onSelectDay, currentDay }) => {
  const archiveData = useMemo(() => {
    const allDays: ArchiveDay[] = [];
    
    for (let i = 1; i < currentDay; i++) {
      const wordIndex = (i - 1) % TURKISH_WORDS.length;
      const word = TURKISH_WORDS[wordIndex];
      const savedWon = localStorage.getItem(`wordle-won-${word}`);
      const savedGuesses = localStorage.getItem(`wordle-guesses-${word}`);
      
      allDays.push({
        day: i,
        won: savedWon === 'true',
        played: !!savedGuesses,
      });
    }
    
    return allDays.reverse();
  }, [currentDay]);

  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content archive-modal"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="modal-close"
          onClick={onClose}
        >
          <X size={24} />
        </button>
        
        <h2 className="modal-title">
          <Calendar size={24} style={{ marginRight: '8px' }} />
          Geçmiş Kelimeler
        </h2>
        
        <p className="archive-hint">
          Bir güne tıklayarak tekrar oyna
        </p>
        
        <div className="archive-grid">
          {archiveData.map((day) => (
            <button 
              key={day.day}
              className={`archive-cell ${day.played ? (day.won ? 'archive-won' : 'archive-lost') : 'archive-new'}`}
              onClick={() => { onSelectDay(day.day); onClose(); }}
              title={day.played ? (day.won ? 'Kazandın' : 'Kaybettin') : 'Oyna'}
            >
              <span className="archive-cell-day">#{day.day}</span>
              {day.played && (
                day.won ? (
                  <Check size={14} />
                ) : (
                  <XCircle size={14} />
                )
              )}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};