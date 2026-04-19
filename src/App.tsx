import { useEffect, useState, useMemo } from 'react';
import { Board } from './components/Board';
import { Keyboard } from './components/Keyboard';
import { useGame } from './hooks/useGame';
import { useDailyWord } from './hooks/useDaily';
import { useStats } from './hooks/useStats';
import { TURKISH_WORDS } from './data/words';
import { Statistics } from './components/Statistics';
import { Settings } from './components/Settings';
import { Archive } from './components/Archive';
import { Share2, Play, Menu, HelpCircle, X, BarChart3, History } from 'lucide-react';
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
    return <HomeScreen onStart={handleStart} dayNumber={dayNumber} />;
  }

  return <GameScreen currentWord={wordOfDay} dayNumber={dayNumber} />;
}

const HomeScreen = ({ onStart, dayNumber }: { onStart: () => void; dayNumber: number }) => {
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
          <p className="hero-subtitle">Günün Kelimesi #{dayNumber}</p>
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
  const [hardMode, setHardMode] = useState(() => {
    return localStorage.getItem('wordle-hard-mode') === 'true';
  });
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('wordle-dark-mode') !== 'false';
  });
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  
  // Replay mode - geçmiş gün oynama
  const [replayMode, setReplayMode] = useState(false);
  const [replayDayNumber, setReplayDayNumber] = useState(0);
  
  // Replay modunda o günün kelimesini al, yoksa bugünkü kelimeyi al
  const activeWord = useMemo(() => {
    if (replayMode && replayDayNumber > 0) {
      const wordIndex = (replayDayNumber - 1) % TURKISH_WORDS.length;
      return TURKISH_WORDS[wordIndex];
    }
    return currentWord;
  }, [replayMode, replayDayNumber, currentWord]);
  
  const activeDayNumber = replayMode ? replayDayNumber : dayNumber;

  const { stats, recordWin, recordLoss, winPercentage } = useStats();
  const game = useGame({ solution: activeWord, hardMode, gameKey: activeWord });
  const showModal = game.isGameWon || game.isGameLost;
  
  const handleSelectDay = (selectedDay: number) => {
    setReplayDayNumber(selectedDay);
    setReplayMode(true);
  };
  
  const exitReplayMode = () => {
    setReplayMode(false);
    setReplayDayNumber(0);
    window.location.reload();
  };

  useEffect(() => {
    localStorage.setItem('wordle-hard-mode', String(hardMode));
  }, [hardMode]);

  useEffect(() => {
    localStorage.setItem('wordle-dark-mode', String(darkMode));
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (game.isGameWon && game.guesses.length > 0) {
      recordWin(game.guesses, true);
    } else if (game.isGameLost) {
      recordLoss();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    const header = `Wordle TR ${activeDayNumber} ${attempts}/6\n\n`;
    const emojis = game.guesses.map(guess => {
       const splitGuess = guess.split('');
       const splitSolution = activeWord.split('');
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
    <div className="app-container" data-theme={darkMode ? 'dark' : 'light'}>
      <header className="header">
        <h1 className="title" style={{textAlign: 'left', marginLeft: '8px'}}>Wordle TR</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {replayMode && (
            <button className="header-btn" onClick={exitReplayMode} title="Bugüne dön">
              <X size={20} />
            </button>
          )}
          {!replayMode && (
            <>
              <button className="header-btn" onClick={() => setShowArchive(true)} title="Geçmiş">
                <History size={20} />
              </button>
              <button className="header-btn" onClick={() => setShowStats(true)} title="İstatistikler">
                <BarChart3 size={20} />
              </button>
              <button className="header-btn" onClick={() => setShowSettings(true)} title="Ayarlar">
                <Menu size={20} />
              </button>
            </>
          )}
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text-dim)', fontWeight: 'bold' }}>
            #{activeDayNumber}
          </div>
        </div>
      </header>
      
      <div className="main-content">
        <Board key={activeWord} guesses={game.guesses} currentGuess={game.currentGuess} solution={activeWord} isInvalidWord={game.isInvalidWord} />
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
              <h2 className="modal-title">
                {game.isGameWon ? 'Tebrikler!' : 'Üzgünüm, Kaybettin!'}
              </h2>
              <p style={{marginBottom: '20px', color: 'var(--color-text-dim)', fontSize: '1.2rem'}}>
                Kelime: <strong style={{color: 'var(--color-text)'}}>{activeWord}</strong>
              </p>
              <button className="btn-primary" onClick={shareResult} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}>
                 Sonucu Paylaş <Share2 size={18} />
              </button>
              <button className="btn-primary secondary" onClick={() => { setShowStats(true); }} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px'}}>
                 İstatistikler <Share2 size={18} />
              </button>
              <p style={{marginTop: '20px', color: 'var(--color-text-dim)', fontSize: '0.9rem'}}>
                 Yeni kelime yarın gece yarısı gelecek.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStats && (
          <Statistics 
            stats={stats} 
            winPercentage={winPercentage} 
            onClose={() => setShowStats(false)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <Settings 
            hardMode={hardMode}
            onHardModeToggle={() => setHardMode(!hardMode)}
            darkMode={darkMode}
            onDarkModeToggle={() => setDarkMode(!darkMode)}
            onShowStats={() => { setShowSettings(false); setShowStats(true); }}
            onShowTutorial={() => { setShowSettings(false); setShowTutorial(true); }}
            onClose={() => setShowSettings(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTutorial && (
          <Tutorial onClose={() => setShowTutorial(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showArchive && (
          <Archive 
            onClose={() => setShowArchive(false)} 
            onSelectDay={handleSelectDay}
            currentDay={dayNumber}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const Tutorial = ({ onClose }: { onClose: () => void }) => {
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content tutorial-modal"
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
          <HelpCircle size={24} style={{ marginRight: '8px' }} />
          Nasıl Oynanır
        </h2>
        
        <div className="tutorial-section">
          <p>Günün kelimesini 6 denemede bul.</p>
          
          <h3>Renklerin Anlamı</h3>
          
          <div className="tutorial-example">
            <div className="tile" data-state="correct">A</div>
            <span>Doğru harf, doğru yerde</span>
          </div>
          
          <div className="tutorial-example">
            <div className="tile" data-state="present">A</div>
            <span>Doğru harf, yanlış yerde</span>
          </div>
          
          <div className="tutorial-example">
            <div className="tile" data-state="absent">A</div>
            <span>Bu harf kelimede yok</span>
          </div>
        </div>

        <div className="tutorial-section">
          <h3>İpuçları</h3>
          <ul>
            <li>Ortak sesli harflerle başla (E, A, O, I)</li>
            <li>Aynı harfi tekrar tekrar kullanma</li>
            <li>Her tahminden bilgi almaya çalış</li>
          </ul>
        </div>

        <button className="btn-primary" onClick={onClose}>
          Anladım, Başlayalım!
        </button>
      </motion.div>
    </motion.div>
  );
};

export default App;