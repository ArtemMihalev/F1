import SessionResultWidget from './SessionResultWidget.js';
import BestLapWidget from './BestLapWidget.js';

export default class Dashboard {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`Container #${containerId} not found`);
        }
        
        this.widgets = new Map(); // Храним виджеты по ID
        this.widgetTypes = {
            session: SessionResultWidget,
            bestlap: BestLapWidget
        };
        
        this.init();
    }

    init() {
        // Добавляем начальные виджеты для демонстрации
        this.addWidget('session', { sessionKey: '9158', title: 'Monza Qualifying 2023' });
        this.addWidget('bestlap', { sessionKey: '9165', title: 'Monza Race Best Lap' });
    }

    // Добавление нового виджета
    addWidget(widgetType, config = {}) {
        const WidgetClass = this.widgetTypes[widgetType];
        if (!WidgetClass) {
            console.error(`Unknown widget type: ${widgetType}`);
            return null;
        }

        // Генерируем уникальный ID для виджета
        const widgetId = `${widgetType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Создаем экземпляр виджета
        const widget = new WidgetClass({
            id: widgetId,
            ...config
        });

        // Рендерим и добавляем в DOM
        const widgetElement = widget.render();
        this.container.appendChild(widgetElement);
        
        // Сохраняем в коллекции
        this.widgets.set(widgetId, widget);
        
        return widgetId;
    }

    // Удаление виджета по ID
    removeWidget(widgetId) {
        const widget = this.widgets.get(widgetId);
        if (widget) {
            widget.destroy();
            this.widgets.delete(widgetId);
            return true;
        }
        return false;
    }

    // Получение всех виджетов
    getAllWidgets() {
        return Array.from(this.widgets.values());
    }

    // Получение виджета по ID
    getWidget(widgetId) {
        return this.widgets.get(widgetId);
    }

    // Очистка всех виджетов
    clearAllWidgets() {
        this.widgets.forEach(widget => widget.destroy());
        this.widgets.clear();
    }

    // Обновление всех виджетов (перезагрузка данных)
    refreshAllWidgets() {
        this.widgets.forEach(widget => widget.updateContent());
    }
}