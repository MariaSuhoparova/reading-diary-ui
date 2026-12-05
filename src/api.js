const STORAGE_KEY = 'reading_diary_server_url';
const DEFAULT_URL = 'http://localhost:8000';

export function getServerUrl() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? saved : DEFAULT_URL;
}

export function setServerUrl(url) {
  const cleaned = url.trim().replace(/\/+$/, '');
  localStorage.setItem(STORAGE_KEY, cleaned);
  return cleaned;
}

export async function fetchBooks(baseUrl) {
  const response = await fetch(`${baseUrl}/books`);
  if (!response.ok) {
    throw new Error('Ошибка при загрузке списка книг');
  }
  return response.json();
}

export async function createBook(baseUrl, bookData) {
  const response = await fetch(`${baseUrl}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookData)
  });
  if (!response.ok) {
    throw new Error('Ошибка при добавлении книги');
  }
  return response.json();
}

export async function updateBook(baseUrl, bookId, updateData) {
  const response = await fetch(`${baseUrl}/books/${bookId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updateData)
  });
  if (!response.ok) {
    throw new Error('Ошибка при обновлении книги');
  }
  return response.json();
}

export async function fetchNotes(baseUrl, bookId) {
  const response = await fetch(`${baseUrl}/books/${bookId}/notes`);
  if (!response.ok) {
    throw new Error('Ошибка при загрузке заметок');
  }
  return response.json();
}

export async function createNote(baseUrl, bookId, noteData) {
  const response = await fetch(`${baseUrl}/books/${bookId}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(noteData)
  });
  if (!response.ok) {
    throw new Error('Ошибка при добавлении заметки');
  }
  return response.json();
}
