# Wordle TR - Örnek Geliştirme Görevleri

Bu dokümantasyon, agentların Wordle TR projesinde yapabileceği yaygın görevleri örnekleriyle gösterir. Her görev için adımlar, kod parçaları ve beklenen sonuçlar belirtilmiştir.

---

## 1. Kelime Listesi Güncelleme

### Görev

Yeni kelimeler eklemek veya mevcut kelimeleri kaldırmak.

### Adımlar

1. `src/data/words.ts` dosyasını açın
2. Kelimeyi alfabetik sırada ekleyin/kaldırın
3. BÜYÜK HARF ve 5 karakter olduğunu doğrulayın

### Örnek

```typescript
// Yeni kelime ekleme
export const TURKISH_WORDS = [
  "ACABA",
  "ACIK",    // ← Yeni kelime eklendi (alfabetik sırada)
  "ACELE",
  // ...
];

// Kelime kaldırma (doğrudan silin)
export const TURKISH_WORDS = [
  "ACABA",
  "ACELE",   // ← ACIK kaldırıldı
  // ...
];
```

### Doğrulama

```bash
# Terminalde kontrol
node -e "const {TURKISH_WORDS} = require('./src/data/words.ts'); console.log(TURKISH_WORDS.includes('ACIK')); console.log('ACIK'.length === 5);"
```

### Beklenen Sonuç

- Ekleme: Kelime `TURKISH_WORDS` dizisine eklenir
- 5 karakter ve BÜYÜK HARF kontrolü yapılır

---

## 2. Yeni Renk Teması Ekleme

### Görev

Oyunun renk temasını değiştirmek (örneğin: açık tema).

### Adımlar

1. `src/App.css` dosyasını açın
2. CSS custom properties'i güncelleyin
3. Tile stillerini kontrol edin

### Örnek

```css
/* Açık tema */
:root {
  /* Mevcut değerleri değiştir */
  --color-bg: #FFFFFF;
  --color-surface: #F3F4F6;
  --color-border: #D1D5DB;
  --color-text: #111827;
  --color-text-dim: #6B7280;
  
  /* Renkleri açık tonda ayarla */
  --color-correct: #22C55E;   /* Daha açık yeşil */
  --color-present: #EAB308;   /* Daha açık sarı */
  --color-absent: #9CA3AF;   /* Daha açık gri */
}

/* Tile metin rengini güncelle */
.tile[data-state='correct'],
.tile[data-state='present'] {
  color: white;
}
```

### Doğrulama

```bash
npm run lint
npm run dev  # Tarayıcıda kontrol et
```

### Beklenen Sonuç

- Arka plan açık renk olur
- Metin koyu renk olur
- Tile'lar stillenir

---

## 3. Yeni Ekran Ekleme

### Görev

Örneğin: İstatistikler ekranı eklemek.

### Adımlar

1. `App.tsx`'de state ekleyin
2. Yeni bileşeni tanımlayın
3. Render koşulunu güncelleyin

### Örnek

```typescript
// 1. State ekleme
const [screen, setScreen] = useState<'home' | 'game' | 'stats'>('home');

// 2. İstatistikler bileşeni
const StatsScreen = () => {
  const game = useGame(wordOfDay);
  const winCount = game.guesses.length > 0 ? game.guesses.length : 'X';
  
  return (
    <div className="app-container">
      <header className="header">
        <button onClick={() => setScreen('game')} className="icon-btn">
          <ArrowLeft size={24} />
        </button>
        <h1 className="title">İstatistikler</h1>
        <div style={{ width: 40 }}></div>
      </header>
      <div className="main-content">
        <div className="stats-card">
          <p>Bugünkü deneme: {winCount}</p>
          <p>Toplam oynanan: {dayNumber}</p>
        </div>
      </div>
    </div>
  );
};

// 3. Render
return (
  <>
    {screen === 'home' && <HomeScreen onStart={handleStart} />}
    {screen === 'game' && <GameScreen currentWord={wordOfDay} dayNumber={dayNumber} />}
    {screen === 'stats' && <StatsScreen />}
  </>
);
```

### CSS Ek

```css
/* App.css */
.stats-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
}
```

### Beklenen Sonuç

- `/stats` yolunda istatistikler ekranı gösterilir
- Geri butonu ile oyuna dönülür

---

## 4. Yeni Animasyon Ekleme

### Görev

Tile'lar için yeni bir animasyon efekti eklemek.

### Adımlar

1. `src/components/Board.tsx`'i açın
2. Framer Motion variant'ı tanımlayın
3. Tile bileşenine uygulayın

### Örnek

```typescript
import { motion } from 'framer-motion';

// Yeni variant
const tileBounce = {
  hidden: { scale: 0.5, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 20 }
  }
};

// Tile'da kullanım
<motion.div
  className="tile"
  data-state={state}
  initial="hidden"
  animate="visible"
  variants={tileBounce}
>
  {letter}
</motion.div>
```

### Doğrulama

```bash
npm run lint
npm run build
```

### Beklenen Sonuç

- Tile'lar spring animasyonu ile görünür
- Oyun akıcı hisseder

---

## 5. Kelime Validasyonu Özelleştirme

### Görev

Sadece belirli kelimelerin kullanılmasına izin vermek.

### Adımlar

1. `src/hooks/useGame.ts`'de validasyon fonksiyonu oluşturun
2. `onEnter` fonksiyonunda çağırın

### Örnek

```typescript
// Özel kelime listesi (sadece 100 kelime)
const ELITE_WORDS = ['ACABA', 'BALIK', 'CISIM', /* ... */];

// Validasyon fonksiyonu
const validateWord = (word: string): string | null => {
  if (word.length !== 5) return 'Yetersiz harf';
  if (guesses.includes(word)) return 'Bu kelimeyi zaten denedin';
  if (!ELITE_WORDS.includes(word)) return 'Bu kelime oynanamaz';
  return null;
};

// onEnter'da kullanım
const onEnter = useCallback(() => {
  const error = validateWord(currentGuess);
  if (error) {
    setToastMessage(error);
    setTimeout(() => setToastMessage(null), 1200);
    return;
  }
  // ... oyun devam eder
}, [currentGuess, guesses]);
```

### Doğrulama

```bash
node -e "const {ELITE_WORDS} = require('./src/data/words.ts'); console.log(ELITE_WORDS.includes('BALIK'));"
```

### Beklenen Sonuç

- Sadece `ELITE_WORDS`'deki kelimeler kabul edilir
- Diğer kelimeler için hata mesajı gösterilir

---

## 6. Paylaşım Özelleştirme

### Görev

Share modal'ını özelleştirmek (örneğin: emoji yerine renkli kareler).

### Adımlar

1. `App.tsx`'de `shareResult` fonksiyonunu bulun
2. Emoji formatını değiştirin

### Örnek

```typescript
// Mevcut (emoji)
const emojis = '🟩🟨⬛';

// Yeni (kareler)
const shareResult = () => {
  const formatGuess = (guess: string) => {
    return guess.split('').map((char, i) => {
      if (char === solution[i]) return '🟩';
      if (solution.includes(char)) return '🟨';
      return '⬛';
    }).join('');
  };
  
  const text = game.guesses.map(formatGuess).join('\n');
  navigator.clipboard.writeText(text);
};
```

### Beklenen Sonuç

- Paylaşılan metin farklı formatta olur

---

## 7. Fiziksel Klavye Desteği Genişletme

### Görev

Klavyeden özel karakter desteği eklemek.

### Adımlar

1. `src/components/Keyboard.tsx`'de keyup listener'ı bulun
2. Regex'i güncelleyin

### Örnek

```typescript
// Mevcut
if (key.length === 1 && /[A-ZÇĞİÖŞÜ]/.test(key)) {

// Genişletilmiş (Türkçe ve Q klavyede olmayan harfler)
if (key.length === 1 && /[A-ZÇĞİÖŞÜÜĄĘŁŐ]/.test(key)) {
  onChar(key);
}
```

### Beklenen Sonuç

- Q klavyede olmayan harfler de kabul edilir

---

## 8. Ses Efekti Ekleme

### Görev

Her harf girişinde ses efekti eklemek.

### Adımlar

1. Ses dosyası ekleyin (public/sounds/)
2. `useGame.ts`'de ses çalma fonksiyonu ekleyin

### Örnek

```typescript
// Ses efektini yükle
const keySound = new Audio('/sounds/key.mp3');
const errorSound = new Audio('/sounds/error.mp3');
const successSound = new Audio('/sounds/success.mp3');

// onChar'da çal
const onChar = useCallback((value: string) => {
  if (currentGuess.length < 5 && !isGameWon) {
    setCurrentGuess(`${currentGuess}${value}`);
    keySound.currentTime = 0;
    keySound.play().catch(() => {}); // Ses çalma hatasını yut
  }
}, [currentGuess, isGameWon]);

// onEnter'da hata sesi
if (!TURKISH_WORDS.includes(currentGuess)) {
  errorSound.currentTime = 0;
  errorSound.play().catch(() => {});
  // ...
}
```

### CSS Ek

```css
/* Ses butonu ekle (opsiyonel) */
.sound-toggle {
  position: absolute;
  top: 1rem;
  right: 1rem;
}
```

### Doğrulama

```bash
ls public/sounds/
npm run build
```

### Beklenen Sonuç

- Harf girişinde ses çalar
- Geçersiz kelimede farklı ses çalar

---

## 9. Hard Mod Ekleme

### Görev

Hard mod: Daha önce bulunan sarı harfler doğru pozisyonda kullanılmalı.

### Adımlar

1. `useGame.ts`'de hard mode validasyonu ekleyin
2. GameScreen'de ayar butonu ekleyin

### Örnek

```typescript
const [hardMode, setHardMode] = useState(false);

// Validasyon
const validateHardMode = (guess: string): string | null => {
  if (!hardMode) return null;
  
  for (const prevGuess of guesses) {
    const prevChars = prevGuess.split('');
    const prevSolution = solution.split('');
    
    prevChars.forEach((char, i) => {
      if (prevSolution[i] !== char && prevSolution.includes(char)) {
        // Önceki sarı harf, şimdi doğru yerde olmalı
        if (guess[i] === prevSolution[i]) return null; // Doğru
        return `Harf ${char} doğru pozisyonda değil`;
      }
    });
  }
  return null;
};

const onEnter = useCallback(() => {
  const hardError = validateHardMode(currentGuess);
  if (hardError) {
    setToastMessage(hardError);
    setTimeout(() => setToastMessage(null), 1200);
    return;
  }
  // ... normal validasyon devam eder
}, [currentGuess, hardMode, guesses]);
```

### Beklenen Sonuç

- Hard mod açıkken sarı harfler doğru pozisyonda kullanılmalı
- Yoksa hata mesajı gösterilir

---

## 10. Tutorial Ekleme

### Görev

İlk kez oynayanlar için nasıl oynanılacağını gösteren tutorial eklemek.

### Adımlar

1. Tutorial state'i ekleyin
2. Board'da ilk kez için örnek tahmin gösterin

### Örnek

```typescript
// App.tsx - İlk kez kontrolü
const [showTutorial, setShowTutorial] = useState(() => {
  return !localStorage.getItem('wordle-tutorial-shown');
});

const handleStart = () => {
  setIsPlaying(true);
  if (showTutorial) {
    setShowTutorial(false);
    localStorage.setItem('wordle-tutorial-shown', 'true');
  }
  localStorage.setItem('isPlaying', 'true');
};

// GameScreen - Tutorial Overlay
{showTutorial && (
  <motion.div 
    className="tutorial-overlay"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <div className="tutorial-content">
      <h2>Nasıl Oynanır?</h2>
      <p>1. 5 harflik bir kelime tahmin edin</p>
      <p>2. Her harf için renk değişir:</p>
      <div className="tutorial-example">
        <div className="tile" data-state="correct">A</div>
        <span>Doğru harf, doğru yer</span>
      </div>
      <div className="tutorial-example">
        <div className="tile" data-state="present">A</div>
        <span>Doğru harf, yanlış yer</span>
      </div>
      <div className="tutorial-example">
        <div className="tile" data-state="absent">A</div>
        <span>Harf kelimede yok</span>
      </div>
      <button onClick={() => setShowTutorial(false)}>
        Anladım
      </button>
    </div>
  </motion.div>
)}
```

### CSS Ek

```css
.tutorial-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.tutorial-content {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 2rem;
  max-width: 320px;
}

.tutorial-example {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0;
}
```

### Beklenen Sonuç

- İlk kez açıldığında tutorial gösterilir
- "Anladım" butonu ile kapatılır

---

## Hata Ayıklama Checklist

### Genel Hatalar

- [ ] TypeScript hatası: `npm run lint` veya `npx tsc --noEmit`
- [ ] Runtime hatası: Console'da hata mesajı
- [ ] localStorage dolu: Tarayıcı devtools > Application > Local Storage temizle
- [ ] Service Worker güncel değil: `sw.js`'i güncelleyin

### Bileşen Hataları

- [ ] Board gösterilmiyor: `guesses` prop'u kontrol et
- [ ] Klavye çalışmıyor: `onChar`/`onDelete`/`onEnter` fonksiyonları kontrol et
- [ ] Animasyon çalışmıyor: Framer Motion import kontrol et

### PWA Hataları

- [ ] Offline çalışmıyor: Service Worker kayıtlı mı kontrol et
- [ ] İkon gösterilmiyor: manifest.webmanifest kontrol et
- [ ] Install butonu yok: manifest.webmanifest'de ayarlar