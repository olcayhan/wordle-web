import { useEffect, useState } from 'react';
import { Board } from './components/Board';
import { Keyboard } from './components/Keyboard';
import { useGame } from './hooks/useGame';
import { useDailyWord } from './hooks/useDaily';
import { Share2, Play, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

function App() {
  const { wordOfDay, dayNumber } = useDailyWord();
  const [isPlaying, setIsPlaying] = useState(() => {
    return localStorage.getItem('isPlaying') === 'true';
  });

  const handleStart = () => {
    setIsPlaying(true);
    localStorage.setItem('isPlaying', 'true');
  };

  if (!isPlaying) {
    return <HomeScreen onStart={handleStart} />;
  }

  return <GameScreen currentWord={wordOfDay} dayNumber={dayNumber} />;
}

const HomeScreen = ({ onStart }: { onStart: () => void }) => {
  return (
    <div className="app-container">
      <header className="header transparent">
        <div style={{ minHeight: '32px' }}></div>
      </header>
      <div className="home-content">
        <motion.div 
          className="hero-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="logo-tiles" style={{ marginBottom: '1.5rem' }}>
            {[
              { l: 'W', s: 'correct' }, 
              { l: 'O', s: 'present' },
              { l: 'R', s: 'absent' }, 
              { l: 'D', s: 'correct' }, 
              { l: 'L', s: 'present' }, 
              { l: 'E', s: 'correct' }
            ].map(({l, s}, i) => (
              <motion.div 
                key={i} 
                className="tile"
                data-state={s}
                initial={{ rotateX: 90 }}
                animate={{ rotateX: 0 }}
                transition={{ delay: i * 0.1 + 0.2, duration: 0.5 }}
              >
                {l}
              </motion.div>
            ))}
          </div>
          <h1 className="hero-title">Türkçe</h1>
          <p className="hero-subtitle">Günün Kelimesi</p>
        </motion.div>

        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.8 }}
           className="action-section"
         >
           <button className="play-button" onClick={onStart} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'}}>
             Oyuna Başla <Play size={20} fill="currentColor" />
           </button>
         </motion.div>
      </div>
    </div>
  );
};

const GameScreen = ({ currentWord, dayNumber }: { currentWord: string; dayNumber: number }) => {
  const game = useGame(currentWord);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (game.isGameWon || game.isGameLost) {
      setShowModal(true);
    }
  }, [game.isGameWon, game.isGameLost]);

  useEffect(() => {
    if (game.isGameWon) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [game.isGameWon]);

  const shareResult = () => {
    const attempts = game.isGameWon ? game.guesses.length : 'X';
    const header = `Wordle TR ${dayNumber} ${attempts}/6\n\n`;
    const emojis = game.guesses.map(guess => {
       const splitGuess = guess.split('');
       const splitSolution = currentWord.split('');
       const states: string[] = Array(5).fill('⬛');
       const solutionCharCount: Record<string, number> = {};
       
       splitSolution.forEach((char: string) => {
         solutionCharCount[char] = (solutionCharCount[char] || 0) + 1;
       });
       splitGuess.forEach((char: string, i: number) => {
         if (char === splitSolution[i]) {
           states[i] = '🟩';
           solutionCharCount[char] -= 1;
         }
       });
       splitGuess.forEach((char: string, i: number) => {
         if (states[i] !== '🟩' && solutionCharCount[char] > 0) {
           states[i] = '🟨';
           solutionCharCount[char] -= 1;
         }
       });
       return states.join('');
    }).join('\n');
    
    const text = header + emojis;
    if (navigator.share) {
      navigator.share({ text, title: 'Wordle TR' })
        .catch(() => {
          navigator.clipboard.writeText(text);
          alert('Sonuç panoya kopyalandı!');
        });
    } else {
      navigator.clipboard.writeText(text);
      alert('Sonuç panoya kopyalandı!');
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title" style={{textAlign: 'left', marginLeft: '8px'}}>Wordle TR</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-dim)', fontWeight: 'bold' }}>
            #{dayNumber}
          </div>
        </div>
      </header>
      
      <div className="main-content">
        <Board guesses={game.guesses} currentGuess={game.currentGuess} solution={currentWord} isInvalidWord={game.isInvalidWord} />
      </div>

      <Keyboard 
        onChar={game.onChar} 
        onDelete={game.onDelete} 
        onEnter={game.onEnter} 
        keyStatuses={game.keyStatuses} 
      />

      <AnimatePresence>
        {game.toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="toast-container"
          >
            <div className="toast">{game.toastMessage}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
          >
            <motion.div 
              className="modal-content"
              style={{ position: 'relative' }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <button 
                onClick={() => setShowModal(false)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
              
              <h2 className="modal-title">
                {game.isGameWon ? 'Tebrikler!' : 'Üzgünüm, Kaybettin!'}
              </h2>
              <p style={{marginBottom: '20px', color: 'var(--color-text-dim)', fontSize: '1.2rem'}}>
                Günün Kelimesi: <strong style={{color: 'var(--color-text)'}}>{currentWord}</strong>
              </p>
              <button className="btn-primary" onClick={shareResult} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}>
                 Sonucu Paylaş <Share2 size={18} />
              </button>
              <p style={{marginTop: '20px', color: 'var(--color-text-dim)', fontSize: '0.9rem'}}>
                 Yeni kelime yarın gece yarısı gelecek.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
