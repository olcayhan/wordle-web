import { useState, useCallback, useEffect } from 'react';
import { TURKISH_WORDS } from '../data/words';
import type { LetterState } from '../components/Board';

export const useGame = (solution: string) => {
  const [guesses, setGuesses] = useState<string[]>(() => {
    const saved = localStorage.getItem(`wordle-guesses-${solution}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [currentGuess, setCurrentGuess] = useState('');
  const [isGameWon, setIsGameWon] = useState(() => {
    return localStorage.getItem(`wordle-won-${solution}`) === 'true';
  });
  const [isGameLost, setIsGameLost] = useState(() => {
    return localStorage.getItem(`wordle-lost-${solution}`) === 'true';
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(`wordle-guesses-${solution}`, JSON.stringify(guesses));
  }, [guesses, solution]);

  useEffect(() => {
    if (isGameWon) localStorage.setItem(`wordle-won-${solution}`, 'true');
  }, [isGameWon, solution]);

  useEffect(() => {
    if (isGameLost) localStorage.setItem(`wordle-lost-${solution}`, 'true');
  }, [isGameLost, solution]);

  const onChar = useCallback(
    (value: string) => {
      if (currentGuess.length < 5 && guesses.length < 6 && !isGameWon) {
        setCurrentGuess(`${currentGuess}${value}`);
      }
    },
    [currentGuess, isGameWon, guesses.length]
  );

  const onDelete = useCallback(() => {
    setCurrentGuess(currentGuess.slice(0, -1));
  }, [currentGuess]);

  const onEnter = useCallback(() => {
    if (isGameWon || isGameLost) return;
    
    if (currentGuess.length !== 5) {
      // Could show toast "Not enough letters"
      return;
    }

    if (guesses.includes(currentGuess)) {
      setToastMessage('Bu kelimeyi zaten denedin');
      setTimeout(() => setToastMessage(null), 1200);
      
      // Auto-clear the row after wobble completes (600ms) to save user from 5 backspaces.
      // Only clear if they haven't already started backspacing manually!
      const failedGuess = currentGuess;
      setTimeout(() => {
        setCurrentGuess(prev => prev === failedGuess ? '' : prev);
      }, 600);
      
      return;
    }

    if (!TURKISH_WORDS.includes(currentGuess)) {
      setToastMessage('Kelime listesinde yok');
      setTimeout(() => setToastMessage(null), 1200);
      return;
    }

    const newGuesses = [...guesses, currentGuess];
    
    setGuesses(newGuesses);
    setCurrentGuess('');

    // De-sync slightly to allow Framer Motion animations to finish before showing end modal
    if (currentGuess === solution) {
      setTimeout(() => setToastMessage('Harika!'), 1500);
      setTimeout(() => {
        setToastMessage(null);
        setIsGameWon(true);
      }, 3500); 
    } else if (newGuesses.length === 6) {
      setTimeout(() => setToastMessage(solution), 1500);
      setTimeout(() => {
        setToastMessage(null);
        setIsGameLost(true);
      }, 3500);
    }
    
  }, [currentGuess, guesses, isGameWon, isGameLost, solution]);

  const getKeyStatuses = () => {
    const statuses: { [key: string]: LetterState } = {};
    
    guesses.forEach((guess) => {
      const splitGuess = guess.split('');
      const splitSolution = solution.split('');
      
      splitGuess.forEach((letter, i) => {
        if (!statuses[letter]) statuses[letter] = 'absent';
        
        if (letter === splitSolution[i]) {
          statuses[letter] = 'correct';
          return;
        }
        
        if (statuses[letter] !== 'correct' && splitSolution.includes(letter)) {
          statuses[letter] = 'present';
        }
      });
    });
    
    return statuses;
  };

  return {
    guesses,
    currentGuess,
    isGameWon,
    isGameLost,
    isInvalidWord: !!toastMessage,
    toastMessage,
    onChar,
    onDelete,
    onEnter,
    keyStatuses: getKeyStatuses(),
  };
};
