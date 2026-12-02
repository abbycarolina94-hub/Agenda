// Guarda la agenda localmente para conservarla al volver a abrir la página.
const STORAGE_KEY = 'agenda-events-v1';
const form = document.querySelector('#event-form');
const titleInput = document.querySelector('#event-title');
const eventList = document.querySelector('#event-list');
const eventCount = document.querySelector('#event-count');

const today = new Date();
document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('es', {
  weekday: 'long', day: 'numeric', month: 'long'
}).format(today);

function readEvents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let events = readEvents();

function saveEvents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    // La agenda sigue disponible durante esta sesión si el navegador bloquea el almacenamiento.
  }
}

function createIconButton(className, label, title, icon) {
  const button = document.createElement('button');
  button.className = `icon-button ${className}`;
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = title;
  button.innerHTML = icon;
  return button;
}

function startEditing(card, event) {
  const info = card.querySelector('.event-info');
  const editButton = card.querySelector('.edit-button');
  const deleteButton = card.querySelector('.delete-button');
  const input = document.createElement('input');
  input.className = 'edit-input';
  input.type = 'text';
  input.maxLength = 80;
  input.value = event.title;
  input.setAttribute('aria-label', 'Editar nombre del evento');

  const saveButton = createIconButton(
    'save-button',
    'Guardar cambios',
    'Guardar cambios',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>'
  );
  const saveChanges = () => {
    const title = input.value.trim();
    if (!title) {
      input.setCustomValidity('Escribe un nombre para el evento.');
      input.reportValidity();
      input.focus();
      return;
    }
    event.title = title;
    saveEvents();
    renderEvents();
  };

  info.replaceChildren(input);
  editButton.replaceWith(saveButton);
  deleteButton.hidden = true;
  input.focus();
  input.select();
  saveButton.addEventListener('click', saveChanges);
  input.addEventListener('input', () => input.setCustomValidity(''));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveChanges();
    } else if (e.key === 'Escape') {
      renderEvents();
    }
  });
}

function renderEvents() {
  eventList.replaceChildren();
  eventCount.textContent = String(events.length);

  if (events.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const icon = document.createElement('span');
    icon.className = 'empty-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '✳';
    const heading = document.createElement('strong');
    heading.textContent = 'Tu agenda está lista';
    const message = document.createElement('p');
    message.textContent = 'Cuando agregues un evento, aparecerá aquí.';
    empty.append(icon, heading, message);
    eventList.append(empty);
    return;
  }

  for (const event of events) {
    const card = document.createElement('article');
    card.className = 'event-card';
    const info = document.createElement('div');
    info.className = 'event-info';
    const heading = document.createElement('h3');
    heading.textContent = event.title;
    info.append(heading);

    const editButton = createIconButton(
      'edit-button',
      `Editar ${event.title}`,
      'Editar evento',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>'
    );
    editButton.addEventListener('click', () => startEditing(card, event));

    const deleteButton = createIconButton(
      'delete-button',
      `Eliminar ${event.title}`,
      'Eliminar evento',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>'
    );
    deleteButton.addEventListener('click', () => {
      events = events.filter(item => item.id !== event.id);
      saveEvents();
      renderEvents();
    });

    card.append(info, editButton, deleteButton);
    eventList.append(card);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity('Escribe un nombre para el evento.');
    titleInput.reportValidity();
    titleInput.focus();
    return;
  }
  titleInput.setCustomValidity('');
  events.push({
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title
  });
  saveEvents();
  renderEvents();
  form.reset();
  titleInput.focus();
});

titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));
renderEvents();
