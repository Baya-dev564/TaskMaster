/**
 * TASKMASTER - Point d'entrée de l'application
 * Développé par Baya AMELLAL PAYAN
 * Initialisation et gestion globale de l'application
 */

// Initialisation de l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 TaskMaster - Initialisation en cours...');
    
    try {
        // Création de l'instance TaskManager principale
        window.taskManager = new TaskManager();
        
        // Confirmation que l'application est prête
        console.log('✅ TaskMaster - Application prête !');
        
        // Message de bienvenue (optionnel, tu peux le supprimer)
        setTimeout(() => {
            if (window.taskManager.tasks.length === 0) {
                window.taskManager.showNotification('Bienvenue dans TaskMaster ! Ajoutez votre première tâche.', 'info');
            }
        }, 1000);
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation de TaskMaster:', error);
        
        // Affichage d'une erreur utilisateur
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #ef4444;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            font-weight: 500;
            z-index: 9999;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;
        errorDiv.textContent = 'Erreur d\'initialisation de l\'application. Rechargez la page.';
        document.body.appendChild(errorDiv);
    }
});

// Gestion des erreurs JavaScript globales
window.addEventListener('error', function(event) {
    console.error('🚨 Erreur JavaScript:', {
        message: event.message,
        filename: event.filename,
        line: event.lineno,
        column: event.colno,
        error: event.error
    });
    
    // En mode développement, affiche l'erreur
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.warn('Mode développement: Erreur capturée mais application continue');
    }
});

// Gestion des promesses rejetées non capturées
window.addEventListener('unhandledrejection', function(event) {
    console.error('🚨 Promesse rejetée:', event.reason);
    
    // Empêche l'affichage de l'erreur dans la console du navigateur
    event.preventDefault();
    
    // En production, on pourrait envoyer l'erreur à un service de logging
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        // Ici on pourrait envoyer à un service comme Sentry, LogRocket, etc.
        console.log('En production: envoyer cette erreur au service de monitoring');
    }
});

// Fonction utilitaire pour le débogage (développement uniquement)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Raccourcis de débogage
    window.debugTaskMaster = {
        // Affiche toutes les tâches
        showTasks: () => {
            console.table(window.taskManager?.tasks || []);
        },
        
        // Ajoute des tâches de test
        addTestTasks: () => {
            if (window.taskManager) {
                const testTasks = [
                    { description: 'Terminer le projet TaskMaster', priority: 'high' },
                    { description: 'Réviser le cours JavaScript', priority: 'medium' },
                    { description: 'Faire les courses', priority: 'low' },
                    { description: 'Préparer la présentation', priority: 'high' }
                ];
                
                testTasks.forEach(task => {
                    window.taskManager.elements.input.value = task.description;
                    window.taskManager.elements.prioritySelect.value = task.priority;
                    window.taskManager.addTask();
                });
                
                console.log('✅ Tâches de test ajoutées');
            }
        },
        
        // Vide toutes les tâches
        clearAll: () => {
            if (window.taskManager) {
                window.taskManager.tasks = [];
                window.taskManager.saveTasks();
                window.taskManager.render();
                window.taskManager.updateCounts();
                console.log('✅ Toutes les tâches supprimées');
            }
        },
        
        // Affiche l'état de l'application
        getState: () => {
            return {
                tasksCount: window.taskManager?.tasks.length || 0,
                currentFilter: window.taskManager?.currentFilter || 'unknown',
                taskIdCounter: window.taskManager?.taskIdCounter || 0
            };
        }
    };
    
    console.log('🛠️ Mode développement activé. Utilisez window.debugTaskMaster pour déboguer.');
    console.log('Commandes disponibles:');
    console.log('- window.debugTaskMaster.showTasks() : Affiche toutes les tâches');
    console.log('- window.debugTaskMaster.addTestTasks() : Ajoute des tâches de test');
    console.log('- window.debugTaskMaster.clearAll() : Supprime toutes les tâches');
    console.log('- window.debugTaskMaster.getState() : Affiche l\'état de l\'app');
}

// Performance monitoring (optionnel)
window.addEventListener('load', function() {
    // Mesure du temps de chargement
    const loadTime = performance.now();
    console.log(`⚡ TaskMaster chargé en ${loadTime.toFixed(2)}ms`);
    
    // En mode développement, affiche des infos de performance
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const navigation = performance.getEntriesByType('navigation')[0];
        console.log('📊 Métriques de performance:', {
            'Temps de chargement DOM': `${navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart}ms`,
            'Temps de chargement complet': `${navigation.loadEventEnd - navigation.loadEventStart}ms`,
            'Temps de réponse du serveur': `${navigation.responseEnd - navigation.requestStart}ms`
        });
    }
});
