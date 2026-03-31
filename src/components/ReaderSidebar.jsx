import { useState } from 'react';
import { formatDate } from '../utils/fileHelpers';
import useStore from '../store/useStore';

export default function ReaderSidebar({ toc, highlights, onTocNavigate, onDeleteHighlight, onClose }) {
  const { sidebarTab, setSidebarTab } = useStore();

  return (
    <div className="reader-sidebar">
      <div className="reader-sidebar-header">
        <h3>📑 Navigator</h3>
        <button className="btn-icon" onClick={onClose} title="Close sidebar">
          ✕
        </button>
      </div>

      <div className="reader-sidebar-tabs">
        <button
          className={`reader-sidebar-tab ${sidebarTab === 'toc' ? 'active' : ''}`}
          onClick={() => setSidebarTab('toc')}
        >
          Contents
        </button>
        <button
          className={`reader-sidebar-tab ${sidebarTab === 'highlights' ? 'active' : ''}`}
          onClick={() => setSidebarTab('highlights')}
        >
          Highlights ({highlights.length})
        </button>
      </div>

      <div className="reader-sidebar-content">
        {sidebarTab === 'toc' ? (
          toc.length > 0 ? (
            toc.map((item, i) => (
              <div key={i}>
                <button
                  className="toc-item"
                  onClick={() => onTocNavigate(item.href)}
                >
                  {item.label}
                </button>
                {item.subitems?.map((sub, j) => (
                  <button
                    key={j}
                    className="toc-item toc-item-nested"
                    onClick={() => onTocNavigate(sub.href)}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            ))
          ) : (
            <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <p style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>📋</p>
              <p style={{ fontSize: 'var(--text-sm)' }}>No table of contents available</p>
            </div>
          )
        ) : (
          highlights.length > 0 ? (
            highlights.map((hl) => (
              <div className="highlight-item" key={hl.id}>
                <div className="highlight-item-text">"{hl.text}"</div>
                {hl.translation && (
                  <div className="highlight-item-translation">
                    🌐 {hl.translation}
                  </div>
                )}
                {hl.definition && (
                  <div className="highlight-item-translation">
                    📖 {hl.definition}
                  </div>
                )}
                <div className="highlight-item-meta">
                  <span className="highlight-item-date">
                    {formatDate(hl.createdAt)}
                  </span>
                  <button
                    className="highlight-item-delete"
                    onClick={() => onDeleteHighlight(hl.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: 'var(--text-tertiary)' }}>
              <p style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>✨</p>
              <p style={{ fontSize: 'var(--text-sm)' }}>
                No highlights yet. Select text and save translations or definitions.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
