import useStore from '../store/useStore';
import { LANGUAGES } from '../services/translationService';

export default function SettingsModal({ onClose }) {
  const {
    theme, toggleTheme,
    fontSize, setFontSize,
    sourceLang, targetLang,
    setSourceLang, setTargetLang,
  } = useStore();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ Settings</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Theme */}
          <div className="setting-group">
            <div className="setting-toggle">
              <div>
                <div className="setting-label">Dark Mode</div>
                <div className="setting-description">
                  Switch between dark and light appearance
                </div>
              </div>
              <div
                className={`toggle-switch ${theme === 'dark' ? 'active' : ''}`}
                onClick={toggleTheme}
                id="settings-theme-toggle"
              />
            </div>
          </div>

          {/* Font Size */}
          <div className="setting-group">
            <div className="setting-label">Font Size</div>
            <div className="setting-description">
              Adjust the reading font size ({fontSize}%)
            </div>
            <input
              type="range"
              className="font-size-slider"
              min="60"
              max="200"
              step="10"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              id="font-size-slider"
            />
            <div className="font-size-preview">
              <span>A</span>
              <span style={{ fontSize: '1.4em' }}>A</span>
            </div>
          </div>

          {/* Source Language */}
          <div className="setting-group">
            <div className="setting-label">Source Language</div>
            <div className="setting-description">
              The language of the books you're reading
            </div>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              id="settings-source-lang"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Target Language */}
          <div className="setting-group">
            <div className="setting-label">Target Language</div>
            <div className="setting-description">
              The language to translate highlighted text into
            </div>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              id="settings-target-lang"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* About */}
          <div className="setting-group">
            <div className="setting-label">About LinguaReader</div>
            <div className="setting-description" style={{ lineHeight: '1.8' }}>
              A privacy-first e-book reader for language learners.<br />
              Your books and highlights are stored locally in your browser.<br />
              Translation powered by MyMemory • Definitions by Free Dictionary API
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
