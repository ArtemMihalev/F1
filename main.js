import Dashboard from './js/Dashboard.js';
import SessionResultWidget from './js/SessionResultWidget.js';
import BestLapWidget from './js/BestLapWidget.js';

// Инициализация приложения
class App {
    constructor() {
        this.dashboard = null;
        this.init();
    }

    init() {
        // Создаем экземпляр Dashboard
        try {
            this.dashboard = new Dashboard('dashboard');
            this.setupEventListeners();
            console.log('F1 Dashboard initialized successfully');
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
        }
    }

    setupEventListeners() {
        // Кнопки добавления виджетов
        document.querySelector('[data-action="add-session"]')?.addEventListener('click', () => {
            this.dashboard.addWidget('session', { 
                title: 'Session Result',
                sessionKey: '9158' // Monza 2023 по умолчанию
            });
        });

        document.querySelector('[data-action="add-bestlap"]')?.addEventListener('click', () => {
            this.dashboard.addWidget('bestlap', { 
                title: 'Best Lap',
                sessionKey: '9165' // Monza 2023 Race по умолчанию
            });
        });

        

        // Добавляем обработчик клавиатуры для удаления (для демонстрации)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && e.ctrlKey) {
                // Ctrl+Escape удаляет последний добавленный виджет
                const widgets = this.dashboard.getAllWidgets();
                if (widgets.length > 0) {
                    const lastWidget = widgets[widgets.length - 1];
                    this.dashboard.removeWidget(lastWidget.id);
                }
            }
        });
    }
}

// Запускаем приложение после полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    new App();
});

// Экспортируем классы для возможного использования в консоли (для отладки)
window.F1Dashboard = {
    Dashboard,
    SessionResultWidget,
    BestLapWidget
};