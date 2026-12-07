// 
// Data layer

const STORAGE_KEY = 'kanbanTasks';

let tasks = [];
let draggedTaskID = null;

function generateId() {
    return Date.now() + Math.random().toString(36).slice(2, 8);
}

function loadTask() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            tasks = JSON.parse(data);
        } else {
            tasks = [
                {
                    id: generateId(),
                    title: "Design Homepage",
                    desc: "Sketch layout",
                    priority: "medium",
                    status: "todo",
                },
                {
                    id: generateId(),
                    title: "Build navbar",
                    desc: "Responsive navbar",
                    priority: "high",
                    status: "inprogress",
                },
                {
                    id: generateId(),
                    title: "Intro video",
                    desc: "Record intro video for YT",
                    priority: "low",
                    status: "done",
                },
            ];
            saveTasks();
        }
    } catch {
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// DOM
// -------------------------------------------------------------------------------

const addBtn = document.getElementById('addBtn');
const board = document.getElementById('board');
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modal-title');
const taskTitleInput = document.getElementById('taskTitleInput');
const taskDescInput = document.getElementById('taskDescInput');
const taskPriorityInput = document.getElementById('taskPriorityInput');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');
const toast = document.getElementById('toast');
const tasklists = document.querySelectorAll('.task-list');

// Render
// --------------------------------------------------------------------------------

function render() {
    const statuses = ["todo", "inprogress", "done"];

    statuses.forEach(s => {
        const list = document.getElementById(s);
        const countEl = document.getElementById(`count-${s}`);
        const items = tasks.filter(t => t.status === s);

        countEl.textContent = items.length;
        list.innerHTML = "";

        if (items.length === 0) {
            list.innerHTML = `<div class="empty-state">No tasks yet.</div>`;
            return;
        }

        items.forEach(t => {
            const card = document.createElement("div");

            card.className = `task-card priority-${t.priority}`;
            card.draggable = true;
            card.dataset.id = t.id;

            card.innerHTML = `
                <button class="task-delete" title="Delete task">&times;</button>
                <div class="task-title"></div>
                <div class="task-desc"></div>
                <div class="task-footer">
                    <span class="priority-badge ${t.priority}">${t.priority}</span>
                </div>
            `;

            // textContent avoids HTML injection from user input
            card.querySelector(".task-title").textContent = t.title;
            card.querySelector(".task-desc").textContent = t.desc || "";
            list.appendChild(card);
        });
    });
}


// Toast
// ------------------------------------------------------------------------------

let toastTimer;

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// Drag and drop
// --------------------------------------------------------------------------
  
function labelFor(status) {
    return { todo: "To Do", inprogress: "In Progress", done: "Done" }[status];
}

board.addEventListener("dragstart", e => {
    const card = e.target.closest(".task-card");
    if (!card) return;
    draggedTaskID = card.dataset.id;
    // delay so the drag ghost image is captured before the card fades
    setTimeout(() => card.classList.add("dragging"), 200);
});

tasklists.forEach(l => {
    l.addEventListener("dragover", e => {
        e.preventDefault();
        l.classList.add("drag-over");
    });

    l.addEventListener("dragleave", () => {
        l.classList.remove("drag-over");
    });

    l.addEventListener("drop", e => {
        e.preventDefault();
        l.classList.remove("drag-over");

        const newStatus = l.dataset.status;
        const task = tasks.find(t => t.id === draggedTaskID);

        if (task && task.status !== newStatus) {
            task.status = newStatus;
            saveTasks();
            render();
            showToast(`Moved to ${labelFor(newStatus)}`);
        }
        draggedTaskID = null;
    });
});

board.addEventListener("dragend", e => {
    const card = e.target.closest(".task-card");
    if (card) card.classList.remove("dragging");

    tasklists.forEach(l => l.classList.remove("drag-over"));
});

// Delete task
// ------------------------------------------------------------------------

board.addEventListener("click", e => {
    if (e.target.classList.contains("task-delete")) {
        const card = e.target.closest(".task-card");
        const id = card.dataset.id;

        tasks = tasks.filter(t => t.id !== id);

        saveTasks();
        render();
        showToast("Task deleted");
    }
});


// Modal
// ---------------------------------------------------------------------------

function openModal() {
    modalOverlay.classList.add("active");
    taskTitleInput.value = "";
    taskDescInput.value = "";
    taskPriorityInput.value = "medium";
    taskTitleInput.focus();
}

function closeModal() {
    modalOverlay.classList.remove("active");
}

addBtn.addEventListener("click", openModal);
cancelBtn.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", e => {
    if (e.target === modalOverlay) closeModal();
});

saveBtn.addEventListener("click", () => {
    const title = taskTitleInput.value.trim();
    if (!title) {
        taskTitleInput.focus();
        return;
    }

    tasks.push({
        id: generateId(),
        title,
        desc: taskDescInput.value.trim(),
        priority: taskPriorityInput.value,
        status: "todo",
    });

    saveTasks();
    render();
    closeModal();
    showToast("Task added");
});


// INIT
// --------------------------------------------------------------------------

loadTask();
render();
