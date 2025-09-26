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
        console.log('🚀 TaskManager initialisé');
        
        // J'attache tous les événements
        this.attachEvents();
        
        // J'affiche les tâches existantes
        this.render();
        
        // Je mets à jour les compteurs
        this.updateCounts();
        
        // Je focus automatiquement sur l'input
        this.elements.input.focus();
    }

    /**
     * Attache tous les événements DOM
     */
    attachEvents() {
        // Événement de soumission du formulaire
        this.elements.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Événements des boutons de filtre
        this.elements.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.setFilter(e.currentTarget.dataset.filter);
            });
        });

        // Événements des boutons de suppression
        this.elements.clearCompleted.addEventListener('click', () => {
            this.clearCompletedTasks();
        });

        this.elements.clearAll.addEventListener('click', () => {
            this.clearAllTasks();
        });

        // Raccourcis clavier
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

        // Validation
        if (!description) {
            this.showNotification('Veuillez saisir une description pour la tâche', 'error');
            this.elements.input.focus();
            return;
        }

        // Création de la tâche
        const task = {
            id: this.taskIdCounter++,
            description,
            priority,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        // Ajout à la liste
        this.tasks.unshift(task); // J'ajoute en haut de la liste

        // Sauvegarde et mise à jour
        this.saveTasks();
        this.render();
        this.updateCounts();

        // Réinitialisation du formulaire
        this.elements.input.value = '';
        this.elements.prioritySelect.value = 'medium';
        this.elements.input.focus();

        // Notification de succès
        this.showNotification('Tâche ajoutée avec succès !', 'success');
    }

    /**
     * Bascule le statut d'une tâche (terminé/non terminé)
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
        
        // Mise à jour des boutons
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
            this.showNotification(`${completedCount} tâche(s) terminée(s) supprimée(s)`, 'success');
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
     * Affiche une notification
     */
    showNotification(message, type = 'info') {
        // Je crée un élément de notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        
        // Styles inline pour la notification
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

        // Couleurs selon le type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(notification);

        // Animation d'entrée
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });

        // Suppression automatique
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}
