import Dexie from 'dexie';

const db = new Dexie('LinguaReaderDB');

db.version(1).stores({
  books: 'id, title, author, type, addedAt, lastReadAt',
  highlights: 'id, bookId, createdAt',
  settings: 'key',
});

// --- Book helpers ---
export async function addBook(book) {
  return db.books.put(book);
}

export async function getBooks() {
  return db.books.orderBy('lastReadAt').reverse().toArray();
}

export async function getBook(id) {
  return db.books.get(id);
}

export async function updateBook(id, changes) {
  return db.books.update(id, changes);
}

export async function deleteBook(id) {
  await db.highlights.where('bookId').equals(id).delete();
  return db.books.delete(id);
}

// --- Highlight helpers ---
export async function addHighlight(highlight) {
  return db.highlights.put(highlight);
}

export async function getHighlightsByBook(bookId) {
  return db.highlights.where('bookId').equals(bookId).reverse().sortBy('createdAt');
}

export async function deleteHighlight(id) {
  return db.highlights.delete(id);
}

export async function getAllHighlights() {
  return db.highlights.orderBy('createdAt').reverse().toArray();
}

// --- Settings helpers ---
export async function getSetting(key, defaultValue = null) {
  const row = await db.settings.get(key);
  if (row) {
    try {
      return JSON.parse(row.value);
    } catch {
      return row.value;
    }
  }
  return defaultValue;
}

export async function setSetting(key, value) {
  return db.settings.put({ key, value: JSON.stringify(value) });
}

export default db;
