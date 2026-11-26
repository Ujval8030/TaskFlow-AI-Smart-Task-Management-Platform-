
const taskList = document.getElementById("taskList");
const taskDialog = document.getElementById("taskDialog");
const taskForm = document.getElementById("taskForm");

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
let currentFilter = "all";
let editingId = null;

// Save tasks in browser
function saveTasks() {
  localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Get today's date
function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Update task statistics
function updateStats() {
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;

  document.getElementById("total").textContent = tasks.length;
  document.getElementById("completed").textContent = completedTasks;
  document.getElementById("pending").textContent = pendingTasks;
}

// Display tasks
function displayTasks() {
  taskList.innerHTML = "";

  const searchText = document.getElementById("search").value.toLowerCase();

  let filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.description.toLowerCase().includes(searchText);

    if (!matchesSearch) return false;

    if (currentFilter === "today") {
      return task.dueDate === getToday();
    }

    if (currentFilter === "pending") {
      return !task.completed;
    }

    if (currentFilter === "completed") {
      return task.completed;
    }

    return true;
  });

  // Show empty message
  document.getElementById("empty").style.display =
    filteredTasks.length === 0 ? "block" : "none";

  filteredTasks.forEach(task => {
    const taskElement = document.createElement("div");

    taskElement.className = "task-item";
    if (task.completed) {
      taskElement.classList.add("done");
    }

    taskElement.innerHTML = `
      <input type="checkbox" ${task.completed ? "checked" : ""}>

      <div class="task-info">
        <h3></h3>
        <p></p>

        <span class="priority ${task.priority}">
          ${task.priority.toUpperCase()} PRIORITY
        </span>

        <span class="due">
          ${task.dueDate ? "Due: " + task.dueDate : "No due date"}
        </span>
      </div>

      <div class="task-actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    // Add task text safely
    taskElement.querySelector("h3").textContent = task.title;
    taskElement.querySelector(".task-info p").textContent =
      task.description;

    // Complete task
    taskElement.querySelector("input").addEventListener("change", () => {
      task.completed = !task.completed;
      saveTasks();
      displayTasks();
    });

    // Edit task
    taskElement.querySelector(".edit-btn").addEventListener("click", () => {
      openEditForm(task);
    });

    // Delete task
    taskElement.querySelector(".delete-btn").addEventListener("click", () => {
      if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(item => item.id !== task.id);
        saveTasks();
        displayTasks();
      }
    });

    taskList.appendChild(taskElement);
  });

  updateStats();
}

// Open form for new task
document.getElementById("addBtn").addEventListener("click", () => {
  editingId = null;
  taskForm.reset();

  document.getElementById("formHeading").textContent = "Add New Task";
  taskDialog.showModal();
});

// Edit existing task
function openEditForm(task) {
  editingId = task.id;

  document.getElementById("formHeading").textContent = "Edit Task";
  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDescription").value = task.description;
  document.getElementById("taskPriority").value = task.priority;
  document.getElementById("taskDate").value = task.dueDate;

  taskDialog.showModal();
}

// Save task
taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const priority = document.getElementById("taskPriority").value;
  const dueDate = document.getElementById("taskDate").value;

  if (title === "") {
    alert("Please enter task title.");
    return;
  }

  if (editingId !== null) {
    // Update existing task
    tasks = tasks.map(task => {
      if (task.id === editingId) {
        return {
          ...task,
          title,
          description,
          priority,
          dueDate
        };
      }

      return task;
    });
  } else {
    // Create new task
    const newTask = {
      id: Date.now(),
      title,
      description,
      priority,
      dueDate,
      completed: false
    };

    tasks.unshift(newTask);
  }

  saveTasks();
  displayTasks();
  taskDialog.close();
  taskForm.reset();
  editingId = null;
});

// Cancel form
document.getElementById("cancelBtn").addEventListener("click", () => {
  taskDialog.close();
});

// Search tasks
document.getElementById("search").addEventListener("input", displayTasks);

// Filter tasks
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    displayTasks();
  });
});

// Smart task suggestion
document.getElementById("suggestBtn").addEventListener("click", () => {
  const pendingTasks = tasks.filter(task => !task.completed);

  if (pendingTasks.length === 0) {
    document.getElementById("suggestion").textContent =
      "Great! You have completed all your tasks.";
    return;
  }

  const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3
  };

  pendingTasks.sort((a, b) => {
    // Overdue tasks come first
    const aOverdue = a.dueDate && a.dueDate < getToday();
    const bOverdue = b.dueDate && b.dueDate < getToday();

    if (aOverdue && !bOverdue) return -1;
    if (!aOverdue && bOverdue) return 1;

    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const nextTask = pendingTasks[0];

  document.getElementById("suggestion").textContent =
    `Focus on "${nextTask.title}" because it has ${nextTask.priority} priority.`;
});

// Dark and light mode
document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const button = document.getElementById("themeBtn");

  button.textContent = document.body.classList.contains("dark")
    ? "☀"
    : "☾";
});

// Display tasks when page loads
displayTasks();
