import useStore from '../store/useStore';

export default function ReaderToolbar({ title, onBack, onToggleSidebar, onSettings }) {
  const { theme, toggleTheme, fontSize, setFontSize } = useStore();

  return (
    <div className="reader-toolbar">
      <div className="reader-toolbar-left">
        <button className="btn-icon" onClick={onBack} title="Back to library" id="back-btn">
          ← 
        </button>
      </div>

      <div className="reader-toolbar-center">
        <span className="reader-toolbar-title">{title}</span>
      </div>

      <div className="reader-toolbar-right">
        <button
          className="btn-icon"
          onClick={() => setFontSize(Math.max(60, fontSize - 10))}
          title="Decrease font size"
          id="font-decrease-btn"
        >
          A-
        </button>
        <button
          className="btn-icon"
          onClick={() => setFontSize(Math.min(200, fontSize + 10))}
          title="Increase font size"
          id="font-increase-btn"
        >
          A+
        </button>
        <button
          className="btn-icon"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          id="reader-theme-toggle"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button
          className="btn-icon"
          onClick={onSettings}
          title="Settings"
          id="reader-settings-btn"
        >
          ⚙️
        </button>
        <button
          className="btn-icon"
          onClick={onToggleSidebar}
          title="Table of Contents & Highlights"
          id="sidebar-toggle-btn"
        >
          ☰
        </button>
      </div>
    </div>
  );
}
