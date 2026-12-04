// ключи
const LIST_KEY = 'reading_list'; // книги
const FILTER_KEY = 'reading_filter'; // фильтр
const DRAFT_KEY = 'reading_draft'; // черновик (sessionStorage)

let items = []; // [{id, title, done}]
let filter = 'all'; // 'all' / 'todo' / 'done'

const form = document.getElementById('form');
const input = document.getElementById('input');
const listEl = document.getElementById('list');
const emptyEl = document.getElementById('empty');
const warningEl = document.getElementById('warning');
const filtersEl = document.getElementById('filters');


// cохранение списка в localStorage
function saveList() {
    try {
        localStorage.setItem(LIST_KEY, JSON.stringify(items));
        warningEl.textContent = '';
    } catch (e) {
        warningEl.textContent = 'Не удалось сохранить список';
    }
}

function render() {
    listEl.innerHTML = '';
    
    // отфильтрованные книги
    const visible = items.filter(it =>
        filter === 'all' ? true : filter === 'done' ? it.done : !it.done
    );
    
    emptyEl.hidden = visible.length !== 0; // когда нет книг

    // активный фильтр
    [...filtersEl.children].forEach(btn =>
        btn.classList.toggle('active', btn.dataset.filter === filter)
    );
    
    // список
    for (const it of visible) {
        const li = document.createElement('li');
        if (it.done) li.classList.add('done');
        
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'toggle-btn';
        toggleBtn.textContent = it.done ? 'Отметить к прочтению' : 'Отметить прочитанным';
        toggleBtn.onclick = () => {
            it.done = !it.done;
            saveList();
            render();
        };
        
        const span = document.createElement('span');
        span.className = 'title';
        span.textContent = it.title; // безопасный вывод
        
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'delete-btn';
        del.textContent = 'Удалить';
        // удаление книги
        del.onclick = () => {
            items = items.filter(x => x.id !== it.id); // выбор всех item, кроме того id, который удаляем
            saveList();
            render();
        };
        
        li.append(span, toggleBtn, del);
        listEl.append(li);
    }
}

// добавление книги
form.addEventListener('submit', e => {
    e.preventDefault();
    
    // удалить пробелы по краям, отклонение пустого ввода
    const title = input.value.trim();
    if (title === '') {
        warningEl.textContent = 'Название не должно быть пустым';
        return;
    }

    items.push({ id: Date.now(), title, done: false });
    warningEl.textContent = '';
    saveList();
    render();

    // очистка поля и удаление черновика
    input.value = '';
    sessionStorage.removeItem(DRAFT_KEY);
});

// переключение фильтра
filtersEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn)
        return;
    filter = btn.dataset.filter;

    // сохранение фильтра
    try {
        localStorage.setItem(FILTER_KEY, filter);
        warningEl.textContent = '';
    } catch (e) {
        warningEl.textContent = 'Не удалось сохранить фильтр';
    }
    
    render();
});

// черновик в sessionStorage
input.addEventListener('input', () => {
    sessionStorage.setItem(DRAFT_KEY, input.value);
});

// список
try {
    const raw = localStorage.getItem(LIST_KEY);
    if (raw !== null) {
        const parsed = JSON.parse(raw);
        // проверка на то, что это массив и у каждой книги корректные поля
        if ((!Array.isArray(parsed)) || (!parsed.every(it =>
            it && typeof it.id === 'number' &&
            typeof it.title === 'string' && it.title.trim() !== '' &&
            typeof it.done === 'boolean'
        ))) {
            // предупреждение о повреждённом списке и пустой массив
            warningEl.textContent = 'Сохранённый список повреждён';
            items = [];
        } else {
            items = parsed;
            warningEl.textContent = '';
        }
    }
} catch (e) {
    warningEl.textContent = 'Ошибка чтения списка';
    items = [];
}

// Фильтр
try {
    const f = localStorage.getItem(FILTER_KEY);
    if (f === 'all' || f === 'todo' || f === 'done') filter = f;
} catch (e) {
    // остаётся 'all'
}

// восстанавление черновика (только в этой вкладке)
const draft = sessionStorage.getItem(DRAFT_KEY);
if (draft !== null)
    input.value = draft;
render();