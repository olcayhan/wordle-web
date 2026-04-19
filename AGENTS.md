# Wordle TR - Geliştirici Dokümantasyonu

Bu proje Wordle TR - Türkçe Wordle klonu web uygulamasıdır. Agentlar için one-shot promptlarla geliştirme yapılabilmesi amacıyla hazırlanmıştır.

## Proje Hakkında

- **Proje Adı**: Wordle TR
- **Amaç**: Her gün yeni bir 5 harflik Türkçe kelimeyi 6 denemede tahmin etme oyunu
- **Platform**: Web (PWA - Progressive Web App)
- **Teknolojiler**: React 19, Vite, TypeScript, Framer Motion

## Kurulum

```bash
npm install
npm run dev     # Geliştirme sunucusu (http://localhost:5173)
npm run build   # Production build
npm run lint   # Lint kontrolü
npm run preview # Production preview
```

## Proje Yapısı

```
wordle-web/
├── src/
│   ├── App.tsx              # Ana bileşen: HomeScreen + GameScreen
│   ├── App.css              # Component stilleri
│   ├── index.css            # Global stiller
│   ├── main.tsx             # React entry point
│   ├── components/
│   │   ├── Board.tsx        # Oyun tahtası: 6 satır x 5 sütun
│   │   └── Keyboard.tsx     # Türkçe Q klavye
│   ├── hooks/
│   │   ├── useGame.ts       # Oyun mantığı: tahmin, validasyon, kazanma/kaybetme
│   │   └── useDaily.ts      # Günün kelimesi seçimi
│   └── data/
│       └── words.ts         # 1522 Türkçe 5 harflik kelime
├── public/
│   ├── sw.js                # Service Worker (PWA offline)
│   ├── manifest.webmanifest  # PWA manifest
│   ├── favicon.svg          # Favicon
│   └── pwa-*.png          # PWA ikonları
├── index.html
├── vite.config.ts
├── package.json
├── tsconfig.json
└── eslint.config.js
```

## Önemli Dosyalar ve İçerikleri

### src/components/Board.tsx

```typescript
// Tipler
type LetterState = 'correct' | 'present' | 'absent' | 'tbd' | 'empty';

interface BoardProps {
  guesses: string[];      // Tamamlanmış tahminler
  currentGuess: string;      // Aktif tahmin
  solution: string;        // Çözüm kelimesi
  isInvalidWord: boolean;  // Geçersiz kelime mi
};

// Bileşenler
<Board />             // Ana tahta (6 satır render eder)
<CompletedRow />       // Tamamlanmış satır (yeşil/sarı/gri)
<CurrentRow />        // Aktif tahmin satırı
<EmptyRow />          // Boş satır
```

**Renk mantığı**:
1. Önce yeşil (`correct`) - doğru harf, doğru pozisyon
2. Sonra sarı (`present`) - harf mevcut ama yanlış pozisyon
3. En son gri (`absent`) - harf kelimede yok

### src/components/Keyboard.tsx

```typescript
interface KeyboardProps {
  onChar: (value: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  keyStatuses: { [key: string]: LetterState };
};
```

**Türkçe Q Klavye Düzeni**:
```typescript
// Satır 1
['E','R','T','Y','U','I','O','P','Ğ','Ü']
// Satır 2  
['A','S','D','F','G','H','J','K','L','Ş','İ']
// Satır 3
['ENTER','Z','C','V','B','N','M','Ö','Ç','DELETE']
```

**Özellikler**:
- Fiziksel klavye desteği (`keyup` event listener)
- Türkçe harfler: Ç, Ğ, İ, Ö, Ş, Ü
- `keyStatuses` ile harf durumu (yeşil/sarı/gri) gösterimi

### src/hooks/useGame.ts

```typescript
const game = useGame(solution);

// Dönen değerler
game.guesses        // string[] - Yapılan tahminler
game.currentGuess  // string - Aktif tahmin
game.isGameWon    // boolean - Kazanıldı mı?
game.isGameLost  // boolean - Kaybedildi mi?
game.isInvalidWord // boolean - Geçersiz kelime mi
game.toastMessage // string | null - Uyarı mesajı
game.keyStatuses // { [key: string]: LetterState }

// Metodlar
game.onChar(value: string)    // Harf ekle
game.onDelete()              // Son harfi sil
game.onEnter()              // Tahmini gönder
```

**Validasyon Kuralları**:
1. 5 harf olmalı (`length === 5`)
2. Tekrarlanmamış olmalı (`!guesses.includes(currentGuess)`)
3. Kelime listesinde bulunmalı (`TURKISH_WORDS.includes(currentGuess)`)

**LocalStorage Keys**:
- `wordle-guesses-${solution}` - Tahminler
- `wordle-won-${solution}` - Kazanma durumu
- `wordle-lost-${solution}` - Kaybetme durumu

### src/hooks/useDaily.ts

```typescript
const { wordOfDay, dayNumber } = useDailyWord();

// wordOfDay: Günün kelimesi (string)
// dayNumber: Kaçıncı gün (number, 1'den başlar)
```

**Hesaplama Formülü**:
- Epoch: 31 Mart 2026 (new Date('2026-03-31T00:00:00').valueOf())
- Formül: `index = Math.floor((localNow - localEpoch) / msInDay)`
- ` TURKISH_WORDS[index % TURKISH_WORDS.length]`

### src/data/words.ts

```typescript
export const TURKISH_WORDS = [
  "ACABA", "ACELE", "ACEMİ", // ... 1522 kelime
];
```

**Özellikler**:
- TDK kökleri + Türkçe sıklık listesi kesişimi
- Hepsi BÜYÜK HARF
- Tümü 5 karakter
- 1522 kelime (başlık satırı dahil değil)

### src/App.css

**CSS Custom Properties**:
```css
:root {
  --color-correct: #10B981;   /* Yeşil */
  --color-present: #F59E0B;   /* Sarı */
  --color-absent:  #334155;   /* Gri */
  --color-bg:      #0B0E14;  /* Koyu arka plan */
  --color-surface: #1E293B;   /* Klavye / paneller */
  --color-text:    #F8FAFC;  /* Metin */
  --color-text-dim: #94A3B8; /* soluk metin */
  --tile-size: min(62px, 14vw);
  --key-height: 58px;
  --key-radius: 8px;
}
```

**Responsive breakpoints**:
```css
@media (max-width: 500px) { /* Standart mobil */ }
@media (max-width: 400px) { /* Küçük telefonlar */ }
@media (max-width: 360px) { /* iPhone SE */ }
```

**Animasyon Değerleri (Framer Motion)**:
- Tile dönüşü: `rotateX: -90 → 0`, delay `i * 0.1s`
- Satır sallanma: `x: [-10, 10, -10, 10, 0]`, 0.4s
- Modal: `scale: 0.8 → 1`, opacity eşzamanlı
- Toast: `y: -20 → 0`, opacity eşzamanlı

### public/sw.js

```javascript
// Service Worker Stratejileri
// 1. Google Fonts: cache-first (ilk yükleme sonrası)
// 2. Same-origin: cache-first, arka planda güncelleme
const CACHE_NAME = 'wordle-tr-v2';
```

**Özellikler**:
- Offline çalışma
- Cache-first stratejisi
- Eski cache temizleme

---

## Agentlar İçin Geliştirme Kuralları

### Genel Kurallar

1. **Mevcut kod stilini takip et**: TypeScript, functional components, hooks
2. **Yeni bağımlılık ekleme**: Mevcut paketleri kullan, gereksiz paket ekleme
3. **CSS**: Custom properties kullan, hardcoded renk değerlerinden kaçın
4. **Türkçe karakterler**: Ç Ğ İ Ö Ş Ü desteği always
5. **Validasyon**: Mevcut validasyon kurallarını bozma

### Yaygın Görevler

#### 1. Kelime Listesi Güncelleme

```typescript
// src/data/words.ts
// Eklenecek kelimeler:
// - BÜYÜK HARF olmalı
// - 5 karakter olmalı
// - Alfabetik sırada eklenmeli (tercih)

// Kelime doğrulama:
"TURKISH_WORDS".includes("KELIME") // Kelime var mı?
"KELIME".length === 5            // 5 harf mi?
```

#### 2. Yeni Özellik Ekleme

```typescript
// src/components/Board.tsx
interface BoardProps {
  // Mevcut prop'lar
  guesses: string[];
  currentGuess: string;
  solution: string;
  isInvalidWord: boolean;
  // Yeni prop eklenecek
};

// Kullanım
<Board {...props} yeniProp={değer} />
```

#### 3. Stil Değiştirme

```css
/* src/App.css */
/* Mevcut */
:root {
  --color-new: #DEĞER; /* Yeni renk ekle */
}

.class {
  background-color: var(--color-new); /* Kullanım */
}
```

#### 4. Yeni Ekran Ekleme

```typescript
// src/App.tsx
// Mevcut yapı:
if (!isPlaying) return <HomeScreen />;
return <GameScreen />;

// Yeni ekran ekleme:
const [screen, setScreen] = useState<'home' | 'game' | 'stats'>('home');

// return:
// screen === 'home' && <HomeScreen />
// screen === 'game' && <GameScreen />
// screen === 'stats' && <StatsScreen />
```

#### 5. Yeni Dil Desteği

1. `src/data/words.ts` - Yeni dilde kelimeler
2. `useDaily.ts` - Epoch güncelleme
3. `index.html` - `lang="tr"` değiştir
4. `Keyboard.tsx` - Klavye düzeni güncelleme

---

## Sorun Giderme

### Oyun Çalışmıyor

```bash
npm run lint  # Hata var mı kontrol et
npm run dev  # Console'da hata mesajı var mı?
```

### Build Hatası

```bash
npx tsc --noEmit  # TypeScript hatalarını göster
```

### PWA Çalışmıyor

```bash
npm run build && npm run preview
# DevTools > Application > Service Workers kontrol et
```

### Kelime Bulunamıyor

`src/data/words.ts` dosyasında kelimenin:
- BÜYÜK HARF ile yazıldığını
- 5 karakter olduğunu kontrol edin

### Animasyon Çalışmıyor

Framer Motion import kontrolü:
```typescript
import { motion } from 'framer-motion';
```

---

## API Referansı

### Board.props

| Prop | Tip | Açıklama |
|------|-----|----------|
| guesses | string[] | Tamamlanmış tahminler |
| currentGuess | string | Aktif yazılan kelime |
| solution | string | Çözüm kelimesi |
| isInvalidWord | boolean | Validasyon hatası var mı |

### LetterState

| Değer | Renk | Anlamı |
|-------|-----|--------|
| correct | #10B981 | Doğru harf, doğru pozisyon |
| present | #F59E0B | Harf mevcut ama yanlış pozisyon |
| absent | #334155 | Harf kelimede yok |
| tbd | border-active | Henüz gönderilmemiş |
| empty | border | Boş tile |

### Keyboard.keyStatuses

```typescript
{
  'A': 'correct',  // Yeşil - kelime listesinde doğru yerde
  'E': 'present', // Sarı - kelime var ama yanlış yerde
  'X': 'absent'  // Gri - kelimede yok
}
```

### useGame Return

| Alan | Tip | Açıklama |
|------|-----|----------|
| guesses | string[] | Yapılan tahminler |
| currentGuess | string | Aktif tahmin |
| isGameWon | boolean | 6 denemede doğru bulundu |
| isGameLost | boolean | 6 deneme hakkı bitti |
| isInvalidWord | boolean | Geçersiz kelime gösteriliyor |
| toastMessage | string \| null | Altta çıkan mesaj |
| keyStatuses | Object | Klavyedeki harf renkleri |
| onChar | function | Harf ekleme |
| onDelete | function | Silme |
| onEnter | function | Gönderme |

### useDailyWord Return

| Alan | Tip | Açıklama |
|------|-----|----------|
| wordOfDay | string | Seçilen kelime |
| dayNumber | number | Kaçıncı gün (1'den başlar) |