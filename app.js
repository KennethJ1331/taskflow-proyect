// Gestión de tareas con LocalStorage
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.searchTerm = '';
        
        // Elementos del DOM
        this.taskInput = document.getElementById('taskInput');
        this.priorityInput = document.getElementById('priorityInput');
        this.categoryInput = document.getElementById('categoryInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksList = document.getElementById('tasksList');
        this.emptyState = document.getElementById('emptyState');
        this.searchInput = document.getElementById('searchInput');
        this.sectionTitle = document.getElementById('sectionTitle');
        this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
        
        // Contadores
        this.countElements = {
            all: document.getElementById('count-all'),
            high: document.getElementById('count-high'),
            medium: document.getElementById('count-medium'),
            low: document.getElementById('count-low'),
            completed: document.getElementById('count-completed')
        };
        
        this.init();
    }
    
    // Inicializar la aplicación
    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.render();
    }
    
    // Configurar event listeners
    setupEventListeners() {
        // Añadir tarea al hacer clic en el botón
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        
        // Añadir tarea al presionar Enter
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        // Búsqueda en tiempo real
        this.searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.render();
        });
        
        // Filtros del sidebar
        document.querySelectorAll('.nav__item').forEach(item => {
            item.addEventListener('click', () => {
                document.querySelectorAll('.nav__item').forEach(i => i.classList.remove('nav__item--active'));
                item.classList.add('nav__item--active');
                this.currentFilter = item.dataset.filter;
                this.updateSectionTitle();
                this.render();
            });
        });
        
        // Limpiar completadas
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
    }
    
    // Cargar tareas desde LocalStorage
    loadTasks() {
        const stored = localStorage.getItem('taskflow_tasks');
        if (stored) {
            this.tasks = JSON.parse(stored);
        }
    }
    
    // Guardar tareas en LocalStorage
    saveTasks() {
        localStorage.setItem('taskflow_tasks', JSON.stringify(this.tasks));
        this.updateCounts();
    }
    
    // Añadir nueva tarea
    addTask() {
        const text = this.taskInput.value.trim();
        
        if (!text) {
            this.taskInput.focus();
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: text,
            priority: this.priorityInput.value,
            category: this.categoryInput.value,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(newTask); // Añadir al principio
        this.saveTasks();
        this.render();
        
        // Limpiar input
        this.taskInput.value = '';
        this.taskInput.focus();
    }
    
    // Eliminar tarea
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.render();
    }
    
    // Toggle completada
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }
    
    // Limpiar tareas completadas
    clearCompleted() {
        if (confirm('¿Eliminar todas las tareas completadas?')) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.render();
        }
    }
    
    // Formatear fecha
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Ayer';
        
        return date.toLocaleDateString('es-ES', { 
            weekday: 'short', 
            day: 'numeric', 
            month: 'short' 
        });
    }
    
    // Obtener color de categoría
    getCategoryStyle(category) {
        const styles = {
            work: { bg: 'var(--color-work-light)', color: 'var(--color-work)', icon: '💼', name: 'Trabajo' },
            personal: { bg: 'var(--color-personal-light)', color: 'var(--color-personal)', icon: '🏠', name: 'Personal' },
            study: { bg: 'var(--color-study-light)', color: 'var(--color-study)', icon: '📚', name: 'Estudio' }
        };
        return styles[category] || styles.work;
    }
    
    // Filtrar tareas
    getFilteredTasks() {
        let filtered = this.tasks;
        
        // Filtro por estado/prioridad
        switch (this.currentFilter) {
            case 'completed':
                filtered = filtered.filter(t => t.completed);
                break;
            case 'high':
            case 'medium':
            case 'low':
                filtered = filtered.filter(t => t.priority === this.currentFilter && !t.completed);
                break;
            case 'all':
            default:
                // Mostrar todas las no completadas primero, luego completadas
                filtered = [...filtered.filter(t => !t.completed), ...filtered.filter(t => t.completed)];
        }
        
        // Filtro de búsqueda
        if (this.searchTerm) {
            filtered = filtered.filter(t => 
                t.text.toLowerCase().includes(this.searchTerm)
            );
        }
        
        return filtered;
    }
    
    // Actualizar contadores
    updateCounts() {
        const counts = {
            all: this.tasks.length,
            high: this.tasks.filter(t => t.priority === 'high' && !t.completed).length,
            medium: this.tasks.filter(t => t.priority === 'medium' && !t.completed).length,
            low: this.tasks.filter(t => t.priority === 'low' && !t.completed).length,
            completed: this.tasks.filter(t => t.completed).length
        };
        
        Object.keys(counts).forEach(key => {
            if (this.countElements[key]) {
                this.countElements[key].textContent = counts[key];
            }
        });
        
        // Mostrar/ocultar botón de limpiar
        this.clearCompletedBtn.style.display = counts.completed > 0 ? 'block' : 'none';
    }
    
    // Actualizar título de sección
    updateSectionTitle() {
        const titles = {
            all: 'Todas las tareas',
            high: 'Alta prioridad',
            medium: 'Media prioridad',
            low: 'Baja prioridad',
            completed: 'Completadas'
        };
        this.sectionTitle.textContent = titles[this.currentFilter] || 'Tareas';
    }
    
    // Renderizar tareas
    render() {
        const filtered = this.getFilteredTasks();
        
        // Mostrar/ocultar empty state
        if (filtered.length === 0) {
            this.tasksList.style.display = 'none';
            this.emptyState.style.display = 'block';
            
            const messages = {
                all: { text: 'No hay tareas', sub: '¡Añade una nueva tarea!' },
                completed: { text: 'No hay tareas completadas', sub: '¡Completa algunas tareas!' },
                search: { text: 'No se encontraron resultados', sub: 'Prueba con otra búsqueda' }
            };
            
            const msg = this.searchTerm ? messages.search : (messages[this.currentFilter] || messages.all);
            this.emptyState.querySelector('.empty-state__text').textContent = msg.text;
            this.emptyState.querySelector('.empty-state__subtext').textContent = msg.sub;
            
        } else {
            this.tasksList.style.display = 'flex';
            this.emptyState.style.display = 'none';
        }
        
        // Generar HTML
        this.tasksList.innerHTML = filtered.map(task => {
            const category = this.getCategoryStyle(task.category);
            const isCompleted = task.completed ? 'task-card--completed' : '';
            
            return `
                <article class="task-card task-card--${task.priority} ${isCompleted}" data-id="${task.id}">
                    <div class="task-card__header">
                        <div class="task__meta">
                            <span class="task__category" style="background: ${category.bg}; color: ${category.color}">
                                ${category.icon} ${category.name}
                            </span>
                            <span class="priority-badge priority-badge--${task.priority}">
                                ${task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}
                            </span>
                        </div>
                        <div class="task-card__actions">
                            <button class="btn btn--danger" onclick="taskManager.deleteTask(${task.id})">
                                Eliminar
                            </button>
                        </div>
                    </div>
                    
                    <h3 class="task-card__title" onclick="taskManager.toggleTask(${task.id})">
                        ${this.escapeHtml(task.text)}
                    </h3>
                    
                    <div class="task-card__footer">
                        <span class="task__date">
                            📅 ${this.formatDate(task.createdAt)}
                        </span>
                        <label class="checkbox-wrapper">
                            <input type="checkbox" 
                                   class="task__checkbox" 
                                   ${task.completed ? 'checked' : ''} 
                                   onchange="taskManager.toggleTask(${task.id})">
                            <span>${task.completed ? 'Completada' : 'Pendiente'}</span>
                        </label>
                    </div>
                </article>
            `;
        }).join('');
        
        this.updateCounts();
    }
    
    // Escapar HTML para seguridad
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializar cuando el DOM esté listo
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
});