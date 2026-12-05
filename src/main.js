import {
  getServerUrl,
  setServerUrl,
  fetchBooks,
  createBook,
  updateBook,
  fetchNotes,
  createNote
} from './api.js';

const serverUrlInput = document.getElementById('serverUrlInput');
const saveServerBtn = document.getElementById('saveServerBtn');
const connectionStatus = document.getElementById('connectionStatus');
const addBookBtn = document.getElementById('addBookBtn');
const booksContainer = document.getElementById('booksContainer');

const statusLabels = {
  planned: 'В планах',
  reading: 'Читаю сейчас',
  finished: 'Прочитано'
};

serverUrlInput.value = getServerUrl();

async function renderBooks() {
  const baseUrl = getServerUrl();
  try {
    const books = await fetchBooks(baseUrl);
    connectionStatus.textContent = `Подключено к серверу: ${baseUrl}`;
    if (books.length === 0) {
      booksContainer.innerHTML = '<p>Книг пока нет. Добавьте первую книгу выше.</p>';
      return;
    }

    booksContainer.innerHTML = '';
    for (const book of books) {
      const notes = await fetchNotes(baseUrl, book.id);
      const bookDiv = document.createElement('div');
      bookDiv.className = 'book-item';

      const notesListHtml = notes.length > 0
        ? '<ul>' + notes.map(n => `<li>${n.text}${n.page ? ` (стр. ${n.page})` : ''}</li>`).join('') + '</ul>'
        : '<p><i>Заметок пока нет</i></p>';

      bookDiv.innerHTML = `
        <h3>${book.title} — ${book.author}</h3>
        <p>Статус: <b>${statusLabels[book.status] || book.status}</b> | Оценка: <b>${book.rating || 'нет'}</b></p>
        <div class="field">
          <label for="status-${book.id}">Изменить статус</label>
          <select id="status-${book.id}">
            <option value="planned" ${book.status === 'planned' ? 'selected' : ''}>В планах</option>
            <option value="reading" ${book.status === 'reading' ? 'selected' : ''}>Читаю сейчас</option>
            <option value="finished" ${book.status === 'finished' ? 'selected' : ''}>Прочитано</option>
          </select>
        </div>
        <div class="field">
          <label for="rating-${book.id}">Изменить оценку (1–5)</label>
          <input type="number" id="rating-${book.id}" min="1" max="5" value="${book.rating || ''}" />
        </div>
        <button data-update-id="${book.id}">Сохранить изменения</button>
        <h4>Заметки к книге</h4>
        ${notesListHtml}
        <div class="field">
          <label for="note-text-${book.id}">Новая заметка или цитата</label>
          <input type="text" id="note-text-${book.id}" />
        </div>
        <div class="field">
          <label for="note-page-${book.id}">Номер страницы</label>
          <input type="number" id="note-page-${book.id}" min="1" />
        </div>
        <button data-note-id="${book.id}">Добавить заметку</button>
      `;
      booksContainer.appendChild(bookDiv);
    }

    document.querySelectorAll('button[data-update-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-update-id');
        const newStatus = document.getElementById(`status-${id}`).value;
        const ratingVal = document.getElementById(`rating-${id}`).value;
        await updateBook(baseUrl, id, {
          status: newStatus,
          rating: ratingVal ? Number(ratingVal) : null
        });
        await renderBooks();
      });
    });

    document.querySelectorAll('button[data-note-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-note-id');
        const text = document.getElementById(`note-text-${id}`).value.trim();
        const pageVal = document.getElementById(`note-page-${id}`).value;
        if (!text) return;
        await createNote(baseUrl, id, {
          text,
          page: pageVal ? Number(pageVal) : null
        });
        await renderBooks();
      });
    });
  } catch {
    connectionStatus.textContent = `Не удалось подключиться к серверу (${baseUrl}). Проверьте, запущен ли контейнер.`;
    booksContainer.innerHTML = '<p>Нет связи с сервером.</p>';
  }
}

saveServerBtn.addEventListener('click', async () => {
  const raw = serverUrlInput.value.trim();
  if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
    connectionStatus.textContent = 'Ошибка: адрес сервера должен начинаться с http:// или https://';
    return;
  }
  const newUrl = setServerUrl(raw);
  serverUrlInput.value = newUrl;
  connectionStatus.textContent = 'Проверка подключения...';
  await renderBooks();
});


addBookBtn.addEventListener('click', async () => {
  const title = document.getElementById('bookTitleInput').value.trim();
  const author = document.getElementById('bookAuthorInput').value.trim();
  const status = document.getElementById('bookStatusSelect').value;
  const ratingVal = document.getElementById('bookRatingInput').value;

  if (!title || !author) return;

  await createBook(getServerUrl(), {
    title,
    author,
    status,
    rating: ratingVal ? Number(ratingVal) : null
  });

  document.getElementById('bookTitleInput').value = '';
  document.getElementById('bookAuthorInput').value = '';
  document.getElementById('bookRatingInput').value = '';
  await renderBooks();
});

renderBooks();
