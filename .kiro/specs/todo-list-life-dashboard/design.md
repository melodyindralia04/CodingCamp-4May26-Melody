# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a single-page web application built with vanilla JavaScript, HTML, and CSS. It provides users with a unified interface for time awareness, task management, focus sessions, and quick website access. All data is persisted client-side using the browser's Local Storage API, making the application fully functional without a backend server.

### Core Components

1. **Clock Display**: Real-time clock showing current time in 12-hour format
2. **To-Do List Manager**: Task creation, completion tracking, deletion, and sorting
3. **Focus Timer**: Configurable countdown timer with start/pause/reset controls
4. **Quick Links Panel**: Customizable website shortcuts with simple domain entry
5. **Personalization**: User greeting with name persistence
6. **Theme System**: Light/dark mode toggle with preference persistence

### Design Principles

- **Simplicity**: Vanilla JavaScript only, no frameworks or build tools
- **Performance**: Fast interactions (<100ms response time)
- **Persistence**: All user data saved to Local Storage automatically
- **Accessibility**: Readable fonts, clear visual feedback, keyboard navigation support
- **Compatibility**: Support for modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

## Architecture

### Application Structure

```
┌─────────────────────────────────────────┐
│           index.html (View)             │
│  ┌───────────┐ ┌──────────┐ ┌────────┐ │
│  │   Clock   │ │ Greeting │ │ Theme  │ │
│  └───────────┘ └──────────┘ └────────┘ │
│  ┌─────────────────────────────────────┐│
│  │         To-Do List                  ││
│  │  ┌─────────┐ ┌──────────────────┐  ││
│  │  │ Add Task│ │  Sort Controls   │  ││
│  │  └─────────┘ └──────────────────┘  ││
│  │  ┌─────────────────────────────────┐││
│  │  │      Task List Items            │││
│  │  └─────────────────────────────────┘││
│  └─────────────────────────────────────┘│
│  ┌─────────────┐ ┌───────────────────┐ │
│  │Focus Timer  │ │   Quick Links     │ │
│  └─────────────┘ └───────────────────┘ │
└─────────────────────────────────────────┘
           │                    │
           ▼                    ▼
    ┌─────────────┐      ┌──────────────┐
    │  script.js  │      │  style.css   │
    │ (Controller)│      │   (Styles)   │
    └─────────────┘      └──────────────┘
           │
           ▼
    ┌─────────────┐
    │Local Storage│
    │   (Model)   │
    └─────────────┘
```

### Module Organization

The application follows a modular structure within a single JavaScript file:

```javascript
// Data Layer
const StorageManager = {
  // Handles all Local Storage operations
  // Provides get/set/clear methods for each data type
}

// Business Logic Layer
const TaskManager = {
  // Task CRUD operations
  // Duplicate detection
  // Sorting logic
}

const TimerManager = {
  // Timer state management
  // Countdown logic
  // Notification handling
}

const LinkManager = {
  // Link CRUD operations
  // URL formatting and validation
}

const ThemeManager = {
  // Theme switching logic
  // CSS class management
}

// UI Layer
const UIController = {
  // DOM manipulation
  // Event binding
  // Display updates
}

// Application Initialization
const App = {
  // Initialization sequence
  // Component coordination
}
```

### Data Flow

1. **User Action** → Event listener in UIController
2. **UIController** → Calls appropriate manager (TaskManager, TimerManager, etc.)
3. **Manager** → Updates internal state and calls StorageManager
4. **StorageManager** → Persists data to Local Storage
5. **Manager** → Returns result to UIController
6. **UIController** → Updates DOM to reflect changes

### State Management

Each component maintains its state independently:

- **Tasks**: Array of task objects stored in Local Storage
- **Links**: Array of link objects stored in Local Storage
- **Timer**: Current state (running/paused), remaining time (in-memory only)
- **User Name**: String stored in Local Storage
- **Theme**: String ('light' or 'dark') stored in Local Storage
- **Sort Order**: String stored in Local Storage

## Components and Interfaces

### 1. Clock Display Component

**Responsibility**: Display and update current time

**Interface**:
```javascript
ClockDisplay = {
  init(): void
  // Initializes clock, starts update interval
  
  updateTime(): void
  // Updates DOM with current time in 12-hour format
  
  formatTime(date: Date): string
  // Returns formatted time string "HH:MM AM/PM"
}
```

**DOM Structure**:
```html
<div id="clock-display" class="clock">
  <span id="time-display">12:00 PM</span>
</div>
```

### 2. To-Do List Component

**Responsibility**: Manage task creation, display, completion, deletion, and sorting

**Interface**:
```javascript
TaskManager = {
  tasks: Task[]
  currentSort: string
  
  addTask(description: string): Result<Task, Error>
  // Adds task if not duplicate, returns success or error
  
  toggleTask(taskId: string): void
  // Toggles completion status
  
  deleteTask(taskId: string): void
  // Removes task from list
  
  sortTasks(sortType: string): void
  // Sorts tasks by: 'alpha-asc', 'alpha-desc', 'newest', 'oldest'
  
  isDuplicate(description: string): boolean
  // Case-insensitive, trimmed comparison
  
  loadTasks(): void
  // Loads tasks from Local Storage
  
  saveTasks(): void
  // Persists tasks to Local Storage
}
```

**Data Model** (see Data Models section)

**DOM Structure**:
```html
<div id="todo-section" class="todo-container">
  <div class="todo-header">
    <input id="task-input" type="text" placeholder="Add a new task...">
    <button id="add-task-btn">Add</button>
  </div>
  <div class="sort-controls">
    <select id="sort-select">
      <option value="newest">Newest First</option>
      <option value="oldest">Oldest First</option>
      <option value="alpha-asc">A-Z</option>
      <option value="alpha-desc">Z-A</option>
    </select>
  </div>
  <div id="duplicate-message" class="error-message hidden"></div>
  <ul id="task-list" class="task-list">
    <!-- Task items rendered here -->
  </ul>
</div>
```

### 3. Focus Timer Component

**Responsibility**: Countdown timer with start/pause/reset functionality

**Interface**:
```javascript
TimerManager = {
  duration: number        // Initial duration in seconds
  remaining: number       // Remaining time in seconds
  intervalId: number | null
  state: 'idle' | 'running' | 'paused'
  
  setDuration(minutes: number): void
  // Sets initial timer duration
  
  start(): void
  // Starts countdown from current remaining time
  
  pause(): void
  // Pauses countdown, preserves remaining time
  
  reset(): void
  // Resets to initial duration, stops countdown
  
  tick(): void
  // Decrements remaining time by 1 second
  
  onComplete(): void
  // Handles timer completion (notification)
  
  formatTime(seconds: number): string
  // Returns "MM:SS" format
}
```

**DOM Structure**:
```html
<div id="timer-section" class="timer-container">
  <div class="timer-display">
    <span id="timer-display">25:00</span>
  </div>
  <div class="timer-controls">
    <input id="timer-input" type="number" min="1" max="120" value="25">
    <label>minutes</label>
  </div>
  <div class="timer-buttons">
    <button id="timer-start">Start</button>
    <button id="timer-pause">Pause</button>
    <button id="timer-reset">Reset</button>
  </div>
</div>
```

### 4. Quick Links Component

**Responsibility**: Manage website shortcuts with simple domain entry

**Interface**:
```javascript
LinkManager = {
  links: Link[]
  
  addLink(name: string, domain: string): void
  // Adds link to list
  
  deleteLink(linkId: string): void
  // Removes link from list
  
  formatDomain(domain: string): string
  // Removes protocol prefix for display
  
  formatURL(domain: string): string
  // Adds https:// if no protocol present
  
  loadLinks(): void
  // Loads links from Local Storage
  
  saveLinks(): void
  // Persists links to Local Storage
}
```

**Data Model** (see Data Models section)

**DOM Structure**:
```html
<div id="links-section" class="links-container">
  <div class="links-header">
    <input id="link-name-input" type="text" placeholder="Name">
    <input id="link-domain-input" type="text" placeholder="google.com">
    <button id="add-link-btn">Add Link</button>
  </div>
  <ul id="links-list" class="links-list">
    <!-- Link items rendered here -->
  </ul>
</div>
```

### 5. Greeting Component

**Responsibility**: Display personalized greeting with user name

**Interface**:
```javascript
GreetingManager = {
  userName: string | null
  
  setUserName(name: string): void
  // Updates user name and saves to storage
  
  getUserName(): string | null
  // Retrieves user name from storage
  
  getGreeting(): string
  // Returns greeting text with or without name
}
```

**DOM Structure**:
```html
<div id="greeting-section" class="greeting-container">
  <h1 id="greeting-text">Hello!</h1>
  <div class="name-input-container">
    <input id="name-input" type="text" placeholder="Enter your name">
    <button id="save-name-btn">Save</button>
  </div>
</div>
```

### 6. Theme Toggle Component

**Responsibility**: Switch between light and dark modes

**Interface**:
```javascript
ThemeManager = {
  currentTheme: 'light' | 'dark'
  
  toggleTheme(): void
  // Switches between light and dark mode
  
  applyTheme(theme: string): void
  // Applies CSS classes for specified theme
  
  loadTheme(): void
  // Loads theme preference from storage
  
  saveTheme(): void
  // Persists theme preference to storage
}
```

**DOM Structure**:
```html
<div id="theme-toggle" class="theme-toggle">
  <button id="theme-btn" aria-label="Toggle theme">
    <span class="theme-icon">🌙</span>
  </button>
</div>
```

### 7. Storage Manager

**Responsibility**: Centralized Local Storage operations

**Interface**:
```javascript
StorageManager = {
  KEYS: {
    TASKS: 'dashboard_tasks',
    LINKS: 'dashboard_links',
    USER_NAME: 'dashboard_userName',
    THEME: 'dashboard_theme',
    SORT_ORDER: 'dashboard_sortOrder'
  }
  
  get(key: string): any | null
  // Retrieves and parses data from Local Storage
  
  set(key: string, value: any): boolean
  // Stringifies and saves data to Local Storage
  
  remove(key: string): void
  // Removes item from Local Storage
  
  isAvailable(): boolean
  // Checks if Local Storage is accessible
}
```

## Data Models

### Task Model

```javascript
interface Task {
  id: string           // Unique identifier (timestamp-based)
  description: string  // Task description (trimmed, non-empty)
  completed: boolean   // Completion status
  createdAt: number    // Unix timestamp (milliseconds)
}
```

**Validation Rules**:
- `description`: Must be non-empty after trimming, max 500 characters
- `description`: Must not duplicate existing task (case-insensitive)
- `id`: Generated using `Date.now() + Math.random()` for uniqueness
- `createdAt`: Set to `Date.now()` on creation

**Storage Format**:
```json
[
  {
    "id": "1234567890123-0.456",
    "description": "Complete project documentation",
    "completed": false,
    "createdAt": 1234567890123
  }
]
```

### Link Model

```javascript
interface Link {
  id: string      // Unique identifier (timestamp-based)
  name: string    // Display name for the link
  domain: string  // Domain without protocol (e.g., "google.com")
}
```

**Validation Rules**:
- `name`: Must be non-empty after trimming, max 50 characters
- `domain`: Must be non-empty after trimming, max 200 characters
- `domain`: Stored without protocol prefix
- `id`: Generated using `Date.now() + Math.random()` for uniqueness

**Storage Format**:
```json
[
  {
    "id": "1234567890123-0.789",
    "name": "Google",
    "domain": "google.com"
  }
]
```

### User Preferences Model

```javascript
interface UserPreferences {
  userName: string | null      // User's name for greeting
  theme: 'light' | 'dark'      // Current theme
  sortOrder: string            // Current task sort order
}
```

**Storage Format**: Each preference stored separately
```
dashboard_userName: "John"
dashboard_theme: "dark"
dashboard_sortOrder: "newest"
```

### Timer State (In-Memory Only)

```javascript
interface TimerState {
  duration: number              // Initial duration in seconds
  remaining: number             // Remaining time in seconds
  state: 'idle' | 'running' | 'paused'
  intervalId: number | null     // setInterval ID
}
```

**Note**: Timer state is NOT persisted to Local Storage. It resets on page reload.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before writing properties, I need to analyze the acceptance criteria using the prework tool:


### Property Reflection

After analyzing all acceptance criteria, I've identified the following redundancies:

**Redundant Properties to Consolidate:**
- Properties 2.5, 5.1 (task persistence) → Combine into single task persistence property
- Properties 4.7, 5.2 (link persistence) → Combine into single link persistence property
- Properties 2.6, 5.3 (task loading) → Already covered by round-trip property
- Properties 4.8, 5.3 (link loading) → Already covered by round-trip property
- Properties 9.3, 9.4 (name persistence and loading) → Combine into single round-trip property
- Properties 11.5, 11.6 (sort order persistence and loading) → Combine into single round-trip property
- Properties 12.4, 12.5 (theme persistence and loading) → Combine into single round-trip property

**Properties to Keep:**
After consolidation, we have 25 unique properties that provide distinct validation value:
- Time formatting (1 property)
- Task management (6 properties: add, toggle, delete, display, round-trip, duplicate detection)
- Timer operations (4 properties: countdown, pause, reset, format)
- Link management (5 properties: add, delete, display, URL formatting, round-trip)
- Greeting (2 properties: display with name, round-trip)
- Duplicate detection (3 properties: rejection, case-insensitive, whitespace trimming)
- Sorting (5 properties: alpha-asc, alpha-desc, newest, oldest, sort stability)

### Property 1: Time Format Correctness

*For any* valid Date object, the formatted time string SHALL match the 12-hour format pattern "HH:MM AM/PM" where HH is 01-12, MM is 00-59, and the period is either AM or PM.

**Validates: Requirements 1.3**

### Property 2: Task Addition Increases List Size

*For any* valid task description (non-empty, non-duplicate), adding the task to the list SHALL increase the task count by exactly 1.

**Validates: Requirements 2.1**

### Property 3: Task Completion Toggle

*For any* task in the list, toggling its completion status SHALL flip the boolean value from true to false or false to true.

**Validates: Requirements 2.2**

### Property 4: Task Deletion Removes Task

*For any* task in the list, deleting that task SHALL reduce the list length by 1 and the deleted task SHALL no longer appear in the list.

**Validates: Requirements 2.3**

### Property 5: Task Display Completeness

*For any* task list, the rendered output SHALL contain all task descriptions and their corresponding completion statuses.

**Validates: Requirements 2.4**

### Property 6: Task Storage Round-Trip

*For any* task list, saving the list to Local Storage and then loading it SHALL produce a task list equivalent to the original (same tasks with same properties).

**Validates: Requirements 2.5, 2.6, 5.1, 5.3**

### Property 7: Timer Countdown Correctness

*For any* valid duration in seconds, after the timer runs for N seconds, the remaining time SHALL be the initial duration minus N seconds (until reaching zero).

**Validates: Requirements 3.1**

### Property 8: Timer Pause Preserves Time

*For any* timer state with remaining time R, pausing the timer SHALL freeze the remaining time at R, and it SHALL not change while paused.

**Validates: Requirements 3.3**

### Property 9: Timer Reset Restores Duration

*For any* timer state (running, paused, or completed), resetting the timer SHALL restore the remaining time to the initial duration and set the state to idle.

**Validates: Requirements 3.4**

### Property 10: Timer Format Correctness

*For any* non-negative integer representing seconds, the formatted time string SHALL match the pattern "MM:SS" where MM is minutes (00-99) and SS is seconds (00-59).

**Validates: Requirements 3.5**

### Property 11: Link Addition Increases List Size

*For any* valid link name and domain (both non-empty), adding the link to the list SHALL increase the link count by exactly 1.

**Validates: Requirements 4.1**

### Property 12: Domain Input Acceptance

*For any* domain string without a protocol prefix (not starting with "http://" or "https://"), the system SHALL accept it as valid input.

**Validates: Requirements 4.2**

### Property 13: URL Protocol Addition

*For any* domain string without a protocol prefix, the formatted URL SHALL have "https://" prepended to the domain.

**Validates: Requirements 4.3**

### Property 14: Link Deletion Removes Link

*For any* link in the list, deleting that link SHALL reduce the list length by 1 and the deleted link SHALL no longer appear in the list.

**Validates: Requirements 4.4**

### Property 15: Link Display Completeness

*For any* link list, the rendered output SHALL contain all link names and their corresponding domains.

**Validates: Requirements 4.5**

### Property 16: Domain Display Format

*For any* domain string (with or without protocol prefix), the displayed domain SHALL not contain "http://" or "https://" prefixes.

**Validates: Requirements 4.6**

### Property 17: Link Storage Round-Trip

*For any* link list, saving the list to Local Storage and then loading it SHALL produce a link list equivalent to the original (same links with same properties).

**Validates: Requirements 4.7, 4.8, 5.2, 5.3**

### Property 18: Greeting Contains User Name

*For any* non-empty user name string, the greeting message SHALL contain that exact user name.

**Validates: Requirements 9.1, 9.2**

### Property 19: User Name Storage Round-Trip

*For any* user name string, saving the name to Local Storage and then loading it SHALL return the same name string.

**Validates: Requirements 9.3, 9.4**

### Property 20: Duplicate Task Rejection

*For any* task list and any task description that matches an existing task description (after normalization), attempting to add the duplicate SHALL fail and the task list SHALL remain unchanged.

**Validates: Requirements 10.1**

### Property 21: Duplicate Detection Case-Insensitivity

*For any* task description, if a task with that description exists in the list, then attempting to add the same description with different casing (uppercase, lowercase, mixed) SHALL be detected as a duplicate and rejected.

**Validates: Requirements 10.3**

### Property 22: Duplicate Detection Whitespace Normalization

*For any* task description, if a task with that description exists in the list, then attempting to add the same description with additional leading, trailing, or internal whitespace SHALL be detected as a duplicate (after trimming) and rejected.

**Validates: Requirements 10.4**

### Property 23: Alphabetical Sort Ascending

*For any* task list, sorting by alphabetical ascending order SHALL produce a list where for all adjacent tasks i and i+1, task[i].description <= task[i+1].description (case-insensitive comparison).

**Validates: Requirements 11.1**

### Property 24: Alphabetical Sort Descending

*For any* task list, sorting by alphabetical descending order SHALL produce a list where for all adjacent tasks i and i+1, task[i].description >= task[i+1].description (case-insensitive comparison).

**Validates: Requirements 11.2**

### Property 25: Newest First Sort

*For any* task list, sorting by newest first SHALL produce a list where for all adjacent tasks i and i+1, task[i].createdAt >= task[i+1].createdAt.

**Validates: Requirements 11.3**

### Property 26: Oldest First Sort

*For any* task list, sorting by oldest first SHALL produce a list where for all adjacent tasks i and i+1, task[i].createdAt <= task[i+1].createdAt.

**Validates: Requirements 11.4**

### Property 27: Sort Order Persistence Round-Trip

*For any* valid sort order string ('alpha-asc', 'alpha-desc', 'newest', 'oldest'), saving the sort order to Local Storage and then loading it SHALL return the same sort order string.

**Validates: Requirements 11.5, 11.6**

### Property 28: Sort Stability After Operations

*For any* sorted task list with a selected sort order, performing any operation (add, delete, toggle) SHALL result in the list remaining sorted according to the same sort order.

**Validates: Requirements 11.7**

### Property 29: Theme Storage Round-Trip

*For any* valid theme string ('light' or 'dark'), saving the theme to Local Storage and then loading it SHALL return the same theme string.

**Validates: Requirements 12.4, 12.5**

## Error Handling

### Local Storage Errors

**Error Condition**: Local Storage is unavailable or quota exceeded

**Detection**:
```javascript
function isStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}
```

**Handling**:
- Display error message to user: "Unable to save data. Please check browser settings."
- Continue operation in memory-only mode
- Show warning banner at top of dashboard
- Retry storage operations on next user action

**User Impact**: Data will not persist between sessions, but application remains functional

### Invalid Data in Local Storage

**Error Condition**: Corrupted or invalid JSON in Local Storage

**Detection**:
```javascript
try {
  const data = JSON.parse(localStorage.getItem(key));
  // Validate data structure
} catch (e) {
  // Handle parse error
}
```

**Handling**:
- Log error to console
- Clear corrupted data from storage
- Initialize with empty/default values
- Display notification: "Data was reset due to corruption"

**User Impact**: User loses previously saved data but can continue using the application

### Duplicate Task Submission

**Error Condition**: User attempts to add a task that already exists

**Detection**: Case-insensitive, trimmed comparison against existing task descriptions

**Handling**:
- Prevent task addition
- Display error message: "This task already exists"
- Clear error message after 3 seconds or on next input
- Keep input field populated with attempted description

**User Impact**: User is informed and can modify the task description

### Invalid Timer Duration

**Error Condition**: User enters invalid timer duration (negative, zero, non-numeric, > 120 minutes)

**Detection**: Input validation on timer duration field

**Handling**:
- Prevent timer start
- Display error message: "Please enter a duration between 1 and 120 minutes"
- Reset input to default value (25 minutes)
- Apply red border to input field

**User Impact**: User is prompted to enter valid duration

### Empty Input Validation

**Error Condition**: User attempts to submit empty or whitespace-only input

**Detection**: Trim input and check for empty string

**Handling**:
- Prevent submission
- Apply visual feedback (red border on input)
- Display inline error: "This field cannot be empty"
- Focus remains on input field

**User Impact**: User is prompted to enter valid content

### Timer Completion

**Error Condition**: Timer reaches zero (not an error, but requires handling)

**Handling**:
- Stop countdown interval
- Display notification: "Time's up!"
- Play browser notification sound (if permissions granted)
- Reset timer to initial duration
- Change timer display color to indicate completion

**User Impact**: User is notified that focus session is complete

### Network Errors (Not Applicable)

This application has no network dependencies. All operations are client-side only.

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining property-based testing for universal correctness properties and example-based unit tests for specific scenarios, edge cases, and UI interactions.

### Property-Based Testing

**Framework**: [fast-check](https://github.com/dubzzz/fast-check) for JavaScript

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with feature name and property number
- Tag format: `Feature: todo-list-life-dashboard, Property {N}: {property description}`

**Test Organization**:
```
tests/
  properties/
    time.property.test.js       # Property 1
    tasks.property.test.js      # Properties 2-6, 20-22
    timer.property.test.js      # Properties 7-10
    links.property.test.js      # Properties 11-17
    greeting.property.test.js   # Properties 18-19
    sorting.property.test.js    # Properties 23-28
    theme.property.test.js      # Property 29
```

**Example Property Test Structure**:
```javascript
// Feature: todo-list-life-dashboard, Property 2: Task Addition Increases List Size
test('adding valid task increases list size by 1', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1, maxLength: 500 }),
      (description) => {
        const initialTasks = TaskManager.getTasks();
        const initialCount = initialTasks.length;
        
        // Ensure not duplicate
        fc.pre(!TaskManager.isDuplicate(description.trim()));
        
        TaskManager.addTask(description);
        const finalCount = TaskManager.getTasks().length;
        
        expect(finalCount).toBe(initialCount + 1);
      }
    ),
    { numRuns: 100 }
  );
});
```

**Generators**:
- `fc.string()`: Task descriptions, link names, domains, user names
- `fc.integer()`: Timer durations, timestamps
- `fc.date()`: Clock display times
- `fc.boolean()`: Task completion status
- `fc.constantFrom()`: Sort orders, themes
- Custom generators for Task and Link objects

### Unit Testing

**Framework**: Jest or Vitest

**Coverage Areas**:
1. **Specific Examples**: Concrete scenarios demonstrating correct behavior
2. **Edge Cases**: Boundary conditions (empty lists, zero timer, etc.)
3. **Error Conditions**: Invalid inputs, storage failures
4. **UI Interactions**: Button clicks, input changes, keyboard events
5. **Integration Points**: Component interactions, storage operations

**Test Organization**:
```
tests/
  unit/
    clock.test.js
    tasks.test.js
    timer.test.js
    links.test.js
    greeting.test.js
    theme.test.js
    storage.test.js
```

**Example Unit Tests**:
```javascript
describe('Clock Display', () => {
  test('displays time on initialization', () => {
    ClockDisplay.init();
    const display = document.getElementById('time-display');
    expect(display.textContent).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
  });
  
  test('updates time after 1 second', async () => {
    ClockDisplay.init();
    const initial = document.getElementById('time-display').textContent;
    await new Promise(resolve => setTimeout(resolve, 1100));
    const updated = document.getElementById('time-display').textContent;
    expect(updated).not.toBe(initial);
  });
});

describe('Task Manager - Edge Cases', () => {
  test('handles empty task list', () => {
    TaskManager.tasks = [];
    const rendered = UIController.renderTasks();
    expect(rendered.children.length).toBe(0);
  });
  
  test('rejects empty task description', () => {
    const result = TaskManager.addTask('   ');
    expect(result.success).toBe(false);
    expect(result.error).toContain('empty');
  });
});

describe('Storage Manager - Error Handling', () => {
  test('detects unavailable storage', () => {
    // Mock localStorage as unavailable
    const originalLocalStorage = window.localStorage;
    delete window.localStorage;
    
    expect(StorageManager.isAvailable()).toBe(false);
    
    window.localStorage = originalLocalStorage;
  });
  
  test('handles corrupted JSON data', () => {
    localStorage.setItem('dashboard_tasks', 'invalid json{');
    const tasks = StorageManager.get('dashboard_tasks');
    expect(tasks).toBeNull();
  });
});
```

### Integration Testing

**Scope**: End-to-end user workflows

**Test Scenarios**:
1. Complete task lifecycle: add → toggle → delete → verify persistence
2. Timer workflow: set duration → start → pause → reset
3. Link workflow: add → click → verify opens in new tab
4. Theme switching: toggle → verify CSS applied → reload → verify persisted
5. Sort workflow: add tasks → sort → add new task → verify sort maintained

**Tools**: Playwright or Cypress for browser automation

### Visual Regression Testing

**Scope**: UI appearance and layout

**Test Cases**:
- Component rendering in light mode
- Component rendering in dark mode
- Responsive layout at 320px, 768px, 1024px, 1920px widths
- Hover states on interactive elements
- Error message display

**Tools**: Percy or Chromatic for visual diffs

### Performance Testing

**Metrics**:
- Action response time: < 100ms (Requirement 6.1)
- Initial load time: < 500ms (Requirement 6.2)
- Timer update frequency: 1 second intervals
- Clock update frequency: 1 second intervals

**Test Approach**:
- Use Performance API to measure operation timing
- Test with large datasets (100+ tasks, 50+ links)
- Verify no memory leaks during extended timer sessions

### Browser Compatibility Testing

**Manual Testing Required**:
- Chrome 90+ (Requirement 7.1)
- Firefox 88+ (Requirement 7.2)
- Safari 14+ (Requirement 7.3)
- Edge 90+ (Requirement 7.4)

**Test Checklist**:
- All features functional
- Local Storage operations work
- CSS renders correctly
- No console errors

### Accessibility Testing

**Tools**: axe-core, WAVE

**Test Cases**:
- Keyboard navigation (Tab, Enter, Space, Escape)
- Screen reader compatibility (ARIA labels)
- Color contrast ratios (WCAG AA: 4.5:1 for normal text)
- Focus indicators visible
- Form labels properly associated

### Test Execution

**Continuous Integration**:
- Run property tests and unit tests on every commit
- Run integration tests on pull requests
- Run visual regression tests on UI changes
- Manual browser testing before releases

**Coverage Goals**:
- Property tests: 100% of correctness properties
- Unit tests: 80%+ code coverage
- Integration tests: All critical user workflows
- Visual tests: All components in both themes

### Testing Anti-Patterns to Avoid

1. **Too Many Unit Tests**: Don't write exhaustive unit tests for scenarios covered by property tests
2. **Testing Implementation Details**: Test behavior, not internal state
3. **Brittle Selectors**: Use semantic HTML and data-testid attributes
4. **Ignoring Async**: Properly handle timer operations and storage delays
5. **Mocking Everything**: Use real Local Storage in tests when possible

## Implementation Notes

### Development Workflow

1. **Setup**: Create HTML structure with semantic elements
2. **Styling**: Implement CSS for both light and dark themes
3. **Storage Layer**: Implement StorageManager first (foundation for all features)
4. **Core Features**: Implement in order: Clock → Tasks → Timer → Links
5. **Enhancements**: Add Greeting → Theme Toggle → Sorting
6. **Testing**: Write property tests alongside implementation
7. **Polish**: Add error handling, visual feedback, accessibility features

### Key Implementation Considerations

**ID Generation**:
```javascript
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
```

**Debouncing Storage Operations**:
Consider debouncing rapid storage writes (e.g., during sorting) to improve performance:
```javascript
const debouncedSave = debounce(() => StorageManager.set(key, data), 300);
```

**Event Delegation**:
Use event delegation for dynamic task and link lists:
```javascript
document.getElementById('task-list').addEventListener('click', (e) => {
  if (e.target.matches('.delete-btn')) {
    const taskId = e.target.dataset.taskId;
    TaskManager.deleteTask(taskId);
  }
});
```

**Timer Accuracy**:
Use `setInterval` with 1000ms delay. Accept ±100ms variance due to JavaScript timing limitations.

**URL Validation**:
Basic validation for link domains:
```javascript
function isValidDomain(domain) {
  const pattern = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
  return pattern.test(domain.replace(/^https?:\/\//, ''));
}
```

**Accessibility Attributes**:
```html
<button aria-label="Delete task" data-task-id="123">
  <span aria-hidden="true">×</span>
</button>
```

### Performance Optimizations

1. **Minimize DOM Manipulation**: Batch updates using DocumentFragment
2. **Efficient Sorting**: Use native Array.sort() with appropriate comparators
3. **Storage Reads**: Cache loaded data, only read from storage on init
4. **CSS Transitions**: Use transform and opacity for smooth animations
5. **Lazy Initialization**: Initialize components only when needed

### Security Considerations

1. **XSS Prevention**: Sanitize user input before rendering (use textContent, not innerHTML)
2. **Storage Limits**: Handle quota exceeded errors gracefully
3. **URL Validation**: Validate link domains to prevent javascript: URLs
4. **Content Security Policy**: Consider adding CSP headers if served from a server

### Browser API Usage

**Local Storage**:
- Maximum ~5-10MB per origin (varies by browser)
- Synchronous API (acceptable for small data volumes)
- String-only storage (requires JSON serialization)

**Timers**:
- `setInterval` for clock and timer updates
- Clear intervals on component cleanup to prevent memory leaks

**Notifications**:
- Optional: Request permission for browser notifications on timer completion
- Fallback to visual notification if permission denied

### Deployment

**Static Hosting**:
- Application can be hosted on any static file server
- No build process required (vanilla JavaScript)
- Recommended: GitHub Pages, Netlify, Vercel, or local file:// protocol

**Files to Deploy**:
- index.html
- style.css
- script.js

**No Dependencies**: Application has zero external dependencies

## Conclusion

This design provides a comprehensive blueprint for implementing the To-Do List Life Dashboard. The architecture emphasizes simplicity, performance, and correctness through property-based testing. All 12 requirements are addressed with clear component interfaces, data models, and 29 correctness properties that ensure the application behaves correctly across all valid inputs.

The modular structure allows for independent development and testing of each component while maintaining clear separation of concerns between data storage, business logic, and UI presentation.
