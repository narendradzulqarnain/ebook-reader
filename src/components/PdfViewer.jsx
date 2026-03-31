import { useState, useCallback, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PdfViewer({ url, onTextSelected, lastPage, onPageChanged }) {
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(lastPage || 1);
  const [containerWidth, setContainerWidth] = useState(800);
  const containerRef = useRef(null);

  // Measure container width for responsive scaling
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth - 32);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const onDocumentLoadSuccess = useCallback(({ numPages: total }) => {
    setNumPages(total);
  }, []);

  const goToPage = useCallback((page) => {
    const p = Math.max(1, Math.min(page, numPages || 1));
    setCurrentPage(p);
    onPageChanged?.(p);
  }, [numPages, onPageChanged]);

  const handleSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const text = selection.toString().trim();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        if (rect.width > 0 && rect.height > 0) {
          onTextSelected(text, {
            x: rect.left + rect.width / 2,
            y: rect.top,
            width: rect.width,
            height: rect.height,
          });
        }
      }
    }
  }, [onTextSelected]);

  // Handle immediate interactions
  const handleInteractionEnd = useCallback(() => {
    setTimeout(handleSelection, 50);
  }, [handleSelection]);

  // Handle mobile selection handle dragging
  useEffect(() => {
    let timeoutId = null;
    const onSelectionChange = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(handleSelection, 500); // Wait for mobile drag to stop
    };
    
    document.addEventListener('selectionchange', onSelectionChange);
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      document.removeEventListener('selectionchange', onSelectionChange);
    };
  }, [handleSelection]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        goToPage(currentPage - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        goToPage(currentPage + 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentPage, goToPage]);

  return (
    <div 
      className="pdf-viewer" 
      ref={containerRef} 
      onMouseUp={handleInteractionEnd}
      onTouchEnd={handleInteractionEnd}
    >
      <Document
        file={url}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div className="result-loading">
            <div className="spinner" />
            <p>Loading PDF...</p>
          </div>
        }
        error={
          <div className="result-error">
            <div className="result-error-icon">😕</div>
            <p>Failed to load PDF. The file might be corrupted.</p>
          </div>
        }
      >
        <div className="pdf-page-wrapper">
          <Page
            pageNumber={currentPage}
            width={Math.min(containerWidth, 900)}
            renderTextLayer={true}
            renderAnnotationLayer={true}
          />
        </div>
      </Document>

      {/* Page Controls */}
      {numPages && (
        <div className="pdf-controls">
          <button
            className="btn-icon"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            title="Previous page"
          >
            ◀
          </button>
          <span className="pdf-page-info">
            {currentPage} / {numPages}
          </span>
          <button
            className="btn-icon"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= numPages}
            title="Next page"
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
}
