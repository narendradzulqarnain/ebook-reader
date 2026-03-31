import { useState, useEffect, useCallback } from 'react';
import { translateText, LANGUAGES } from '../services/translationService';
import useStore from '../store/useStore';

export default function TranslatePanel({ text, onClose, onSave }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { sourceLang, targetLang, setSourceLang, setTargetLang } = useStore();

  const doTranslate = useCallback(async (sLang, tLang) => {
    setLoading(true);
    setError(null);
    try {
      const res = await translateText(text, sLang, tLang);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [text]);

  useEffect(() => {
    doTranslate(sourceLang, targetLang);
  }, []);

  const handleSourceChange = (e) => {
    const newLang = e.target.value;
    setSourceLang(newLang);
    doTranslate(newLang, targetLang);
  };

  const handleTargetChange = (e) => {
    const newLang = e.target.value;
    setTargetLang(newLang);
    doTranslate(sourceLang, newLang);
  };

  const handleSwapLangs = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    doTranslate(targetLang, temp);
  };

  const handleSave = () => {
    if (result) {
      onSave({ translation: result.translatedText });
    }
    onClose();
  };

  return (
    <div className="result-panel-overlay" onClick={onClose}>
      <div className="result-panel" onClick={(e) => e.stopPropagation()}>
        <div className="result-panel-header">
          <h3>🌐 Translation</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="result-panel-body">
          {/* Language Selector */}
          <div className="translate-lang-selector">
            <select value={sourceLang} onChange={handleSourceChange} id="source-lang-select">
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
            <button
              className="btn-ghost"
              onClick={handleSwapLangs}
              title="Swap languages"
              style={{ fontSize: 'var(--text-lg)', padding: 'var(--space-2)' }}
            >
              ⇄
            </button>
            <select value={targetLang} onChange={handleTargetChange} id="target-lang-select">
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Source Text */}
          <div className="translate-source">
            <div className="translate-source-label">Original</div>
            {text}
          </div>

          {/* Result */}
          {loading ? (
            <div className="result-loading">
              <div className="spinner" />
              <p>Translating...</p>
            </div>
          ) : error ? (
            <div className="result-error">
              <div className="result-error-icon">😕</div>
              <p>{error}</p>
              <button
                className="btn btn-secondary"
                onClick={() => doTranslate(sourceLang, targetLang)}
                style={{ marginTop: 'var(--space-4)' }}
              >
                Try Again
              </button>
            </div>
          ) : result ? (
            <div className="translate-result">
              {result.translatedText}
            </div>
          ) : null}
        </div>

        {/* Footer with Save */}
        {result && !loading && !error && (
          <div className="result-panel-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button className="btn btn-primary" onClick={handleSave} id="save-translation-btn">
              💾 Save Highlight
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
