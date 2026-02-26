// Базовый абстрактный класс для всех виджетов
export default class UIComponent {
    constructor(config = {}) {
        if (new.target === UIComponent) {
            throw new Error('UIComponent - абстрактный класс, нельзя создать экземпляр');
        }
        
        this.id = config.id || `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.title = config.title || 'Виджет';
        this.type = config.type || 'base';
        this.element = null;
        this.eventListeners = [];
    }

    // Создает DOM-элемент виджета
    render() {
        const widget = document.createElement('div');
        widget.className = 'widget';
        widget.dataset.widgetId = this.id;
        widget.dataset.widgetType = this.type;
        
        widget.innerHTML = `
            <div class="widget__header">
                <h3 class="widget__title">${this.title}</h3>
                <div class="widget__controls">
                    <button class="btn btn--small widget__minimize">−</button>
                    <button class="btn btn--small btn--close widget__close">×</button>
                </div>
            </div>
            <div class="widget__content"></div>
            <div class="widget__footer"></div>
        `;
        
        this.element = widget;
        this.attachEvents();
        
        return widget;
    }

    // Прикрепляет обработчики событий
    attachEvents() {
        if (!this.element) return;
        
        const minimizeBtn = this.element.querySelector('.widget__minimize');
        const closeBtn = this.element.querySelector('.widget__close');
        
        if (minimizeBtn) {
            this.addEventWithCleanup(minimizeBtn, 'click', () => this.minimize());
        }
        
        if (closeBtn) {
            this.addEventWithCleanup(closeBtn, 'click', () => this.destroy());
        }
    }

    // Добавляет событие с возможностью последующей очистки
    addEventWithCleanup(element, eventType, handler) {
        element.addEventListener(eventType, handler);
        this.eventListeners.push({ element, eventType, handler });
    }

    // Сворачивает/разворачивает виджет
    minimize() {
        if (!this.element) return;
        const content = this.element.querySelector('.widget__content');
        const footer = this.element.querySelector('.widget__footer');
        
        if (content && footer) {
            const isMinimized = content.style.display === 'none';
            content.style.display = isMinimized ? 'block' : 'none';
            footer.style.display = isMinimized ? 'block' : 'none';
            this.element.querySelector('.widget__minimize').textContent = isMinimized ? '−' : '+';
        }
    }

    // Удаляет виджет и очищает слушатели
    destroy() {
        // Удаляем все добавленные слушатели событий
        this.eventListeners.forEach(({ element, eventType, handler }) => {
            element.removeEventListener(eventType, handler);
        });
        
        // Удаляем DOM-элемент
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        
        // Очищаем ссылки для сборщика мусора
        this.element = null;
        this.eventListeners = [];
    }

    // Абстрактный метод для обновления содержимого виджета
    async updateContent() {
        throw new Error('Метод updateContent должен быть реализован в дочернем классе');
    }
}