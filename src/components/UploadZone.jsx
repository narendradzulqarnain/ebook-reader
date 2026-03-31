import { useState, useRef, useCallback } from 'react';

export default function UploadZone({ onFilesSelected, compact = false }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback((files) => {
    const validFiles = Array.from(files).filter((f) => {
      const name = f.name.toLowerCase();
      return name.endsWith('.epub') || name.endsWith('.pdf');
    });
    if (validFiles.length > 0) {
      onFilesSelected(validFiles);
    }
  }, [onFilesSelected]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback((e) => {
    handleFiles(e.target.files);
    e.target.value = '';
  }, [handleFiles]);

  if (compact) {
    return (
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button
          className="btn btn-primary"
          onClick={handleClick}
          id="upload-btn"
          style={{ width: '100%', padding: 'var(--space-3) var(--space-6)' }}
        >
          📁 Add Books
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".epub,.pdf"
          multiple
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />
      </div>
    );
  }

  return (
    <>
      <div
        className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        id="upload-zone"
      >
        <div className="upload-zone-icon">📁</div>
        <h3>Drop your books here</h3>
        <p>or click to browse — supports EPUB and PDF</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".epub,.pdf"
        multiple
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />
    </>
  );
}
