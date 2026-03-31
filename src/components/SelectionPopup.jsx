import { useEffect, useRef } from 'react';

export default function SelectionPopup({ position, onTranslate, onDefine, onClose }) {
  const popupRef = useRef(null);

  // Position the popup above the selection
  useEffect(() => {
    if (popupRef.current && position) {
      const popup = popupRef.current;
      const rect = popup.getBoundingClientRect();
      
      let left = position.x - rect.width / 2;
      let top = position.y - rect.height - 10;

      // Keep within viewport
      if (left < 8) left = 8;
      if (left + rect.width > window.innerWidth - 8) {
        left = window.innerWidth - rect.width - 8;
      }
      if (top < 8) {
        top = position.y + position.height + 10;
      }

      popup.style.left = `${left}px`;
      popup.style.top = `${top}px`;
    }
  }, [position]);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        // Small delay to allow selection events to fire first
        setTimeout(() => onClose(), 100);
      }
    };

    // Use mousedown to catch clicks before selection clears
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div className="selection-popup" ref={popupRef} id="selection-popup">
      <div className="selection-popup-actions">
        <button
          className="selection-popup-btn"
          onClick={(e) => { e.stopPropagation(); onTranslate(); }}
          id="translate-btn"
        >
          <span className="popup-icon">🌐</span>
          <span>Translate</span>
        </button>
        <button
          className="selection-popup-btn"
          onClick={(e) => { e.stopPropagation(); onDefine(); }}
          id="define-btn"
        >
          <span className="popup-icon">📖</span>
          <span>Define</span>
        </button>
      </div>
    </div>
  );
}
