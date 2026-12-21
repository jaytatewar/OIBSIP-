
"use strict";

// ----------------------------------
// 1. SELECT HTML ELEMENTS
// ----------------------------------

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const sortTasks = document.getElementById("sortTasks");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const themeBtn = document.getElementById("themeBtn");
const toast = document.getElementById("toast");

const filterButtons = document.querySelectorAll(".filter-btn");
const navLinks = document.querySelectorAll(".nav-link");


// ----------------------------------
// 2. APPLICATION DATA
// ----------------------------------

const STORAGE_KEY = "daylist_advanced_tasks_v1";

let tasks = loadTasks();
let currentFilter = "all";
let toastTimer;


// ----------------------------------
// 3. LOAD AND SAVE DATA
// ----------------------------------

function loadTasks() {

    try {

        const savedTasks = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (!Array.isArray(savedTasks)) {
            return [];
        }

        return savedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.name === "string"
        ).map(task => ({

            id: task.id,
            name: task.name,
            completed: Boolean(task.completed),

            priority: ["High", "Medium", "Low"].includes(task.priority)
                ? task.priority
                : "Medium",

            dueDate: typeof task.dueDate === "string"
                ? task.dueDate
                : "",

            createdAt: task.createdAt || new Date().toISOString(),
            completedAt: task.completedAt || null

        }));

    } catch (error) {

        console.error("Could not load tasks:", error);
        return [];

    }
}


function saveTasks() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

    } catch (error) {

        console.error("Could not save tasks:", error);
        showToast("Unable to save tasks in this browser.");

    }

}


// ----------------------------------
// 4. DATE FUNCTIONS
// ----------------------------------

function formatDate(date) {

    if (!date) return "";

    return new Date(date).toLocaleString();

}


function getTodayDate() {

    const today = new Date();

    return today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


document.getElementById("todayDate").textContent =
    getTodayDate();


function isOverdue(task) {

    if (!task.dueDate || task.completed) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(task.dueDate + "T00:00:00");

    return deadline < today;

}


// ----------------------------------
// 5. NOTIFICATION FUNCTION
// ----------------------------------

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// ----------------------------------
// 6. ADD NEW TASK
// ----------------------------------

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (!taskName) {

        showToast("Please enter a task name.");
        taskInput.focus();
        return;

    }

    const selectedDate = dueDateInput.value;

    if (selectedDate) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(selectedDate + "T00:00:00");

        if (deadline < today) {

            showToast("Please choose today or a future date.");
            return;

        }

    }

    const newTask = {

        id: crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(),

        name: taskName,
        completed: false,
        priority: priorityInput.value,
        dueDate: selectedDate,

        createdAt: new Date().toISOString(),
        completedAt: null

    };

    tasks.unshift(newTask);

    saveTasks();

    taskForm.reset();
    priorityInput.value = "Medium";

    currentFilter = "all";
    updateActiveFilters();

    displayTasks();

    showToast("Task added successfully!");

});


// ----------------------------------
// 7. COMPLETE OR REOPEN TASK
// ----------------------------------

function toggleTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    task.completedAt = task.completed
        ? new Date().toISOString()
        : null;

    saveTasks();
    displayTasks();

    showToast(
        task.completed
            ? "Great work! Task completed."
            : "Task moved back to pending."
    );

}


// ----------------------------------
// 8. DELETE TASK
// ----------------------------------

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();

    showToast("Task deleted.");

}


// ----------------------------------
// 9. EDIT TASK
// ----------------------------------

function editTask(id, item) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const details = item.querySelector(".task-details");

    details.innerHTML = "";

    const editInput = document.createElement("input");

    editInput.type = "text";
    editInput.value = task.name;
    editInput.maxLength = 120;
    editInput.className = "edit-input";

    const actions = item.querySelector(".task-actions");

    const saveButton = document.createElement("button");
    saveButton.textContent = "Save";
    saveButton.className = "action-btn";

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";
    cancelButton.className = "action-btn";

    details.appendChild(editInput);

    actions.replaceChildren(saveButton, cancelButton);

    editInput.focus();
    editInput.select();

    function saveEdit() {

        const newName = editInput.value.trim();

        if (!newName) {

            showToast("Task name cannot be empty.");
            editInput.focus();
            return;

        }

        task.name = newName;

        saveTasks();
        displayTasks();

        showToast("Task updated.");

    }

    function cancelEdit() {

        displayTasks();

    }

    saveButton.addEventListener("click", saveEdit);
    cancelButton.addEventListener("click", cancelEdit);

    editInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            saveEdit();
        }

        if (event.key === "Escape") {
            cancelEdit();
        }

    });

}


// ----------------------------------
// 10. CREATE TASK HTML ELEMENT
// ----------------------------------

function createTaskElement(task) {

    const item = document.createElement("article");

    item.className = "task-item";

    if (task.completed) {
        item.classList.add("completed");
    }

    // Left section
    const left = document.createElement("div");
    left.className = "task-left";

    // Checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Complete " + task.name);

    checkbox.addEventListener("change", function() {
        toggleTask(task.id);
    });

    // Task details
    const details = document.createElement("div");
    details.className = "task-details";

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.name;

    // Task metadata
    const metadata = document.createElement("div");
    metadata.className = "task-meta";

    const priority = document.createElement("span");

    priority.className = "priority " + task.priority;
    priority.textContent = task.priority + " Priority";

    const date = document.createElement("span");
    date.className = "task-date";

    date.textContent = "Created: " + formatDate(task.createdAt);

    metadata.append(priority);

    if (task.dueDate) {

        const due = document.createElement("span");

        due.className = "task-date";

        due.textContent = "Due: " + task.dueDate;

        if (isOverdue(task)) {

            due.classList.add("overdue");
            due.textContent += " (Overdue)";

        }

        metadata.append(due);

    }

    if (task.completedAt) {

        const completedDate = document.createElement("span");

        completedDate.className = "task-date";

        completedDate.textContent =
            "Completed: " + formatDate(task.completedAt);

        metadata.append(completedDate);

    }

    details.append(name, metadata, date);

    left.append(checkbox, details);

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");

    editButton.className = "action-btn";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", function() {
        editTask(task.id, item);
    });

    const deleteButton = document.createElement("button");

    deleteButton.className = "action-btn delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {
        deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);

    item.append(left, actions);

    return item;

}


// ----------------------------------
// 11. SEARCH TASKS
// ----------------------------------

function searchTasks(taskArray) {

    const keyword = searchInput.value
        .toLowerCase()
        .trim();

    return taskArray.filter(task =>

        task.name.toLowerCase().includes(keyword)

    );

}


// ----------------------------------
// 12. SORT TASKS
// ----------------------------------

function sortTaskList(taskArray) {

    const sorted = [...taskArray];

    const priorityOrder = {
        High: 3,
        Medium: 2,
        Low: 1
    };

    switch (sortTasks.value) {

        case "newest":

            return sorted.sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            );

        case "oldest":

            return sorted.sort((a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            );

        case "priority":

            return sorted.sort((a, b) =>
                priorityOrder[b.priority] - priorityOrder[a.priority]
            );

        case "dueDate":

            return sorted.sort((a, b) => {

                const dateA = a.dueDate || "9999-12-31";
                const dateB = b.dueDate || "9999-12-31";

                return dateA.localeCompare(dateB);

            });

        default:

            return sorted;

    }

}


// ----------------------------------
// 13. UPDATE STATISTICS
// ----------------------------------

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(task =>
        task.completed
    ).length;

    const pending = total - completed;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressFill.style.width = percentage + "%";

    progressText.textContent = percentage + "%";

}


// ----------------------------------
// 14. UPDATE ACTIVE FILTER
// ----------------------------------

function updateActiveFilters() {

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

    navLinks.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

}


// ----------------------------------
// 15. DISPLAY TASKS
// ----------------------------------

function displayTasks() {

    taskList.innerHTML = "";

    let visibleTasks = [...tasks];

    // Apply filter
    if (currentFilter === "pending") {

        visibleTasks = visibleTasks.filter(task =>
            !task.completed
        );

    }

    if (currentFilter === "completed") {

        visibleTasks = visibleTasks.filter(task =>
            task.completed
        );

    }

    // Apply search and sorting
    visibleTasks = searchTasks(visibleTasks);

    visibleTasks = sortTaskList(visibleTasks);

    // Empty state
    if (visibleTasks.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        const heading = document.createElement("h3");

        heading.textContent = searchInput.value.trim()
            ? "No matching tasks found"
            : "Nothing here yet";

        const message = document.createElement("p");

        message.textContent = searchInput.value.trim()
            ? "Try searching with a different keyword."
            : "Add a task to get your day started.";

        empty.append(heading, message);

        taskList.appendChild(empty);

    } else {

        visibleTasks.forEach(task => {

            taskList.appendChild(createTaskElement(task));

        });

    }

    updateStatistics();

}


// ----------------------------------
// 16. FILTER BUTTON EVENTS
// ----------------------------------

function changeFilter(filter) {

    currentFilter = filter;

    updateActiveFilters();
    displayTasks();

}

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        changeFilter(button.dataset.filter);

    });

});

navLinks.forEach(button => {

    button.addEventListener("click", function() {

        changeFilter(button.dataset.filter);

    });

});


// ----------------------------------
// 17. SEARCH AND SORT EVENTS
// ----------------------------------

searchInput.addEventListener("input", displayTasks);

sortTasks.addEventListener("change", displayTasks);


// ----------------------------------
// 18. DARK AND LIGHT MODE
// ----------------------------------

function loadTheme() {

    const savedTheme = localStorage.getItem("daylist_theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    }

    updateThemeButton();

}


function updateThemeButton() {

    const isDark = document.body.classList.contains("dark-mode");

    themeBtn.textContent = isDark
        ? "☀ Light Mode"
        : "☾ Dark Mode";

}


themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    const theme = document.body.classList.contains("dark-mode")
        ? "dark"
        : "light";

    localStorage.setItem("daylist_theme", theme);

    updateThemeButton();

});


// ----------------------------------
// 19. INITIALIZE APPLICATION
// ----------------------------------

function initializeApp() {

    loadTheme();

    updateActiveFilters();

    displayTasks();

}

initializeApp();
