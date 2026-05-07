// ===== Storage Manager =====
const StorageManager = {
    KEYS: {
        TASKS: 'dashboard_tasks',
        LINKS: 'dashboard_links',
        USER_NAME: 'dashboard_userName',
        THEME: 'dashboard_theme',
        SORT_ORDER: 'dashboard_sortOrder'
    },

    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    },

    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Error reading from storage:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error writing to storage:', e);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Error removing from storage:', e);
        }
    }
};

// ===== Clock Display =====
const ClockDisplay = {
    intervalId: null,

    init() {
        this.updateTime();
        this.intervalId = setInterval(() => this.updateTime(), 1000);
    },

    updateTime() {
        const now = new Date();
        const timeString = this.formatTime(now);
        document.getElementById('time-display').textContent = timeString;
    },

    formatTime(date) {
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 should be 12
        
        const minutesStr = minutes < 10 ? '0' + minutes : minutes;
        const secondsStr = seconds < 10 ? '0' + seconds : seconds;
        
        return `${hours}:${minutesStr}:${secondsStr} ${ampm}`;
    }
};

// ===== Task Manager =====
const TaskManager = {
    tasks: [],
    currentSort: 'newest',

    init() {
        this.loadTasks();
        this.loadSortOrder();
        this.sortTasks(this.currentSort);
    },

    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    loadTasks() {
        const saved = StorageManager.get(StorageManager.KEYS.TASKS);
        this.tasks = saved || [];
    },

    saveTasks() {
        StorageManager.set(StorageManager.KEYS.TASKS, this.tasks);
    },

    loadSortOrder() {
        const saved = StorageManager.get(StorageManager.KEYS.SORT_ORDER);
        this.currentSort = saved || 'newest';
    },

    saveSortOrder() {
        StorageManager.set(StorageManager.KEYS.SORT_ORDER, this.currentSort);
    },

    addTask(description) {
        const trimmed = description.trim();
        
        if (!trimmed) {
            return { success: false, error: 'Task cannot be empty' };
        }
        
        if (trimmed.length > 500) {
            return { success: false, error: 'Task is too long (max 500 characters)' };
        }
        
        if (this.isDuplicate(trimmed)) {
            return { success: false, error: 'This task already exists' };
        }
        
        const task = {
            id: this.generateId(),
            description: trimmed,
            completed: false,
            createdAt: Date.now()
        };
        
        this.tasks.push(task);
        this.sortTasks(this.currentSort);
        this.saveTasks();
        
        return { success: true, task };
    },

    isDuplicate(description) {
        const normalized = description.toLowerCase().trim();
        return this.tasks.some(task => 
            task.description.toLowerCase().trim() === normalized
        );
    },

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
        }
    },

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
    },

    getTasks() {
        return this.tasks;
    },

    sortTasks(sortType) {
        this.currentSort = sortType;
        this.saveSortOrder();
        
        switch (sortType) {
            case 'alpha-asc':
                this.tasks.sort((a, b) => 
                    a.description.toLowerCase().localeCompare(b.description.toLowerCase())
                );
                break;
            case 'alpha-desc':
                this.tasks.sort((a, b) => 
                    b.description.toLowerCase().localeCompare(a.description.toLowerCase())
                );
                break;
            case 'newest':
                this.tasks.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                this.tasks.sort((a, b) => a.createdAt - b.createdAt);
                break;
        }
    }
};

// ===== Timer Manager =====
const TimerManager = {
    duration: 25 * 60, // 25 minutes in seconds
    remaining: 25 * 60,
    state: 'idle', // 'idle', 'running', 'paused'
    intervalId: null,

    init() {
        this.updateDisplay();
    },

    setDuration(minutes) {
        if (minutes < 1 || minutes > 120 || isNaN(minutes)) {
            return false;
        }
        this.duration = minutes * 60;
        this.remaining = this.duration;
        this.updateDisplay();
        return true;
    },

    start() {
        if (this.state === 'running') return;
        
        this.state = 'running';
        this.hideNotification();
        this.intervalId = setInterval(() => this.tick(), 1000);
    },

    pause() {
        if (this.state !== 'running') return;
        
        this.state = 'paused';
        clearInterval(this.intervalId);
        this.intervalId = null;
    },

    reset() {
        this.state = 'idle';
        clearInterval(this.intervalId);
        this.intervalId = null;
        this.remaining = this.duration;
        this.updateDisplay();
        this.hideNotification();
        document.getElementById('timer-display').classList.remove('completed');
    },

    tick() {
        if (this.remaining > 0) {
            this.remaining--;
            this.updateDisplay();
        } else {
            this.onComplete();
        }
    },

    onComplete() {
        this.state = 'idle';
        clearInterval(this.intervalId);
        this.intervalId = null;
        this.showNotification();
        document.getElementById('timer-display').classList.add('completed');
    },

    updateDisplay() {
        const timeString = this.formatTime(this.remaining);
        document.getElementById('timer-display').textContent = timeString;
    },

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    },

    showNotification() {
        document.getElementById('timer-notification').classList.remove('hidden');
    },

    hideNotification() {
        document.getElementById('timer-notification').classList.add('hidden');
    }
};

// ===== Link Manager =====
const LinkManager = {
    links: [],

    init() {
        this.loadLinks();
    },

    loadLinks() {
        const saved = StorageManager.get(StorageManager.KEYS.LINKS);
        this.links = saved || [];
    },

    saveLinks() {
        StorageManager.set(StorageManager.KEYS.LINKS, this.links);
    },

    addLink(name, domain) {
        const trimmedName = name.trim();
        const trimmedDomain = domain.trim();
        
        if (!trimmedName || !trimmedDomain) {
            return { success: false, error: 'Name and domain cannot be empty' };
        }
        
        if (trimmedName.length > 50) {
            return { success: false, error: 'Name is too long (max 50 characters)' };
        }
        
        if (trimmedDomain.length > 200) {
            return { success: false, error: 'Domain is too long (max 200 characters)' };
        }
        
        // Basic validation to prevent javascript: URLs
        if (trimmedDomain.toLowerCase().startsWith('javascript:')) {
            return { success: false, error: 'Invalid domain' };
        }
        
        const link = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: trimmedName,
            domain: this.formatDomain(trimmedDomain)
        };
        
        this.links.push(link);
        this.saveLinks();
        
        return { success: true, link };
    },

    deleteLink(linkId) {
        this.links = this.links.filter(l => l.id !== linkId);
        this.saveLinks();
    },

    formatDomain(domain) {
        // Remove protocol if present
        return domain.replace(/^https?:\/\//, '').replace(/^www\./, '');
    },

    formatURL(domain) {
        // Add https:// if no protocol present
        if (!domain.match(/^https?:\/\//)) {
            return `https://${domain}`;
        }
        return domain;
    },

    getLinks() {
        return this.links;
    }
};

// ===== Greeting Manager =====
const GreetingManager = {
    userName: null,

    init() {
        this.loadUserName();
        this.updateGreeting();
    },

    loadUserName() {
        this.userName = StorageManager.get(StorageManager.KEYS.USER_NAME);
    },

    setUserName(name) {
        const trimmed = name.trim();
        this.userName = trimmed || null;
        StorageManager.set(StorageManager.KEYS.USER_NAME, this.userName);
        this.updateGreeting();
    },

    getUserName() {
        return this.userName;
    },

    getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            return 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            return 'Good afternoon';
        } else if (hour >= 17 && hour < 21) {
            return 'Good evening';
        } else {
            return 'Good night';
        }
    },

    getGreeting() {
        const timeOfDay = this.getTimeOfDay();
        if (this.userName) {
            return `${timeOfDay}, ${this.userName}!`;
        }
        return `${timeOfDay}!`;
    },

    updateGreeting() {
        document.getElementById('greeting-text').textContent = this.getGreeting();
    }
};

// ===== Theme Manager =====
const ThemeManager = {
    currentTheme: 'light',

    init() {
        this.loadTheme();
        this.applyTheme(this.currentTheme);
    },

    loadTheme() {
        const saved = StorageManager.get(StorageManager.KEYS.THEME);
        this.currentTheme = saved || 'light';
    },

    saveTheme() {
        StorageManager.set(StorageManager.KEYS.THEME, this.currentTheme);
    },

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        this.saveTheme();
    },

    applyTheme(theme) {
        document.body.classList.remove('light-theme', 'dark-theme');
        document.body.classList.add(`${theme}-theme`);
        
        // Update theme button icon
        const icon = document.querySelector('.theme-icon');
        icon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
};

// ===== UI Controller =====
const UIController = {
    init() {
        this.bindEvents();
        this.renderTasks();
        this.renderLinks();
        this.updateSortSelect();
        
        // Update greeting every minute to keep time of day current
        setInterval(() => GreetingManager.updateGreeting(), 60000);
    },

    bindEvents() {
        // Task events
        document.getElementById('add-task-btn').addEventListener('click', () => this.handleAddTask());
        document.getElementById('task-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddTask();
        });
        document.getElementById('task-list').addEventListener('click', (e) => this.handleTaskListClick(e));
        document.getElementById('sort-select').addEventListener('change', (e) => this.handleSortChange(e));
        
        // Timer events
        document.getElementById('timer-input').addEventListener('change', (e) => this.handleTimerDurationChange(e));
        document.getElementById('timer-start').addEventListener('click', () => this.handleTimerStart());
        document.getElementById('timer-pause').addEventListener('click', () => this.handleTimerPause());
        document.getElementById('timer-reset').addEventListener('click', () => this.handleTimerReset());
        
        // Link events
        document.getElementById('add-link-btn').addEventListener('click', () => this.handleAddLink());
        document.getElementById('link-name-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddLink();
        });
        document.getElementById('link-domain-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddLink();
        });
        document.getElementById('links-list').addEventListener('click', (e) => this.handleLinkClick(e));
        
        // Greeting events
        document.getElementById('save-name-btn').addEventListener('click', () => this.handleSaveName());
        document.getElementById('name-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSaveName();
        });
        
        // Theme events
        document.getElementById('theme-btn').addEventListener('click', () => this.handleThemeToggle());
    },

    // Task UI methods
    handleAddTask() {
        const input = document.getElementById('task-input');
        const description = input.value;
        
        const result = TaskManager.addTask(description);
        
        if (result.success) {
            input.value = '';
            this.hideDuplicateMessage();
            this.renderTasks();
        } else {
            this.showDuplicateMessage(result.error);
        }
    },

    handleTaskListClick(e) {
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        
        const taskId = taskItem.dataset.taskId;
        
        if (e.target.classList.contains('task-checkbox')) {
            TaskManager.toggleTask(taskId);
            this.renderTasks();
        } else if (e.target.classList.contains('delete-btn')) {
            TaskManager.deleteTask(taskId);
            this.renderTasks();
        }
    },

    handleSortChange(e) {
        const sortType = e.target.value;
        TaskManager.sortTasks(sortType);
        this.renderTasks();
    },

    renderTasks() {
        const taskList = document.getElementById('task-list');
        const tasks = TaskManager.getTasks();
        
        if (tasks.length === 0) {
            taskList.innerHTML = '<li style="text-align: center; opacity: 0.5; padding: 1rem;">No tasks yet</li>';
            return;
        }
        
        taskList.innerHTML = tasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}" role="listitem">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}">
                <span class="task-text">${this.escapeHtml(task.description)}</span>
                <button class="delete-btn" aria-label="Delete task">×</button>
            </li>
        `).join('');
    },

    showDuplicateMessage(message) {
        const messageEl = document.getElementById('duplicate-message');
        messageEl.textContent = message;
        messageEl.classList.remove('hidden');
        
        setTimeout(() => this.hideDuplicateMessage(), 3000);
    },

    hideDuplicateMessage() {
        document.getElementById('duplicate-message').classList.add('hidden');
    },

    updateSortSelect() {
        document.getElementById('sort-select').value = TaskManager.currentSort;
    },

    // Timer UI methods
    handleTimerDurationChange(e) {
        const minutes = parseInt(e.target.value);
        if (!TimerManager.setDuration(minutes)) {
            e.target.value = 25;
            TimerManager.setDuration(25);
        }
    },

    handleTimerStart() {
        TimerManager.start();
    },

    handleTimerPause() {
        TimerManager.pause();
    },

    handleTimerReset() {
        TimerManager.reset();
    },

    // Link UI methods
    handleAddLink() {
        const nameInput = document.getElementById('link-name-input');
        const domainInput = document.getElementById('link-domain-input');
        
        const result = LinkManager.addLink(nameInput.value, domainInput.value);
        
        if (result.success) {
            nameInput.value = '';
            domainInput.value = '';
            this.hideLinkError();
            this.renderLinks();
        } else {
            this.showLinkError(result.error);
        }
    },

    handleLinkClick(e) {
        e.preventDefault();
        
        if (e.target.classList.contains('link-delete-btn')) {
            const linkItem = e.target.closest('.link-item');
            const linkId = linkItem.dataset.linkId;
            LinkManager.deleteLink(linkId);
            this.renderLinks();
        } else {
            const linkItem = e.target.closest('.link-item');
            if (linkItem && linkItem.dataset.url) {
                window.open(linkItem.dataset.url, '_blank');
            }
        }
    },

    renderLinks() {
        const linksList = document.getElementById('links-list');
        const links = LinkManager.getLinks();
        
        if (links.length === 0) {
            linksList.innerHTML = '<li style="text-align: center; opacity: 0.5; padding: 1rem; grid-column: 1 / -1;">No links yet</li>';
            return;
        }
        
        linksList.innerHTML = links.map(link => `
            <li class="link-item" data-link-id="${link.id}" data-url="${LinkManager.formatURL(link.domain)}" role="listitem">
                <button class="link-delete-btn" aria-label="Delete link">×</button>
                <div class="link-name">${this.escapeHtml(link.name)}</div>
                <div class="link-domain">${this.escapeHtml(link.domain)}</div>
            </li>
        `).join('');
    },

    showLinkError(message) {
        const messageEl = document.getElementById('link-error-message');
        messageEl.textContent = message;
        messageEl.classList.remove('hidden');
        
        setTimeout(() => this.hideLinkError(), 3000);
    },

    hideLinkError() {
        document.getElementById('link-error-message').classList.add('hidden');
    },

    // Greeting UI methods
    handleSaveName() {
        const input = document.getElementById('name-input');
        GreetingManager.setUserName(input.value);
        input.value = '';
    },

    // Theme UI methods
    handleThemeToggle() {
        ThemeManager.toggleTheme();
    },

    // Utility methods
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// ===== Application Initialization =====
const App = {
    init() {
        // Check storage availability
        if (!StorageManager.isAvailable()) {
            document.getElementById('storage-error').classList.remove('hidden');
        }
        
        // Initialize all components
        ThemeManager.init();
        ClockDisplay.init();
        GreetingManager.init();
        TaskManager.init();
        TimerManager.init();
        LinkManager.init();
        UIController.init();
    }
};

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
