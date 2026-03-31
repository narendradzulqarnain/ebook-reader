import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBook, updateBook, getHighlightsByBook, addHighlight, deleteHighlight } from '../db/database';
import { generateId } from '../utils/fileHelpers';
import useStore from '../store/useStore';
import EpubViewer from '../components/EpubViewer';
import PdfViewer from '../components/PdfViewer';
import ReaderToolbar from '../components/ReaderToolbar';
import ReaderSidebar from '../components/ReaderSidebar';
import SelectionPopup from '../components/SelectionPopup';
import TranslatePanel from '../components/TranslatePanel';
import DefinePanel from '../components/DefinePanel';
import SettingsModal from '../components/SettingsModal';

export default function ReaderPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [bookUrl, setBookUrl] = useState(null);
  const [highlights, setHighlights] = useState([]);
  const [toc, setToc] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    sidebarOpen, setSidebarOpen,
    selectedText, selectionPosition, setSelection, clearSelection,
    resultPanel, setResultPanel, closeResultPanel,
    settingsOpen, setSettingsOpen,
  } = useStore();

  const renditionRef = useRef(null);

  // Load book data
  useEffect(() => {
    let objectUrl = null;

    async function load() {
      try {
        const bookData = await getBook(bookId);
        if (!bookData) {
          navigate('/');
          return;
        }
        setBook(bookData);

        // Create object URL from blob for PDF, use ArrayBuffer for EPUB.
        // epub.js handles ArrayBuffers better than Blob URLs because internal ZIP extractors struggle with Range requests on Blobs.
        if (bookData.type === 'epub') {
          const buffer = await bookData.fileData.arrayBuffer();
          setBookUrl(buffer);
        } else {
          objectUrl = URL.createObjectURL(bookData.fileData);
          setBookUrl(objectUrl);
        }

        // Load highlights
        const hl = await getHighlightsByBook(bookId);
        setHighlights(hl);

        // Update last read
        await updateBook(bookId, { lastReadAt: new Date().toISOString() });
      } catch (err) {
        console.error('Failed to load book:', err);
        navigate('/');
      } finally {
        setLoading(false);
      }
    }

    load();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [bookId, navigate]);

  // Handle text selection from readers
  const handleTextSelected = useCallback((text, rect) => {
    if (!text || text.trim().length === 0) return;
    setSelection(text.trim(), rect);
  }, [setSelection]);

  // Handle translate action
  const handleTranslate = useCallback(() => {
    setResultPanel('translate');
  }, [setResultPanel]);

  // Handle define action
  const handleDefine = useCallback(() => {
    setResultPanel('define');
  }, [setResultPanel]);

  // Save highlight with translation/definition
  const handleSaveHighlight = useCallback(async (data = {}) => {
    const highlight = {
      id: generateId(),
      bookId,
      text: selectedText,
      cfiRange: data.cfiRange || '',
      color: 'yellow',
      note: '',
      translation: data.translation || '',
      definition: data.definition || '',
      createdAt: new Date().toISOString(),
    };

    await addHighlight(highlight);
    const hl = await getHighlightsByBook(bookId);
    setHighlights(hl);
  }, [bookId, selectedText]);

  // Delete highlight
  const handleDeleteHighlight = useCallback(async (highlightId) => {
    await deleteHighlight(highlightId);
    const hl = await getHighlightsByBook(bookId);
    setHighlights(hl);
  }, [bookId]);

  // Handle location change (save reading progress)
  const handleLocationChanged = useCallback(async (location) => {
    if (book) {
      await updateBook(bookId, { lastLocation: location });
    }
  }, [book, bookId]);

  // Handle TOC loaded
  const handleTocLoaded = useCallback((tocData) => {
    setToc(tocData);
  }, []);

  // Handle TOC navigation
  const handleTocNavigate = useCallback((href) => {
    if (renditionRef.current) {
      renditionRef.current.display(href);
    }
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  // Close popup when clicking viewer
  const handleViewerClick = useCallback(() => {
    clearSelection();
  }, [clearSelection]);

  if (loading) {
    return (
      <div className="reader-page">
        <div className="empty-state">
          <div className="spinner" />
          <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-4)' }}>
            Loading book...
          </p>
        </div>
      </div>
    );
  }

  if (!book || !bookUrl) return null;

  return (
    <div className="reader-page">
      {/* Toolbar */}
      <ReaderToolbar
        title={book.title}
        onBack={() => navigate('/')}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onSettings={() => setSettingsOpen(true)}
      />

      {/* Reader Content */}
      <div className="reader-content">
        <div className="reader-viewer" onClick={handleViewerClick}>
          {book.type === 'epub' ? (
            <EpubViewer
              url={bookUrl}
              location={book.lastLocation}
              onLocationChanged={handleLocationChanged}
              onTextSelected={handleTextSelected}
              onTocLoaded={handleTocLoaded}
              renditionRef={renditionRef}
              onClick={handleViewerClick}
            />
          ) : (
            <PdfViewer
              url={bookUrl}
              onTextSelected={handleTextSelected}
              lastPage={book.lastLocation ? parseInt(book.lastLocation) : 1}
              onPageChanged={(page) => handleLocationChanged(String(page))}
            />
          )}
        </div>
        {/* Sidebar */}
        {sidebarOpen && (
          <>
            <div className="reader-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            <ReaderSidebar
              toc={toc}
              highlights={highlights}
              onTocNavigate={handleTocNavigate}
              onDeleteHighlight={handleDeleteHighlight}
              onClose={() => setSidebarOpen(false)}
            />
          </>
        )}
      </div>

      {/* Selection Popup */}
      {selectedText && selectionPosition && !resultPanel && (
        <SelectionPopup
          position={selectionPosition}
          onTranslate={handleTranslate}
          onDefine={handleDefine}
          onClose={clearSelection}
        />
      )}

      {/* Result Panels */}
      {resultPanel === 'translate' && (
        <TranslatePanel
          text={selectedText}
          onClose={() => { closeResultPanel(); clearSelection(); }}
          onSave={handleSaveHighlight}
        />
      )}

      {resultPanel === 'define' && (
        <DefinePanel
          text={selectedText}
          onClose={() => { closeResultPanel(); clearSelection(); }}
          onSave={handleSaveHighlight}
        />
      )}



      {/* Settings */}
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
