import { useEffect, useRef, useCallback } from 'react';
import ePub from 'epubjs';
import useStore from '../store/useStore';

export default function EpubViewer({
  url,
  location,
  onLocationChanged,
  onTextSelected,
  onTocLoaded,
  renditionRef,
  onClick,
}) {
  const viewerRef = useRef(null);
  const bookRef = useRef(null);
  const { fontSize, theme } = useStore();

  useEffect(() => {
    if (!url || !viewerRef.current) return;

    // Clean up previous instance
    if (bookRef.current) {
      bookRef.current.destroy();
    }

    const book = ePub(url);
    bookRef.current = book;

    const rendition = book.renderTo(viewerRef.current, {
      width: '100%',
      height: '100%',
      spread: 'none',
      flow: 'paginated',
      allowScriptedContent: true,
    });

    renditionRef.current = rendition;

    // Apply theme
    const applyTheme = () => {
      const isDark = theme === 'dark';
      rendition.themes.default({
        'body': {
          'color': isDark ? '#e2e8f0 !important' : '#1e293b !important',
          'background': isDark ? '#0f172a !important' : '#f8fafc !important',
          'font-family': "'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important",
          'line-height': '1.8 !important',
          'padding': '0 5% !important',
          'max-width': '800px !important',
          'margin': '0 auto !important',
        },
        'p': {
          'margin-bottom': '1.5em !important',
          'text-indent': '0 !important',
        },
        'h1, h2, h3, h4, h5, h6': {
          'color': isDark ? '#f1f5f9 !important' : '#0f172a !important',
          'margin-top': '2em !important',
          'margin-bottom': '1em !important',
          'font-weight': '700 !important',
        },
        'a': {
          'color': '#6366f1 !important',
          'text-decoration': 'none !important',
        },
      });
      rendition.themes.fontSize(`${fontSize}%`);
    };

    applyTheme();

    // Display at the saved location or start
    if (location) {
      rendition.display(location);
    } else {
      rendition.display();
    }

    // Location changed handler
    rendition.on('locationChanged', (loc) => {
      if (loc && loc.start) {
        onLocationChanged(loc.start.cfi);
      }
    });

    // Text selection handler
    rendition.on('selected', (cfiRange, contents) => {
      const selection = contents.window.getSelection();
      if (selection && selection.toString().trim()) {
        const text = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        // Get the iframe's position to calculate absolute coords
        const iframe = viewerRef.current.querySelector('iframe');
        const iframeRect = iframe ? iframe.getBoundingClientRect() : { left: 0, top: 0 };

        onTextSelected(text, {
          x: iframeRect.left + rect.left + rect.width / 2,
          y: iframeRect.top + rect.top,
          width: rect.width,
          height: rect.height,
        });
      }
    });

    // Fallback native listeners inside the iframe
    rendition.hooks.content.register((contents) => {
      const doc = contents.document;
      let timeoutId = null;
      
      const handleNativeSelection = () => {
        const selection = contents.window.getSelection();
        if (selection && selection.toString().trim()) {
          const text = selection.toString().trim();
          if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            
            if (rect.width > 0 && rect.height > 0) {
              const iframe = viewerRef.current.querySelector('iframe');
              const iframeRect = iframe ? iframe.getBoundingClientRect() : { left: 0, top: 0 };
              
              onTextSelected(text, {
                x: iframeRect.left + rect.left + rect.width / 2,
                y: iframeRect.top + rect.top,
                width: rect.width,
                height: rect.height,
              });
            }
          }
        }
      };

      const deferredSelection = () => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(handleNativeSelection, 500); // Wait for mobile drag to stop
      };

      doc.addEventListener('selectionchange', deferredSelection);
      doc.addEventListener('mouseup', () => {
        if (timeoutId) clearTimeout(timeoutId);
        setTimeout(handleNativeSelection, 50);
      });
      doc.addEventListener('touchend', () => {
        if (timeoutId) clearTimeout(timeoutId);
        setTimeout(handleNativeSelection, 50);
      });
      
      // Close popup if tapping/clicking blank space inside the iframe
      const clearPopup = () => {
        if (onClick) {
          // Delay to not conflict with selection logic
          setTimeout(() => onClick(), 50);
        }
      };
      doc.addEventListener('mousedown', clearPopup);
      doc.addEventListener('touchstart', clearPopup);
    });

    // Load TOC
    book.loaded.navigation.then((nav) => {
      if (nav && nav.toc) {
        onTocLoaded(nav.toc);
      }
    });

    // Keyboard navigation
    rendition.on('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        rendition.prev();
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        rendition.next();
      }
    });

    // Swipe navigation for mobile
    let touchStartX = 0;
    rendition.on('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    });

    rendition.on('touchend', (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) rendition.next();
        else rendition.prev();
      }
    });

    return () => {
      if (bookRef.current) {
        bookRef.current.destroy();
        bookRef.current = null;
      }
    };
  }, [url]); // only re-init when URL changes

  // Update font size dynamically
  useEffect(() => {
    if (renditionRef.current) {
      renditionRef.current.themes.fontSize(`${fontSize}%`);
    }
  }, [fontSize, renditionRef]);

  // Update theme dynamically
  useEffect(() => {
    if (renditionRef.current) {
      const isDark = theme === 'dark';
      renditionRef.current.themes.default({
        'body': {
          'color': isDark ? '#e2e8f0 !important' : '#1e293b !important',
          'background': isDark ? '#0f172a !important' : '#f8fafc !important',
          'font-family': "'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important",
          'line-height': '1.8 !important',
          'padding': '0 5% !important',
          'max-width': '800px !important',
          'margin': '0 auto !important',
        },
        'p': {
          'margin-bottom': '1.5em !important',
          'text-indent': '0 !important',
        },
        'h1, h2, h3, h4, h5, h6': {
          'color': isDark ? '#f1f5f9 !important' : '#0f172a !important',
          'margin-top': '2em !important',
          'margin-bottom': '1em !important',
          'font-weight': '700 !important',
        },
        'a': {
          'color': '#6366f1 !important',
          'text-decoration': 'none !important',
        },
      });
    }
  }, [theme, renditionRef]);

  const handlePrev = useCallback((e) => {
    e.stopPropagation();
    if (renditionRef.current) renditionRef.current.prev();
  }, [renditionRef]);

  const handleNext = useCallback((e) => {
    e.stopPropagation();
    if (renditionRef.current) renditionRef.current.next();
  }, [renditionRef]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div
        ref={viewerRef}
        style={{ width: '100%', height: '100%' }}
        id="epub-viewer"
      />
      
      {/* Page Controls */}
      <div className="pdf-controls">
        <button
          className="btn-icon"
          onClick={handlePrev}
          title="Previous section"
        >
          ◀
        </button>
        <span className="pdf-page-info" style={{ minWidth: 'auto', padding: '0 8px' }}>
          📖
        </span>
        <button
          className="btn-icon"
          onClick={handleNext}
          title="Next section"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
