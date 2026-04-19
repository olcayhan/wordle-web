import { useState, useCallback, useEffect } from 'react';
import { TURKISH_WORDS } from '../data/words';
import type { LetterState } from '../components/Board';

interface UseGameProps {
  solution: string;
  hardMode?: boolean;
  gameKey?: string;
}

export const useGame = ({ solution, hardMode = false, gameKey = '' }: UseGameProps) => {
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [isGameWon, setIsGameWon] = useState(false);
  const [isGameLost, setIsGameLost] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // gameKey değiştiğinde tüm state'leri sıfırla
  useEffect(() => {
    setGuesses([]);
    setCurrentGuess('');
    setIsGameWon(false);
    setIsGameLost(false);
    setToastMessage(null);
  }, [gameKey]);

  // localStorage'a kaydetme - sadece normal modda
  useEffect(() => {
    if (!gameKey) return;
    localStorage.setItem(`wordle-guesses-${solution}`, JSON.stringify(guesses));
  }, [guesses, solution, gameKey]);

  useEffect(() => {
    if (!gameKey || !isGameWon) return;
    localStorage.setItem(`wordle-won-${solution}`, 'true');
  }, [isGameWon, solution, gameKey]);

  useEffect(() => {
    if (!gameKey || !isGameLost) return;
    localStorage.setItem(`wordle-lost-${solution}`, 'true');
  }, [isGameLost, solution, gameKey]);

  const getRevealedLetters = useCallback(() => {
    const revealed: { [position: number]: string } = {};
    guesses.forEach((guess) => {
      guess.split('').forEach((letter, position) => {
        if (solution[position] === letter) {
          revealed[position] = letter;
        }
      });
    });
    return revealed;
  }, [guesses, solution]);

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
      return;
    }

    if (guesses.includes(currentGuess)) {
      setToastMessage('Bu kelimeyi zaten denedin');
      setTimeout(() => setToastMessage(null), 1200);
      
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

    if (hardMode) {
      const revealed = getRevealedLetters();
      for (const position in revealed) {
        if (currentGuess[parseInt(position)] !== revealed[position]) {
          setToastMessage(`${revealed[position]} harfini doğru yerde kullanmalısın`);
          setTimeout(() => setToastMessage(null), 1500);
          return;
        }
      }
    }

    const newGuesses = [...guesses, currentGuess];
    
    setGuesses(newGuesses);
    setCurrentGuess('');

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
    
  }, [currentGuess, guesses, isGameWon, isGameLost, solution, hardMode, getRevealedLetters]);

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