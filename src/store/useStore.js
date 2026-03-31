import { create } from 'zustand';

const useStore = create((set) => ({
  // Current book being read
  currentBook: null,
  setCurrentBook: (book) => set({ currentBook: book }),

  // Theme
  theme: localStorage.getItem('lr-theme') || 'dark',
  setTheme: (theme) => {
    localStorage.setItem('lr-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('lr-theme', newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      return { theme: newTheme };
    });
  },

  // Reader font size (percentage)
  fontSize: parseInt(localStorage.getItem('lr-font-size')) || 100,
  setFontSize: (size) => {
    localStorage.setItem('lr-font-size', size);
    set({ fontSize: size });
  },

  // Language settings
  sourceLang: localStorage.getItem('lr-source-lang') || 'en',
  targetLang: localStorage.getItem('lr-target-lang') || 'id',
  setSourceLang: (lang) => {
    localStorage.setItem('lr-source-lang', lang);
    set({ sourceLang: lang });
  },
  setTargetLang: (lang) => {
    localStorage.setItem('lr-target-lang', lang);
    set({ targetLang: lang });
  },

  // Sidebar
  sidebarOpen: false,
  sidebarTab: 'toc',
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarTab: (tab) => set({ sidebarTab: tab }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Selection popup
  selectedText: '',
  selectionPosition: null,
  setSelection: (text, position) => set({ selectedText: text, selectionPosition: position }),
  clearSelection: () => set({ selectedText: '', selectionPosition: null }),

  // Result panel (translate / define)
  resultPanel: null, // null | 'translate' | 'define'
  setResultPanel: (panel) => set({ resultPanel: panel }),
  closeResultPanel: () => set({ resultPanel: null }),

  // Settings modal
  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),

  // Loading states
  isTranslating: false,
  setIsTranslating: (v) => set({ isTranslating: v }),
  isDefining: false,
  setIsDefining: (v) => set({ isDefining: v }),
}));

export default useStore;
