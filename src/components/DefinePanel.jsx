import { useState, useEffect, useCallback, useRef } from 'react';
import { defineWord } from '../services/dictionaryService';
import useStore from '../store/useStore';

export default function DefinePanel({ text, onClose, onSave }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const audioRef = useRef(null);
  const { sourceLang } = useStore();

  const doDefine = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await defineWord(text, sourceLang);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [text, sourceLang]);

  useEffect(() => {
    doDefine();
  }, [doDefine]);

  const handlePlayAudio = () => {
    if (result?.audioUrl && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  };

  const handleSave = () => {
    if (result) {
      const firstDef = result.meanings?.[0]?.definitions?.[0]?.definition || '';
      onSave({ definition: `${result.word}: ${firstDef}` });
    }
    onClose();
  };

  return (
    <div className="result-panel-overlay" onClick={onClose}>
      <div className="result-panel" onClick={(e) => e.stopPropagation()}>
        <div className="result-panel-header">
          <h3>📖 Definition</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="result-panel-body">
          {loading ? (
            <div className="result-loading">
              <div className="spinner" />
              <p>Looking up definition...</p>
            </div>
          ) : error ? (
            <div className="result-error">
              <div className="result-error-icon">📚</div>
              <p>{error}</p>
              <p style={{ 
                marginTop: 'var(--space-3)', 
                fontSize: 'var(--text-xs)', 
                color: 'var(--text-tertiary)' 
              }}>
                Try selecting a single word, or the dictionary may not have this entry.
              </p>
              <button
                className="btn btn-secondary"
                onClick={doDefine}
                style={{ marginTop: 'var(--space-4)' }}
              >
                Try Again
              </button>
            </div>
          ) : result ? (
            <>
              {/* Word & Phonetic */}
              <div className="define-word">{result.word}</div>
              {result.phonetic && (
                <div className="define-phonetic">
                  {result.phonetic}
                  {result.audioUrl && (
                    <>
                      <button
                        className="btn-ghost"
                        onClick={handlePlayAudio}
                        style={{ marginLeft: 'var(--space-2)', fontSize: 'var(--text-base)' }}
                        title="Play pronunciation"
                      >
                        🔊
                      </button>
                      <audio ref={audioRef} src={result.audioUrl} preload="none" />
                    </>
                  )}
                </div>
              )}

              {/* Meanings */}
              {result.meanings.map((meaning, i) => (
                <div className="define-meaning" key={i}>
                  <div className="define-pos">{meaning.partOfSpeech}</div>
                  
                  {meaning.definitions.map((def, j) => (
                    <div key={j}>
                      <div className="define-definition">{def.definition}</div>
                      {def.example && (
                        <div className="define-example">"{def.example}"</div>
                      )}
                    </div>
                  ))}

                  {meaning.synonyms.length > 0 && (
                    <div className="define-synonyms">
                      <div className="define-synonyms-label">Synonyms</div>
                      <div className="define-synonyms-list">
                        {meaning.synonyms.map((syn, k) => (
                          <span className="define-synonym-tag" key={k}>{syn}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {result.sourceUrl && (
                <a
                  href={result.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}
                >
                  Source →
                </a>
              )}
            </>
          ) : null}
        </div>

        {/* Footer with Save */}
        {result && !loading && !error && (
          <div className="result-panel-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button className="btn btn-primary" onClick={handleSave} id="save-definition-btn">
              💾 Save Highlight
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
