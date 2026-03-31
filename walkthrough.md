# LinguaReader — Build Walkthrough

## What Was Built

A fully client-side web-based e-book/PDF reader with **text-to-translate** and **text-to-define** features. Users highlight text while reading to instantly translate it or look up dictionary definitions. Designed for language learners reading in foreign languages.

---

## Architecture

```mermaid
graph LR
    A[User uploads EPUB/PDF] --> B[IndexedDB stores file]
    B --> C[Library Page shows books]
    C --> D[Reader Page renders book]
    D --> E[User selects text]
    E --> F{Action?}
    F -->|Translate| G[MyMemory API]
    F -->|Define| H[Dictionary API]
    G --> I[Show translation panel]
    H --> I[Show definition panel]
    I --> J[Save as highlight]
```

**Key decisions:**
- **No backend** — everything runs in the browser. Free to host, privacy-preserving
- **IndexedDB** (Dexie.js) stores books and highlights locally
- **Free APIs** — MyMemory (translation), Free Dictionary API (definitions)
- **Default language pair:** English → Indonesian (configurable)

---

## Files Created

| Path | Purpose |
|---|---|
| [index.html](file:///c:/Users/PC/Documents/Vibes/ebook-reader/index.html) | Entry HTML with Google Fonts, mobile meta, SEO |
| [vite.config.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/vite.config.js) | Vite build config |
| [public/favicon.svg](file:///c:/Users/PC/Documents/Vibes/ebook-reader/public/favicon.svg) | Gradient SVG favicon |

### Design System
| [src/index.css](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/index.css) | 700+ lines of design tokens, dark/light themes, glassmorphism, animations, all component styles |

### Core Infrastructure
| File | Purpose |
|---|---|
| [src/main.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/main.jsx) | App entry, applies saved theme |
| [src/App.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/App.jsx) | Router (Library + Reader pages) |
| [src/db/database.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/db/database.js) | IndexedDB with books, highlights, settings tables |
| [src/store/useStore.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/store/useStore.js) | Zustand state (theme, font, languages, UI) |

### API Services
| File | Purpose |
|---|---|
| [src/services/translationService.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/services/translationService.js) | MyMemory translation API (20 languages) |
| [src/services/dictionaryService.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/services/dictionaryService.js) | Free Dictionary API (definitions, phonetics, audio) |

### Pages
| File | Purpose |
|---|---|
| [src/pages/LibraryPage.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/pages/LibraryPage.jsx) | Book grid, upload, EPUB metadata extraction, delete |
| [src/pages/ReaderPage.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/pages/ReaderPage.jsx) | Reader orchestrator (EPUB/PDF, selection, panels, sidebar) |

### Components (10 total)
| File | Purpose |
|---|---|
| [BookCard.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/BookCard.jsx) | Book card with cover, progress, delete |
| [UploadZone.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/UploadZone.jsx) | Drag-and-drop + click file upload |
| [EpubViewer.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/EpubViewer.jsx) | epub.js reader with theme, font, swipe, selection |
| [PdfViewer.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/PdfViewer.jsx) | react-pdf reader with page nav, text selection |
| [ReaderToolbar.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/ReaderToolbar.jsx) | Back, font size, theme toggle, settings, sidebar |
| [ReaderSidebar.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/ReaderSidebar.jsx) | TOC + saved highlights with tabs |
| [SelectionPopup.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/SelectionPopup.jsx) | Floating popup near selected text |
| [TranslatePanel.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/TranslatePanel.jsx) | Translation modal with language swap, save |
| [DefinePanel.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/DefinePanel.jsx) | Definition modal with phonetics, audio, save |
| [SettingsModal.jsx](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/components/SettingsModal.jsx) | Theme, font size, language pair settings |

### Utilities
| [src/utils/fileHelpers.js](file:///c:/Users/PC/Documents/Vibes/ebook-reader/src/utils/fileHelpers.js) | File reading, type detection, UUID, formatting |

---

## Key Features

| Feature | Details |
|---|---|
| 📚 **Book Library** | Upload EPUB/PDF, grid view with covers, progress tracking |
| 📖 **EPUB Reader** | Paginated, keyboard/swipe nav, TOC, font/theme control |
| 📄 **PDF Reader** | Page navigation, responsive scaling, text selection |
| 🌐 **Translation** | Highlight text → translate via MyMemory (20 languages) |
| 📖 **Dictionary** | Highlight word → definitions, phonetics, audio, synonyms |
| 💾 **Save Highlights** | Save translations/definitions, view in sidebar |
| 🌙 **Dark/Light Theme** | Full dark mode with glassmorphism, persisted |
| 📱 **Mobile-Friendly** | Responsive design, touch/swipe navigation |
| 🔒 **Privacy-First** | All data stored locally, no server, no accounts |

---

## Running Locally

```bash
npm install
npm run dev
# Opens at http://localhost:5173/
```

## Deploying (Free)

### Vercel (Recommended)
1. Push to GitHub
2. Import in Vercel dashboard
3. Auto-detected as Vite — deploys in ~30 seconds

### Netlify
1. Push to GitHub
2. Import in Netlify dashboard
3. Build command: `npm run build`, publish dir: `dist`

---

## Verification

| Check | Status |
|---|---|
| `npm run build` | ✅ Passes (32KB CSS + 1.1MB JS) |
| `npm run dev` | ✅ Serves at localhost:5173 |
| Page loads | ✅ Correct title, dark theme, empty state |
| Git history | ✅ Clean initial commit |

---

## Git History

```
e9c7d1e feat: initial project setup with Vite + React
```

> [!NOTE]
> All 29 files were committed together since they form a cohesive MVP. Future changes will be separate commits.
