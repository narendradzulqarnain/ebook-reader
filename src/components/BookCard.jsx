import { formatDate } from '../utils/fileHelpers';

export default function BookCard({ book, index, onOpen, onDelete }) {
  return (
    <div
      className="book-card"
      onClick={() => onOpen(book.id)}
      style={{ animationDelay: `${index * 60}ms` }}
      id={`book-card-${book.id}`}
    >
      {/* Delete button */}
      <button
        className="book-card-delete"
        onClick={(e) => onDelete(e, book.id)}
        title="Delete book"
      >
        ✕
      </button>

      {/* Type badge */}
      <span className="book-card-type">{book.type}</span>

      {/* Cover */}
      <div className="book-card-cover">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt={book.title} loading="lazy" />
        ) : (
          <div className="book-card-cover-placeholder">
            <span className="book-icon">
              {book.type === 'epub' ? '📖' : '📄'}
            </span>
            <span className="book-title-placeholder">{book.title}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="book-card-info">
        <div className="book-card-title" title={book.title}>
          {book.title}
        </div>
        <div className="book-card-author" title={book.author}>
          {book.author}
        </div>
        {book.progress > 0 && (
          <div className="book-card-progress">
            <div
              className="book-card-progress-bar"
              style={{ width: `${book.progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
