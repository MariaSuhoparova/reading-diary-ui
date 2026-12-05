import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getServerUrl,
  setServerUrl,
  fetchBooks,
  createBook,
  updateBook,
  createNote
} from '../src/api.js';

describe('Тестирование логики работы с сервером и localStorage', () => {
    beforeEach(() => {
    const store = {};
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (key) => (key in store ? store[key] : null),
        setItem: (key, val) => { store[key] = String(val); },
        removeItem: (key) => { delete store[key]; },
        clear: () => { Object.keys(store).forEach((k) => delete store[k]); }
      },
      writable: true
    });
    vi.restoreAllMocks();
  });


  it('возвращает адрес по умолчанию, если в localStorage пусто', () => {
    expect(getServerUrl()).toBe('http://localhost:8000');
  });

  it('сохраняет адрес сервера в localStorage и убирает лишний слеш в конце', () => {
    const saved = setServerUrl('http://localhost:8080/');
    expect(saved).toBe('http://localhost:8080');
    expect(localStorage.getItem('reading_diary_server_url')).toBe('http://localhost:8080');
    expect(getServerUrl()).toBe('http://localhost:8080');
  });

  it('успешно получает список книг с сервера', async () => {
    const mockBooks = [{ id: 1, title: 'Мастер и Маргарита', author: 'М. Булгаков', status: 'finished', rating: 5 }];
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockBooks
    });

    const result = await fetchBooks('http://localhost:8000');
    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/books');
    expect(result).toEqual(mockBooks);
  });

  it('отправляет запрос на создание новой книги', async () => {
    const newBook = { title: 'Преступление и наказание', author: 'Ф. Достоевский', status: 'planned' };
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 2, ...newBook })
    });

    const result = await createBook('http://localhost:8000', newBook);
    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBook)
    });
    expect(result.id).toBe(2);
  });

  it('отправляет запрос на обновление статуса и оценки книги', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 1, status: 'finished', rating: 5 })
    });

    const result = await updateBook('http://localhost:8000', 1, { status: 'finished', rating: 5 });
    expect(fetch).toHaveBeenCalledWith('http://localhost:8000/books/1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'finished', rating: 5 })
    });
    expect(result.rating).toBe(5);
  });

  it('выбрасывает ошибку, если сервер недоступен или вернул код ошибки', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false });
    await expect(createNote('http://localhost:8000', 999, { text: 'Тест' }))
      .rejects.toThrow('Ошибка при добавлении заметки');
  });
});
