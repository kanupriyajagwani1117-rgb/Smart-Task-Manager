// 1. STATE MANAGEMENT
let tasks = JSON.parse(localStorage.getItem('kanban-tasks')) || [];
let isDarkMode = true;

window.onload = () => {
    renderTasks();
};

function saveTasks() {
    localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
}

// 2. TASK OPERATIONS
function createTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('priorityInput').value;
    
    if (!input.value.trim()) return;

    const newTask = {
        id: 'id-' + Date.now(),
        title: input.value,
        status: 'todo',
        priority: priority,
        date: new Date().toLocaleDateString()
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    input.value = '';
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function updateStatus(id, newStatus) {
    tasks = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);
    saveTasks();
    renderTasks();
}

function editTask(id) {
    const cardTitle = document.querySelector(`[data-id="${id}"] h3`);
    const originalText = cardTitle.innerText;
    
    const input = document.createElement('input');
    input.className = 'edit-input';
    input.value = originalText;
    
    cardTitle.replaceWith(input);
    input.focus();

    input.onblur = () => {
        const newTitle = input.value.trim() || originalText;
        tasks = tasks.map(t => t.id === id ? {...t, title: newTitle} : t);
        saveTasks();
        renderTasks();
    };

    input.onkeydown = (e) => {
        if(e.key === 'Enter') input.blur();
    };
}

function clearCompleted() {
    tasks = tasks.filter(t => t.status !== 'done');
    saveTasks();
    renderTasks();
}

// 3. THEME & SEARCH
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('light-mode');
    document.getElementById('theme-toggle').innerText = isDarkMode ? "🌙 Mode" : "☀️ Mode";
}

function filterTasks() {
    const query = document.getElementById('searchBar').value.toLowerCase();
    document.querySelectorAll('.card').forEach(card => {
        const text = card.querySelector('h3').innerText.toLowerCase();
        card.style.display = text.includes(query) ? 'block' : 'none';
    });
}

// 4. RENDERING
function renderTasks() {
    const lists = {
        todo: document.getElementById('list-todo'),
        inprogress: document.getElementById('list-inprogress'),
        done: document.getElementById('list-done')
    };

    if (!lists.todo) return;

    Object.values(lists).forEach(list => list.innerHTML = '');

    tasks.forEach(task => {
        const card = document.createElement('div');
        card.className = `card ${task.status}`;
        card.setAttribute('data-id', task.id);
        card.id = task.id;
        card.draggable = true;
        card.ondragstart = drag;

        let actionButton = '';
        if (task.status === 'todo') {
            actionButton = `<button class="btn-move" onclick="updateStatus('${task.id}', 'inprogress')">Start →</button>`;
        } else if (task.status === 'inprogress') {
            actionButton = `<button class="btn-move" onclick="updateStatus('${task.id}', 'done')">Finish ✓</button>`;
        } else {
            actionButton = `<button class="btn-delete" onclick="deleteTask('${task.id}')">Delete</button>`;
        }

        card.innerHTML = `
            <span class="priority-tag p-${task.priority || 'low'}">${task.priority || 'low'}</span>
            <h3 onclick="editTask('${task.id}')">${task.title}</h3>
            <div class="card-footer">
                <span style="color:var(--text-dim); font-size:0.65rem;">${task.date}</span>
                ${actionButton}
            </div>
        `;
        lists[task.status].appendChild(card);
    });

    updateProgress();
}

function updateProgress() {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const percentage = total === 0 ? 0 : Math.round((done / total) * 100);
    
    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-percent');
    if(fill && text) {
        fill.style.width = percentage + '%';
        text.innerText = percentage + '%';
    }
}

// 5. DRAG & DROP
function allowDrop(ev) { ev.preventDefault(); }
function drag(ev) { ev.dataTransfer.setData("text", ev.target.id); }

function dragEnter(ev) { 
    if(ev.currentTarget.classList.contains('column')) ev.currentTarget.classList.add('drag-over'); 
}

function dragLeave(ev) { 
    if(ev.currentTarget.classList.contains('column')) ev.currentTarget.classList.remove('drag-over'); 
}

function drop(ev) {
    ev.preventDefault();
    const id = ev.dataTransfer.getData("text");
    let target = ev.target;
    while (target && !target.classList.contains('column')) {
        target = target.parentElement;
    }
    if (target) {
        target.classList.remove('drag-over');
        updateStatus(id, target.id);
    }
}