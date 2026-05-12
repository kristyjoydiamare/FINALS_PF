/**
 * PF 102 FINAL CAPSTONE: TASK MANAGER
 * Features implemented: 1-25 (Tiers 1, 2, 3, & Stretch)
 */

// --- 1. STATE MANAGEMENT ---
let tasks = [];
let categories = ['Work', 'Personal', 'Shopping', 'Health'];
let searchFilter = "";
let categoryFilter = "All";
let debounceTimer;

// --- 2. SELECTORS ---
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const categorySelect = document.getElementById('category-select');
const prioritySelect = document.getElementById('priority-select');
const filterCategory = document.getElementById('filter-category');
const searchInput = document.getElementById('search-input');
const loadingOverlay = document.getElementById('loading-overlay');
const darkModeBtn = document.getElementById('dark-mode-toggle');

// --- 3. ASYNC OPERATIONS (TIER 3) ---
async function initializeApp() {
    toggleLoading(true);
    try {
        // Feature 19: Fetch categories from Public API
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) throw new Error("Network response was not ok");
        const users = await response.json();
        
        // Use usernames as dynamic categories for demo purposes
        categories = [...categories, ...users.map(u => u.username)];
        populateCategoryDropdowns();
        
        // Feature 23: localStorage Persistence (wrapped in Promise)
        await loadFromLocalStorage();
        
        showNotification("Application ready!", "success");
    } catch (error) {
        showNotification("Error loading data: " + error.message, "danger");
    } finally {
        toggleLoading(false);
    }
}

function loadFromLocalStorage() {
    return new Promise((resolve) => {
        const saved = localStorage.getItem('proTasks');
        if (saved) tasks = JSON.parse(saved);
        renderTasks();
        resolve();
    });
}

// --- 4. CORE LOGIC ---

// Feature 1 & 7: Add Task with preventDefault
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newTask = {
        id: Date.now(),
        text: taskInput.value,
        category: categorySelect.value,
        priority: prioritySelect.value,
        completed: false,
        timeLeft: 60, // Feature 17: Countdown (starts at 60s)
        timerActive: false
    };

    tasks.push(newTask);
    saveTasks();
    taskInput.value = "";
    renderTasks();
    showNotification("Task added successfully!");
});

// Feature 4: Task Rendering Logic
function renderTasks() {
    taskList.innerHTML = "";

    const filtered = tasks.filter(t => {
        const matchesSearch = t.text.toLowerCase().includes(searchFilter.toLowerCase());
        const matchesCat = categoryFilter === "All" || t.category === categoryFilter;
        return matchesSearch && matchesCat;
    });

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} class="toggle-check">
            <span class="task-text">${task.text}</span>
            <small class="cat-tag">${task.category}</small>
            <div class="timer-section">
                <span class="timer-display">${task.timeLeft}s</span>
                <button class="timer-btn">${task.timerActive ? 'Pause' : 'Start'}</button>
            </div>
            <button class="delete-btn">Delete</button>
        `;

        // Feature 9: Task Editing (Double Click)
        li.querySelector('.task-text').addEventListener('dblclick', (e) => {
            const newText = prompt("Edit Task:", task.text);
            if (newText) {
                task.text = newText;
                saveTasks();
                renderTasks();
            }
        });

        // Feature 2, 3, 18: Event Object & Delegates
        li.addEventListener('click', handleTaskClick);

        taskList.appendChild(li);
    });

    updateStats();
}

// Feature 6: Event Object Usage
function handleTaskClick(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    const task = tasks.find(t => t.id === id);

    if (e.target.classList.contains('delete-btn')) {
        tasks = tasks.filter(t => t.id !== id);
        showNotification("Task deleted", "danger");
    } 
    else if (e.target.classList.contains('toggle-check')) {
        task.completed = !task.completed;
    }
    else if (e.target.classList.contains('timer-btn')) {
        toggleTimer(task);
    }

    saveTasks();
    renderTasks();
}

// Feature 13: Debounced Search
searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        searchFilter = e.target.value;
        renderTasks();
    }, 300);
});

// Feature 17 & 18: Timer Management
function toggleTimer(task) {
    if (task.timerActive) {
        clearInterval(task.intervalId);
        task.timerActive = false;
    } else {
        task.timerActive = true;
        task.intervalId = setInterval(() => {
            if (task.timeLeft > 0) {
                task.timeLeft--;
                renderTasks(); // Re-render to show decrement
            } else {
                clearInterval(task.intervalId);
                task.timerActive = false;
                alert(`Time is up for: ${task.text}`);
                renderTasks();
            }
        }, 1000);
    }
}

// --- 5. HELPERS ---

function updateStats() {
    document.getElementById('count-total').innerText = tasks.length;
    document.getElementById('count-pending').innerText = tasks.filter(t => !t.completed).length;
    document.getElementById('count-completed').innerText = tasks.filter(t => t.completed).length;
}

function showNotification(msg, type = "success") {
    const container = document.getElementById('notification-container');
    const note = document.createElement('div');
    note.className = `notification ${type}`;
    note.innerText = msg;
    container.appendChild(note);
    setTimeout(() => note.remove(), 3000);
}

function toggleLoading(show) {
    loadingOverlay.classList.toggle('hidden', !show);
}

function populateCategoryDropdowns() {
    const options = categories.map(c => `<option value="${c}">${c}</option>`).join('');
    categorySelect.innerHTML = options;
    filterCategory.innerHTML = `<option value="All">All Categories</option>` + options;
}

function saveTasks() {
    localStorage.setItem('proTasks', JSON.stringify(tasks));
}

// Feature 22: Dark Mode
darkModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});

// Feature 25: Export JSON
document.getElementById('export-btn').addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "tasks.json");
    downloadAnchor.click();
});

// Category Filter change
filterCategory.addEventListener('change', (e) => {
    categoryFilter = e.target.value;
    renderTasks();
});

// Start App
initializeApp();