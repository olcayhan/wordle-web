import React from 'react';
import { motion } from 'framer-motion';

export type LetterState = 'correct' | 'present' | 'absent' | 'tbd' | 'empty';

export type TileData = {
  letter: string;
  state: LetterState;
};

interface BoardProps {
  guesses: string[];
  currentGuess: string;
  solution: string;
  isInvalidWord: boolean;
}

export const Board: React.FC<BoardProps> = ({ guesses, currentGuess, solution, isInvalidWord }) => {
  const emptyRowCount = guesses.length < 6 ? 5 - guesses.length : 0;
  const empties = Array(emptyRowCount).fill('');
  
  return (
    <div className="board">
      {guesses.map((guess, i) => (
        <CompletedRow key={`completed-${i}`} guess={guess} solution={solution} />
      ))}
      
      {guesses.length < 6 && (
        <CurrentRow currentGuess={currentGuess} isInvalid={isInvalidWord} />
      )}
      
      {empties.map((_, i) => (
        <EmptyRow key={`empty-${i}`} />
      ))}
    </div>
  );
};

const CompletedRow = ({ guess, solution }: { guess: string, solution: string }) => {
  const splitGuess = guess.split('');
  const splitSolution = solution.split('');
  
  // Logic to color letters correctly (handle duplicates)
  const states: LetterState[] = Array(5).fill('absent');
  const solutionCharCount: Record<string, number> = {};
  
  // Count exact matches first
  splitSolution.forEach((char) => {
    solutionCharCount[char] = (solutionCharCount[char] || 0) + 1;
  });

  // Green pass
  splitGuess.forEach((char, i) => {
    if (char === splitSolution[i]) {
      states[i] = 'correct';
      solutionCharCount[char] -= 1;
    }
  });

  // Yellow pass
  splitGuess.forEach((char, i) => {
    if (states[i] !== 'correct' && solutionCharCount[char] > 0) {
      states[i] = 'present';
      solutionCharCount[char] -= 1;
    }
  });

  return (
    <div className="row">
      {splitGuess.map((letter, i) => (
        <motion.div
          key={i}
          className="tile"
          data-state={states[i]}
          initial={{ rotateX: -90 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          {letter}
        </motion.div>
      ))}
    </div>
  );
};

const CurrentRow = ({ currentGuess, isInvalid }: { currentGuess: string, isInvalid: boolean }) => {
  const splitGuess = currentGuess.split('');
  const emptyCells = Array(5 - splitGuess.length).fill('');

  return (
    <motion.div 
      className="row"
      animate={isInvalid ? { x: [-10, 10, -10, 10, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      {splitGuess.map((letter, i) => (
        <motion.div
          key={i}
          className="tile"
          data-state="tbd"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.1 }}
        >
          {letter}
        </motion.div>
      ))}
      {emptyCells.map((_, i) => (
        <div key={`empty-${i}`} className="tile" data-state="empty" />
      ))}
    </motion.div>
  );
};

const EmptyRow = () => {
  return (
    <div className="row">
      {Array(5).fill('').map((_, i) => (
        <div key={i} className="tile" data-state="empty" />
      ))}
    </div>
  );
};
