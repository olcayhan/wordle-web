# Wordle TR - Teknik Mimari Dokümantasyonu

Bu dokümantasyon, Wordle TR projesinin teknik mimarisini açıklar. Agentların kodu anlaması ve geliştirme yapması için hazırlanmıştır.

## Genel Mimari

```
┌─────────────────────────────────────────────────────────────┐
│                      index.html                            │
│  ┌─────────────────────────────────────────────────┐   │
│  │              ReactDOM.render()                   │   │
│  │  ┌─────────────────────────────────────────┐  │   │
│  │  │        <App />                       │  │   │
│  │  │  ┌───────────┐  ┌───────────────┐  │  │   │
│  │  │  │HomeScreen │  │  GameScreen  │  │  │   │
│  │  │  │          │  │  ┌─────┐  │  │  │   │
│  │  │  │          │  │  │Board│  │  │  │   │
│  │  │  │          │  │  └─────┘  │  │  │   │
│  │  │  │          │  │  ┌────┐  │  │  │   │
│  │  │  │          │  │  │Keyb│  │  │  │   │
│  │  │  │          │  │  └────┘  │  │  │   │
│  │  │  └───────────┘  └───────────────┘  │  │   │
│  │  └─────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Veri Akışı

### 1. Günlük Kelime Seçimi

```
useDailyWord()
    │
    ├─── Epoch: 31 Mart 2026 (sabit)
    │
    ├─── Şimdiki zaman: Date.now()
    │
    ├─── Hesaplama: floor((now - epoch) / 86400000)
    │
    └─── Çıktı: { wordOfDay, dayNumber }
            │
            ├── wordOfDay: TURKISH_WORDS[index]
            └── dayNumber: index + 1
```

### 2. Oyun Durumu

```
useGame(solution)
    │
    ├─── State:
    │   ├── guesses: string[]
    │   ├── currentGuess: string
    │   ├── isGameWon: boolean
    │   ├── isGameLost: boolean
    │   └── toastMessage: string | null
    │
    ├─── LocalStorage:
    │   ├── wordle-guesses-{solution}
    │   ├── wordle-won-{solution}
    │   └── wordle-lost-{solution}
    │
    └─── Return: { guesses, currentGuess, isGameWon, isGameLost,
                 isInvalidWord, toastMessage, keyStatuses,
                 onChar, onDelete, onEnter }
```

### 3. Tahmin Akışı

```
Kullanıcı girişi
    │
    ▼
onChar('A') │ onDelete() │ onEnter()
    │         │          │
    ▼         │          ▼
5 harf <───▼───▶ 5 harf mi?
    │              │
    │             Hayır ────────────────────▶ Toast: "Yetersiz harf"
    │
    ▼
Tekrarlanmış mı?
    │
    │── Evet ──▶ Toast: "Bu kelimeyi zaten denedin"
    │
    ▼
Kelime listesinde var mı?
    │
    │── Hayır ──▶ Toast: "Kelime listesinde yok"
    │
    ▼
[Geçerli tahmin]
    │
    ▼
Guesses'a ekle + localStorage güncelle
    │
    ▼
Çözüm mü? │ 6. deneme mi?
    │           │
    │Her ikisi de hayır ──▶ Oyun devam ediyor
    │
    ▼
Kazandı / Kaybetti ──▶ Modal göster + confetti
```

## State Yönetimi

### React State (useState)

```typescript
// App.tsx
const [isPlaying, setIsPlaying] = useState(() => {
  return localStorage.getItem('isPlaying') === 'true';
});

// GameScreen.tsx
const [showModal, setShowModal] = useState(false);
```

### Custom Hooks (useState + useEffect)

```typescript
// useGame.ts
const [guesses, setGuesses] = useState<string[]>(() => {
  const saved = localStorage.getItem(`wordle-guesses-${solution}`);
  return saved ? JSON.parse(saved) : [];
});

// localStorage senkronizasyonu
useEffect(() => {
  localStorage.setItem(`wordle-guesses-${solution}`, JSON.stringify(guesses));
}, [guesses, solution]);
```

### Derived State

```typescript
// Board.tsx
const emptyRowCount = guesses.length < 6 ? 5 - guesses.length : 0;

// useGame.ts
const keyStatuses = getKeyStatuses(); // Her render'da hesaplanır

// isInvalidWord (derived from toastMessage)
const isInvalidWord = !!toastMessage;
```

## Bileşen Hiyerarşisi

```
<App />
├── <HomeScreen />
│   └── (Logo, Başlık, Oyna butonu)
│
└── <GameScreen />
    ├── Header (Wordle TR, #gün)
    ├── <Board />
    │   ├── <CompletedRow /> x guesses.length
    │   ├── <CurrentRow /> (1 veya 0)
    │   └── <EmptyRow /> x (5 - guesses.length)
    │
    ├── <Keyboard />
    │   └── <Key /> x 31 (10 + 11 + 10)
    │
    ├── <AnimatePresence> Toast
    │
    └── <AnimatePresence> Modal
        ├── Kazanma mesajı
        ├── Kelime gösterimi
        ├── Paylaş butonu
        └── Yarın mesajı
```

## CSS Mimari

### Custom Properties (CSS Variables)

```css
/* src/App.css */
:root {
  /* Renk sistemi */
  --color-correct: #10B981;    /* Yeşil */
  --color-present: #F59E0B;  /* Sarı */
  --color-absent: #334155;     /* Gri */
  
  /* Yüzey renkleri */
  --color-bg: #0B0E14;       /* Arka plan */
  --color-surface: #1E293B;     /* Kart / klavye */
  --color-border: #334155;     /* Kenarlık */
  
  /* Metin renkleri */
  --color-text: #F8FAFC;       /* Ana metin */
  --color-text-dim: #94A3B8;   /* Soluk metin */
  
  /* Boyutlar */
  --tile-size: min(62px, 14vw);
  --key-height: 58px;
  --key-radius: 8px;
  
  /* Gölge */
  --shadow-glow: rgba(16, 185, 129, 0.4);
}
```

### Responsive Yapı

```css
/* Desktop (> 500px) */
:root {
  --key-height: 58px;
}

/* Tablet / Büyük telefon (400-500px) */
@media (max-width: 500px) {
  :root {
    --key-height: 54px;
  }
}

/* Küçük telefon (360-400px) */
@media (max-width: 400px) {
  :root {
    --key-height: 50px;
  }
}

/* iPhone SE (en küçük) (< 360px) */
@media (max-width: 360px) {
  :root {
    --key-height: 46px;
  }
}
```

## PWA Mimarisi

### Service Worker Yaşam Döngüsü

```
1. Install (Kurulum)
   │
   ├─── PRECACHE_URLS: [
   │   │   '/',
   │   │   '/index.html',
   │   │   '/manifest.webmanifest',
   │   │   '/favicon.svg',
   │   │   '/pwa-192x192.png',
   │   │   '/pwa-512x512.png'
   │   │ ]
   │   │
   │   └─── cache.addAll(PRECACHE_URLS)
   │       │
   │       └── self.skipWaiting()
   │
   ▼
2. Activate (Etkinleştirme)
   │
   ├─── Eski cache'leri temizle
   │   └── caches.delete(key) for key !== CACHE_NAME
   │
   └─── client'ları hemen kullan
       └── clients.claim()
   │
   ▼
3. Fetch (İstek)
   │
   ├─── Google Fonts
   │   └── cache-first + network fallback
   │
   └─── Same-origin
       └── cache-first + background update
```

### Cache Stratejileri

```javascript
// Google Fonts: Cache-first
if (url.hostname.includes('fonts.g')) {
  return caches.match(request) || fetch(request).then(response => {
    if (response.ok) {
      caches.open(CACHE_NAME).then(cache => {
        cache.put(request, response.clone());
      });
    }
    return response;
  });
}

// Same-origin: Cache-first with background update
return caches.match(request)
  .then(cached => cached || fetch(request))
  .then(response => {
    if (response.ok) {
      caches.open(CACHE_NAME).then(cache => {
        cache.put(request, response.clone());
      });
    }
    return response;
  })
  .catch(() => cached);
```

## Performans Optimizasyonları

### 1. Memoization

```typescript
// useGame.ts - getKeyStatuses
const getKeyStatuses = () => {
  // Her render'da çağrılır ama maliyeti düşük
  // (5 x 6 = 30 karakter kontrolü)
};
```

### 2. Lazy Evaluation

```typescript
// useDaily.ts - useMemo ile
return useMemo(() => {
  // Sadece `now` değişince hesapla
}, [now]);
```

### 3. CSS Optimizasyonları

```css
/* Hardware acceleration */
.tile {
  transform: translateZ(0);
  will-change: transform;
}

/* İnce dokunuş */
* {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
```

## Güvenlik

### XSS Koruması

```typescript
// Kullanıcıdan gelen veri React tarafından otomatik escape edilir
// keyup listener'da sadece tek karakter:
if (key.length === 1 && /[A-ZÇĞİÖŞÜ]/.test(key)) {
  onChar(key);
}

// localStorage: session-based, server erişimi yok
```

### Input Validation

```typescript
// 1. Uzunluk kontrolü
if (currentGuess.length !== 5) return;

// 2. Tekrarlama kontrolü
if (guesses.includes(currentGuess)) return;

// 3. Kelime listesi kontrolü
if (!TURKISH_WORDS.includes(currentGuess)) return;
```

## Test Edilebilirlik

### Her Bileşen Bağımsız

```typescript
// Board:test.tsx
// Props ile test edilebilir
<Board
  guesses={['AKTAR', 'BALIK']}
  currentGuess="CEP"
  solution="BALIK"
  isInvalidWord={false}
/>

// Keyboard.test.tsx
<Keyboard
  onChar={jest.fn()}
  onDelete={jest.fn()}
  onEnter={jest.fn()}
  keyStatuses={{ 'A': 'correct', 'E': 'present' }}
/>
```

### Hook Testleri

```typescript
// useGame.test.ts
const { result } = renderHook(() => useGame('BALIK'));

act(() => {
  result.current.onChar('B');
  result.current.onChar('A');
  result.current.onChar('L');
  result.current.onChar('I');
  result.current.onChar('K');
  result.current.onEnter();
});

expect(result.current.guesses).toContain('BALIK');
expect(result.current.isGameWon).toBe(true);
```

---

## API Referansı

### Bileşen Props'ları

| Bileşen | Prop | Tip | Zorunlu |
|---------|------|-----|--------|
| Board | guesses | string[] | Evet |
| Board | currentGuess | string | Evet |
| Board | solution | string | Evet |
| Board | isInvalidWord | boolean | Evet |
| Keyboard | onChar | (string) => void | Evet |
| Keyboard | onDelete | () => void | Evet |
| Keyboard | onEnter | () => void | Evet |
| Keyboard | keyStatuses | {[key: string]: LetterState} | Evet |

### Hook Dönüş Değerleri

| Hook | Dönen | Tip |
|------|-------|-----|
| useGame | guesses | string[] |
| useGame | currentGuess | string |
| useGame | isGameWon | boolean |
| useGame | isGameLost | boolean |
| useGame | isInvalidWord | boolean |
| useGame | toastMessage | string \| null |
| useGame | keyStatuses | {[key: string]: LetterState} |
| useGame | onChar | (value: string) => void |
| useGame | onDelete | () => void |
| useGame | onEnter | () => void |
| useDailyWord | wordOfDay | string |
| useDailyWord | dayNumber | number |

### Event Hanlder'ları

| Handler | Parametre | Açıklama |
|---------|----------|----------|
| onChar | value: string | Harf ekle (A-ZÇĞİÖŞÜ) |
| onDelete | - | Son harfi sil |
| onEnter | - | Tahmini gönder |
| onClick | key: string | Klavyede tuşa tıkla |