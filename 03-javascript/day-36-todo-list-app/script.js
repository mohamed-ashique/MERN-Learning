console.log("Day 41 - Todo Filters, Search, and Final Cleanup");

const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task-btn");
const taskStatus = document.getElementById("task-status");
const taskList = document.getElementById("task-list");
const clearAllBtn = document.getElementById("clear-all-btn");
const clearCompletedBtn = document.getElementById("clear-completed-btn");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelector(".filter-buttons");

let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];
let currentFilter = "all";
let searchText = "";

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

function showStatus(message, type) {
  taskStatus.textContent = message;

  taskStatus.classList.remove("success", "error");

  if (type === "success") {
    taskStatus.classList.add("success");
  } else if (type === "error") {
    taskStatus.classList.add("error");
  }
}

function getFilteredTasks() {
  let filteredTasks = tasks;

  if (currentFilter === "completed") {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.isCompleted === true;
    });
  } else if (currentFilter === "pending") {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.isCompleted === false;
    });
  }

  if (searchText !== "") {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.text.toLowerCase().includes(searchText);
    });
  }

  return filteredTasks;
}

function updateTaskSummary() {
  if (tasks.length === 0) {
    showStatus("Add your first task.", "");
    return;
  }

  const completedTasks = tasks.filter(function (task) {
    return task.isCompleted === true;
  });

  const pendingTasks = tasks.length - completedTasks.length;

  showStatus(
    `Total: ${tasks.length} | Completed: ${completedTasks.length} | Pending: ${pendingTasks}`,
    "success",
  );
}

function renderTasks() {
  taskList.textContent = "";

  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement("li");

    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No tasks found.";

    taskList.appendChild(emptyMessage);

    updateTaskSummary();
    return;
  }

  for (const task of filteredTasks) {
    const completedClass = task.isCompleted ? "completed" : "";
    const completeButtonText = task.isCompleted ? "Undo" : "Complete";
    const completeButtonClass = task.isCompleted ? "undo-btn" : "complete-btn";

    // Create task item
    const li = document.createElement("li");
    li.className = "task-item";

    // Create task text
    const span = document.createElement("span");
    span.className = `task-text ${completedClass}`;
    span.textContent = task.text;

    // Create button container
    const actions = document.createElement("div");
    actions.className = "task-actions";

    // Create Complete / Undo button
    const completeBtn = document.createElement("button");
    completeBtn.className = completeButtonClass;
    completeBtn.textContent = completeButtonText;
    completeBtn.dataset.id = task.id;

    // Create Edit button
    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";
    editBtn.dataset.id = task.id;

    // Create Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.id = task.id;

    // Add buttons to actions container
    actions.appendChild(completeBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    // Add text and actions to task item
    li.appendChild(span);
    li.appendChild(actions);

    // Add task item to the webpage
    taskList.appendChild(li);
  }

  updateTaskSummary();
}

function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    showStatus("Please enter a task.", "error");
    return;
  }

  const newTask = {
    id: Date.now(),
    text: taskText,
    isCompleted: false,
  };

  tasks.push(newTask);

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  renderTasks();

  showStatus("Task deleted successfully.", "success");
}

function editTask(taskId) {
  const taskToEdit = tasks.find(function (task) {
    return task.id === taskId;
  });

  if (!taskToEdit) {
    showStatus("Task not found.", "error");
    return;
  }

  const updatedText = prompt("Edit your task:", taskToEdit.text);

  if (updatedText === null) {
    showStatus("Edit cancelled.", "error");
    return;
  }

  const cleanText = updatedText.trim();

  if (cleanText === "") {
    showStatus("Task text cannot be empty.", "error");
    return;
  }

  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return {
        id: task.id,
        text: cleanText,
        isCompleted: task.isCompleted,
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();

  showStatus("Task updated successfully.", "success");
}

function toggleTaskComplete(taskId) {
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return {
        id: task.id,
        text: task.text,
        isCompleted: !task.isCompleted,
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

function clearAllTasks() {
  if (tasks.length === 0) {
    showStatus("There are no tasks to clear.", "error");
    return;
  }

  const isConfirmed = confirm("Are you sure you want to clear all tasks?");

  if (!isConfirmed) {
    showStatus("Clear all cancelled.", "error");
    return;
  }

  tasks = [];

  saveTasks();
  renderTasks();

  showStatus("All tasks cleared.", "success");
}

function clearCompletedTasks() {
  const completedTasks = tasks.filter(function (task) {
    return task.isCompleted === true;
  });

  if (completedTasks.length === 0) {
    showStatus("There are no completed tasks to clear.", "error");
    return;
  }

  tasks = tasks.filter(function (task) {
    return task.isCompleted === false;
  });

  saveTasks();
  renderTasks();

  showStatus("Completed tasks cleared.", "success");
}

function updateActiveFilterButton(clickedButton) {
  const filterBtnList = document.querySelectorAll(".filter-btn");

  for (const button of filterBtnList) {
    button.classList.remove("active-filter");
  }

  clickedButton.classList.add("active-filter");
}

addTaskBtn.addEventListener("click", function () {
  addTask();
});

taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

searchInput.addEventListener("input", function () {
  searchText = searchInput.value.trim().toLowerCase();

  renderTasks();
});

filterButtons.addEventListener("click", function (event) {
  if (event.target.classList.contains("filter-btn")) {
    currentFilter = event.target.dataset.filter;

    updateActiveFilterButton(event.target);
    renderTasks();
  }
});

taskList.addEventListener("click", function (event) {
  if (event.target.classList.contains("delete-btn")) {
    const taskId = Number(event.target.dataset.id);

    deleteTask(taskId);
  }

  if (event.target.classList.contains("edit-btn")) {
    const taskId = Number(event.target.dataset.id);

    editTask(taskId);
  }

  if (
    event.target.classList.contains("complete-btn") ||
    event.target.classList.contains("undo-btn")
  ) {
    const taskId = Number(event.target.dataset.id);

    toggleTaskComplete(taskId);
  }
});

clearAllBtn.addEventListener("click", function () {
  clearAllTasks();
});

clearCompletedBtn.addEventListener("click", function () {
  clearCompletedTasks();
});

renderTasks();
