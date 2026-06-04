// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const taskS = document.getElementById('taskS');

// Local Storage Key
const STORAGE_KEY = 'todoTasks';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    initTheme();
    taskInput.focus();
});

// Add new task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        taskInput.style.borderColor = '#ef4444';
        taskInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
        setTimeout(() => {
            taskInput.style.borderColor = '#e5e7eb';
            taskInput.style.boxShadow = 'none';
        }, 1500);
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    // Add to storage and render
    let tasks = getTasks();
    tasks.push(task);
    saveTasks(tasks);
    renderTasks();

    // Clear input with animation
    taskInput.value = '';
    taskInput.focus();
}

// Edit task
function editTask(id) {
    let tasks = getTasks();
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    const newText = prompt('Edit your task:', task.text);

    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks(tasks);
        renderTasks();
    }
}

// Delete task
function deleteTask(id) {
    const taskElement = document.getElementById(`task-${id}`);
    if (taskElement) {
        taskElement.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            let tasks = getTasks();
            tasks = tasks.filter(t => t.id !== id);
            saveTasks(tasks);
            renderTasks();
        }, 300);
    }
}

// Add fade out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(20px);
        }
    }
`;
document.head.appendChild(style);

// Get tasks from local storage
function getTasks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Save tasks to local storage
function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Load and render all tasks
function loadTasks() {
    const tasks = getTasks();
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        emptyState.classList.add('show');
        taskCount.textContent = '0';
        taskS.textContent = 's';
    } else {
        emptyState.classList.remove('show');
        tasks.forEach(task => renderTask(task));
        updateTaskCount();
    }
}

// Render a single task
function renderTask(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task';
    taskDiv.id = `task-${task.id}`;
    taskDiv.innerHTML = `
        <span>${escapeHtml(task.text)}</span>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(${task.id})" title="Edit task">✎ Edit</button>
            <button class="btn-delete" onclick="deleteTask(${task.id})" title="Delete task">✕ Delete</button>
        </div>
    `;
    taskList.appendChild(taskDiv);
}

// Update task counter
function updateTaskCount() {
    const tasks = getTasks();
    const count = tasks.length;
    taskCount.textContent = count;
    taskS.textContent = count === 1 ? '' : 's';
}

// Render all tasks
function renderTasks() {
    loadTasks();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Theme support
function initTheme() {
    const savedTheme = localStorage.getItem('taskflow-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('taskflow-theme', nextTheme);
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.textContent = nextTheme === 'dark' ? '☀️' : '🌙';
    }
}
