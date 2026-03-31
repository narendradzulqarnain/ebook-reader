import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBooks, addBook, deleteBook } from '../db/database';
import { detectFileType, generateId, readFileAsArrayBuffer } from '../utils/fileHelpers';
import useStore from '../store/useStore';
import BookCard from '../components/BookCard';
import UploadZone from '../components/UploadZone';
import SettingsModal from '../components/SettingsModal';
import ePub from 'epubjs';

export default function LibraryPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { theme, toggleTheme, settingsOpen, setSettingsOpen } = useStore();

  const loadBooks = useCallback(async () => {
    try {
      const allBooks = await getBooks();
      setBooks(allBooks);
    } catch (err) {
      console.error('Failed to load books:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleFilesSelected = useCallback(async (files) => {
    for (const file of files) {
      const type = detectFileType(file);
      if (!type) {
        alert(`Unsupported file type: ${file.name}\nPlease upload EPUB or PDF files.`);
        continue;
      }

      try {
        const arrayBuffer = await readFileAsArrayBuffer(file);
        const id = generateId();

        let title = file.name.replace(/\.(epub|pdf)$/i, '');
        let author = 'Unknown Author';
        let coverUrl = null;

        // Extract metadata from EPUB
        if (type === 'epub') {
          try {
            const book = ePub(arrayBuffer);
            await book.ready;
            const metadata = book.packaging?.metadata;
            if (metadata) {
              title = metadata.title || title;
              author = metadata.creator || author;
            }
            // Try to get cover and perfectly persist it as Base64 to prevent offline/reload breakage
            try {
              const coverHref = await book.coverUrl();
              if (coverHref) {
                const res = await fetch(coverHref);
                const blob = await res.blob();
                // Convert blob to base64
                coverUrl = await new Promise((resolve) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result);
                  reader.readAsDataURL(blob);
                });
              }
            } catch {}
            book.destroy();
          } catch (e) {
            console.warn('Could not parse EPUB metadata:', e);
          }
        }

        const bookRecord = {
          id,
          title,
          author,
          coverUrl,
          type,
          fileData: new Blob([arrayBuffer], {
            type: type === 'epub' ? 'application/epub+zip' : 'application/pdf',
          }),
          lastLocation: null,
          progress: 0,
          addedAt: new Date().toISOString(),
          lastReadAt: new Date().toISOString(),
        };

        await addBook(bookRecord);
      } catch (err) {
        console.error(`Failed to add ${file.name}:`, err);
        alert(`Failed to add "${file.name}". The file might be corrupted.`);
      }
    }

    await loadBooks();
  }, [loadBooks]);

  const handleDeleteBook = useCallback(async (e, bookId) => {
    e.stopPropagation();
    if (confirm('Delete this book? This will also remove all highlights.')) {
      await deleteBook(bookId);
      await loadBooks();
    }
  }, [loadBooks]);

  const handleOpenBook = useCallback((bookId) => {
    navigate(`/read/${bookId}`);
  }, [navigate]);

  return (
    <div className="library-page">
      {/* Header */}
      <header className="library-header">
        <div className="library-logo">
          <div className="library-logo-icon">L</div>
          <h1>
            Lingua<span>Reader</span>
          </h1>
        </div>
        <div className="library-actions">
          <button
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            id="theme-toggle"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            className="btn-icon"
            onClick={() => setSettingsOpen(true)}
            title="Settings"
            id="settings-btn"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Content */}
      {loading ? (
        <div className="empty-state">
          <div className="spinner" />
        </div>
      ) : books.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h2>Your library is empty</h2>
          <p>
            Upload EPUB or PDF files to start reading and learning new languages
            as you go.
          </p>
          <UploadZone onFilesSelected={handleFilesSelected} />
        </div>
      ) : (
        <>
          <UploadZone onFilesSelected={handleFilesSelected} compact />
          <div className="book-grid">
            {books.map((book, i) => (
              <BookCard
                key={book.id}
                book={book}
                index={i}
                onOpen={handleOpenBook}
                onDelete={handleDeleteBook}
              />
            ))}
          </div>
        </>
      )}

      {/* Settings Modal */}
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
