/**
 * TASKMANAGER - Gestionnaire de tâches moderne
 * Développé par Baya AMELLAL PAYAN
 * Utilise les bonnes pratiques JavaScript 2025
 */

class TaskManager {
    constructor() {
        // Propriétés de la classe
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.taskIdCounter = this.getNextId();
        
        // Éléments DOM - je les récupère une seule fois
        this.elements = {
            form: document.getElementById('task-form'),
            input: document.getElementById('task-input'),
            prioritySelect: document.getElementById('priority-select'),
            container: document.getElementById('tasks-container'),
            emptyState: document.getElementById('empty-state'),
            filterButtons: document.querySelectorAll('.filter-btn'),
            clearCompleted: document.getElementById('clear-completed'),
            clearAll: document.getElementById('clear-all'),
            counts: {
                all: document.getElementById('count-all'),
                pending: document.getElementById('count-pending'),
                completed: document.getElementById('count-completed')
            }
        };
        
        // J'initialise l'application
        this.init();
    }

    /**
     * Initialise l'application et attache les événements
     */
    init() {
        console.log('TaskManager initialisé');
        this.attachEvents();
        this.render();
        this.updateCounts();
        this.elements.input.focus();
    }

    /**
     * Attache tous les événements DOM
     */
    attachEvents() {
        this.elements.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        this.elements.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.setFilter(e.currentTarget.dataset.filter);
            });
        });

        this.elements.clearCompleted.addEventListener('click', () => {
            this.clearCompletedTasks();
        });

        this.elements.clearAll.addEventListener('click', () => {
            this.clearAllTasks();
        });

        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    /**
     * Ajoute une nouvelle tâche
     */
    addTask() {
        const description = this.elements.input.value.trim();
        const priority = this.elements.prioritySelect.value;

        if (!description) {
            this.showNotification('Veuillez saisir une description pour la tâche', 'error');
            this.elements.input.focus();
            return;
        }

        const task = {
            id: this.taskIdCounter++,
            description,
            priority,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();
        this.updateCounts();

        this.elements.input.value = '';
        this.elements.prioritySelect.value = 'medium';
        this.elements.input.focus();

        this.showNotification('Tâche ajoutée avec succès !', 'success');
    }

    /**
     * Bascule le statut d'une tâche
     */
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            
            this.saveTasks();
            this.render();
            this.updateCounts();
            
            const status = task.completed ? 'terminée' : 'réactivée';
            this.showNotification(`Tâche ${status}`, 'info');
        }
    }

    /**
     * Supprime une tâche
     */
    deleteTask(taskId) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            this.tasks.splice(taskIndex, 1);
            this.saveTasks();
            this.render();
            this.updateCounts();
            this.showNotification('Tâche supprimée', 'warning');
        }
    }

    /**
     * Définit le filtre actuel
     */
    setFilter(filter) {
        this.currentFilter = filter;
        
        this.elements.filterButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.filter === filter);
            button.setAttribute('aria-pressed', button.dataset.filter === filter);
        });
        
        this.render();
    }

    /**
     * Supprime toutes les tâches terminées
     */
    clearCompletedTasks() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        if (completedCount === 0) {
            this.showNotification('Aucune tâche terminée à supprimer', 'info');
            return;
        }

        if (confirm(`Supprimer ${completedCount} tâche(s) terminée(s) ?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.render();
            this.updateCounts();
            this.showNotification(`${completedCount} tâche(s) supprimée(s)`, 'success');
        }
    }

    /**
     * Supprime toutes les tâches
     */
    clearAllTasks() {
        if (this.tasks.length === 0) {
            this.showNotification('Aucune tâche à supprimer', 'info');
            return;
        }

        if (confirm(`Supprimer toutes les ${this.tasks.length} tâche(s) ?`)) {
            this.tasks = [];
            this.saveTasks();
            this.render();
            this.updateCounts();
            this.showNotification('Toutes les tâches ont été supprimées', 'success');
        }
    }

    /**
     * Filtre les tâches selon le filtre actuel
     */
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    /**
     * Met à jour les compteurs
     */
    updateCounts() {
        const allCount = this.tasks.length;
        const pendingCount = this.tasks.filter(task => !task.completed).length;
        const completedCount = this.tasks.filter(task => task.completed).length;

        this.elements.counts.all.textContent = allCount;
        this.elements.counts.pending.textContent = pendingCount;
        this.elements.counts.completed.textContent = completedCount;
    }

    /**
     * Gère les raccourcis clavier
     */
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            this.addTask();
        }
        
        if (e.key === 'Escape') {
            this.elements.input.value = '';
            this.elements.input.blur();
        }
    }

    /**
     * Rendu de l'interface
     */
    render() {
        const filteredTasks = this.getFilteredTasks();
        this.elements.container.innerHTML = '';
        
        if (filteredTasks.length === 0) {
            this.showEmptyState();
            return;
        }
        
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.elements.container.appendChild(taskElement);
        });
    }

    /**
     * Affiche l'état vide
     */
    showEmptyState() {
        const messages = {
            all: {
                icon: 'fas fa-clipboard-list',
                title: 'Aucune tâche pour le moment',
                text: 'Ajoutez votre première tâche ci-dessus !'
            },
            pending: {
                icon: 'fas fa-check-circle',
                title: 'Toutes les tâches sont terminées !',
                text: 'Félicitations ! Vous avez terminé toutes vos tâches.'
            },
            completed: {
                icon: 'fas fa-hourglass-half',
                title: 'Aucune tâche terminée',
                text: 'Les tâches terminées apparaîtront ici.'
            }
        };

        const message = messages[this.currentFilter] || messages.all;
        const emptyState = document.createElement('article');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="${message.icon}" aria-hidden="true"></i>
            <h3>${message.title}</h3>
            <p>${message.text}</p>
        `;

        this.elements.container.appendChild(emptyState);
    }

    /**
     * Crée un élément DOM pour une tâche
     */
    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item priority-${task.priority}`;
        
        const createdDate = new Date(task.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });

        taskDiv.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'completed' : ''}" 
                 onclick="window.taskManager.toggleTask(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            
            <div class="task-content">
                <div class="task-text ${task.completed ? 'completed' : ''}">${task.description}</div>
                <div class="task-meta">
                    <span class="task-date">${createdDate}</span>
                    <span class="task-priority ${task.priority}">${this.getPriorityLabel(task.priority)}</span>
                </div>
            </div>
            
            <button class="task-delete" onclick="window.taskManager.deleteTask(${task.id})">
                <i class="fas fa-trash"></i>
            </button>
        `;

        return taskDiv;
    }

    /**
     * Retourne le label de priorité
     */
    getPriorityLabel(priority) {
        const labels = {
            high: 'Élevée',
            medium: 'Moyenne',
            low: 'Faible'
        };
        return labels[priority] || 'Moyenne';
    }

    /**
     * Sauvegarde les tâches
     */
    saveTasks() {
        try {
            localStorage.setItem('taskmaster-tasks', JSON.stringify(this.tasks));
            localStorage.setItem('taskmaster-counter', this.taskIdCounter.toString());
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
        }
    }

    /**
     * Charge les tâches
     */
    loadTasks() {
        try {
            const saved = localStorage.getItem('taskmaster-tasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            return [];
        }
    }

    /**
     * Récupère le prochain ID
     */
    getNextId() {
        try {
            const saved = localStorage.getItem('taskmaster-counter');
            const maxId = this.tasks ? this.tasks.reduce((max, task) => Math.max(max, task.id || 0), 0) : 0;
            return Math.max(parseInt(saved) || 1, maxId + 1);
        } catch (error) {
            return 1;
        }
    }

    /**
     * Affiche une notification
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease-in-out'
        });

        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(notification);

        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialisation globale
window.taskManager = null;
