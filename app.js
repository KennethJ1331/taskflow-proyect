const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const prioritySelect = document.getElementById("task-priority");
const categorySelect = document.getElementById("task-category");
const taskContainer = document.getElementById("task-container");
const search = document.getElementById("search");
const categoryFilters = document.querySelectorAll(".category-list li");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Inicializar
document.addEventListener("DOMContentLoaded", () => {
  renderTasks();
  updateStats();
});

form.addEventListener("submit", addTask);
search.addEventListener("input", filterTasks);

// Filtros de categoría
categoryFilters.forEach(filter => {
  filter.addEventListener("click", () => {
    categoryFilters.forEach(f => f.classList.remove("active"));
    filter.classList.add("active");
    currentFilter = filter.dataset.filter;
    renderTasks();
  });
});

function addTask(e) {
  e.preventDefault();
  
  const text = input.value.trim();
  if (!text) {
    showNotification("Por favor escribe una tarea", "error");
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    priority: prioritySelect.value,
    category: categorySelect.value,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task); // Agregar al inicio
  createTaskElement(task);
  saveTasks();
  updateStats();
  
  input.value = "";
  showNotification("Tarea añadida correctamente");
}

function createTaskElement(task) {
  const article = document.createElement("article");
  article.classList.add("task");
  article.dataset.id = task.id;
  article.dataset.category = task.category;
  
  if (task.completed) article.classList.add("completed");

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.classList.add("task-checkbox");
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => toggleComplete(task.id));

  // Título
  const title = document.createElement("span");
  title.classList.add("task-title");
  title.textContent = task.text;

  // Categoría
  const category = document.createElement("span");
  category.classList.add("task-category");
  category.textContent = task.category;

  // Prioridad (badge)
  const badge = document.createElement("span");
  badge.classList.add("badge", task.priority);
  badge.textContent = getPriorityText(task.priority);

  // Botón eliminar
  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = "🗑️";
  deleteBtn.title = "Eliminar tarea";
  deleteBtn.addEventListener("click", () => deleteTask(task.id, article));

  article.append(checkbox, title, category, badge, deleteBtn);
  
  // Insertar al inicio del contenedor
  taskContainer.insertBefore(article, taskContainer.firstChild);
}

function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
    updateStats();
  }
}

function deleteTask(id, element) {
  // Animación de salida
  element.style.transform = "translateX(100px)";
  element.style.opacity = "0";
  
  setTimeout(() => {
    element.remove();
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    updateStats();
    showNotification("Tarea eliminada");
  }, 300);
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskContainer.innerHTML = "";
  
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === "all") return true;
    return task.category === currentFilter;
  });

  if (filteredTasks.length === 0) {
    showEmptyState();
  } else {
    filteredTasks.forEach(createTaskElement);
  }
}

function showEmptyState() {
  const emptyDiv = document.createElement("div");
  emptyDiv.classList.add("empty-state");
  emptyDiv.innerHTML = `
    <div class="empty-state-icon">📝</div>
    <p>No hay tareas ${currentFilter !== "all" ? "en esta categoría" : ""}</p>
  `;
  taskContainer.appendChild(emptyDiv);
}

function filterTasks() {
  const text = search.value.toLowerCase().trim();
  const tasksDOM = document.querySelectorAll(".task");
  
  tasksDOM.forEach(task => {
    const title = task.querySelector(".task-title").textContent.toLowerCase();
    task.style.display = title.includes(text) ? "flex" : "none";
  });
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  
  document.getElementById("total-count").textContent = total;
  document.getElementById("completed-count").textContent = completed;
}

function getPriorityText(priority) {
  const texts = { low: "Baja", medium: "Media", high: "Alta" };
  return texts[priority] || priority;
}

function showNotification(message, type = "success") {
  const notif = document.getElementById("notification");
  notif.textContent = message;
  notif.style.background = type === "error" ? "#ef4444" : "#6366f1";
  notif.classList.add("show");
  
  setTimeout(() => {
    notif.classList.remove("show");
  }, 3000);
}