import React, { useEffect } from 'react';
import type { LetterState } from './Board';
import { Delete } from 'lucide-react';

interface KeyboardProps {
  onChar: (value: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  keyStatuses: { [key: string]: LetterState };
}

export const Keyboard: React.FC<KeyboardProps> = ({ onChar, onDelete, onEnter, keyStatuses }) => {
  const onClick = (value: string) => {
    if (value === 'ENTER') {
      onEnter();
    } else if (value === 'DELETE') {
      onDelete();
    } else {
      onChar(value);
    }
  };

  useEffect(() => {
    const listener = (item: KeyboardEvent) => {
      // Map Turkish characters from physical keyboard explicitly if needed
      if (item.code === 'Enter') {
        onEnter();
      } else if (item.code === 'Backspace') {
        onDelete();
      } else {
        const key = item.key.toLocaleUpperCase('tr-TR');
        if (key.length === 1 && /[A-ZÇĞİÖŞÜ]/.test(key)) { // Regex covering standard A-Z + TR specs
          onChar(key);
        }
      }
    };
    window.addEventListener('keyup', listener);
    return () => {
      window.removeEventListener('keyup', listener);
    };
  }, [onEnter, onDelete, onChar]);

  const rows = [
    ['E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'Ğ', 'Ü'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ş', 'İ'],
    ['ENTER', 'Z', 'C', 'V', 'B', 'N', 'M', 'Ö', 'Ç', 'DELETE']
  ];

  return (
    <div className="keyboard">
      {rows.map((row, i) => (
        <div key={i} className="keyboard-row">
          {i === 0 && <div className="half"></div>}
          {row.map((key) => {
            const isUtility = key === 'ENTER' || key === 'DELETE';
            const status = keyStatuses[key] || 'empty';
            return (
              <button
                key={key}
                className={`key ${isUtility ? 'utility' : ''}`}
                data-state={isUtility ? 'empty' : status}
                onClick={() => onClick(key)}
              >
                {key === 'DELETE' ? <Delete size={24} /> : key === 'ENTER' ? 'GİR' : key}
              </button>
            );
          })}
          {i === 0 && <div className="half"></div>}
        </div>
      ))}
    </div>
  );
};
