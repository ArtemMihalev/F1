import UIComponent from './UIComponent.js';

export default class SessionResultWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Session Result',
            type: 'session',
            ...config
        });
        
        this.sessionKey = config.sessionKey || 'latest';
        this.results = [];
        this.driversData = {};
        this.availableSessions = [
            { key: '9158', name: 'Monza 2023 - Qualifying' },
            { key: '9165', name: 'Monza 2023 - Race' },
            { key: '9159', name: 'Spa 2023 - Race' }
        ];
    }

    // Переопределяем render для добавления селектора сессии
    render() {
        const element = super.render();
        this.renderContent();
        return element;
    }

    // Рендерим содержимое виджета
    async renderContent() {
        if (!this.element) return;
        
        const contentDiv = this.element.querySelector('.widget__content');
        const footerDiv = this.element.querySelector('.widget__footer');
        
        // Селектор сессии
        const selectorHtml = `
            <div class="session-selector">
                <select class="session-select" data-session-select>
                    ${this.availableSessions.map(s => 
                        `<option value="${s.key}" ${s.key === this.sessionKey ? 'selected' : ''}>${s.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="session-results" data-results></div>
        `;
        
        contentDiv.innerHTML = selectorHtml;
        
        // Кнопка обновления в футере
        footerDiv.innerHTML = `
            <button class="btn btn--primary btn--small widget__refresh">Update Results</button>
        `;
        
        // Добавляем обработчики
        const select = contentDiv.querySelector('[data-session-select]');
        const refreshBtn = footerDiv.querySelector('.widget__refresh');
        
        this.addEventWithCleanup(select, 'change', (e) => {
            this.sessionKey = e.target.value;
            this.updateContent();
        });
        
        this.addEventWithCleanup(refreshBtn, 'click', () => this.updateContent());
        
        // Загружаем данные
        await this.updateContent();
    }

    // Загрузка данных с API
    async fetchSessionResult() {
        try {
            // Получаем результаты сессии
            const response = await fetch(`https://api.openf1.org/v1/session_result?session_key=${this.sessionKey}`);
            if (!response.ok) throw new Error('Failed to fetch session results');
            const results = await response.json();
            
            // Получаем данные пилотов для этой сессии
            const driverNumbers = [...new Set(results.map(r => r.driver_number))];
            const driversResponse = await fetch(
                `https://api.openf1.org/v1/drivers?session_key=${this.sessionKey}${driverNumbers.map(n => `&driver_number=${n}`).join('')}`
            );
            
            if (driversResponse.ok) {
                const drivers = await driversResponse.json();
                drivers.forEach(driver => {
                    this.driversData[driver.driver_number] = driver;
                });
            }
            
            return results;
        } catch (error) {
            console.error('Error fetching session results:', error);
            throw error;
        }
    }

    // Обновление содержимого данными
    async updateContent() {
        if (!this.element) return;
        
        const resultsDiv = this.element.querySelector('[data-results]');
        if (!resultsDiv) return;
        
        resultsDiv.innerHTML = '<div class="loading">Loading session results...</div>';
        
        try {
            this.results = await this.fetchSessionResult();
            this.renderResults(resultsDiv);
        } catch (error) {
            resultsDiv.innerHTML = `<div class="error-message">Error loading results: ${error.message}</div>`;
        }
    }

    // Отрисовка результатов
    renderResults(container) {
        if (!this.results || this.results.length === 0) {
            container.innerHTML = '<div class="error-message">No results available for this session</div>';
            return;
        }
        
        // Сортируем по позиции
        const sortedResults = [...this.results].sort((a, b) => a.position - b.position);
        
        const html = `
            <ul class="session-list">
                ${sortedResults.map(result => {
                    const driver = this.driversData[result.driver_number] || {};
                    return `
                        <li class="session-item" style="border-left-color: #${driver.team_colour || 'E10600'}; border-left-width: 3px; border-left-style: solid;">
                            <span class="session-item__position">${result.position}</span>
                            <div class="session-item__driver">
                                <div class="session-item__name">${driver.full_name || `Driver #${result.driver_number}`}</div>
                                <div class="session-item__team">${driver.team_name || ''}</div>
                            </div>
                            <span class="session-item__time">${this.formatTime(result.time)}</span>
                        </li>
                    `;
                }).join('')}
            </ul>
        `;
        
        container.innerHTML = html;
    }

    formatTime(seconds) {
        if (!seconds) return '—';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = (seconds % 60).toFixed(3);
        return `${minutes}:${remainingSeconds.padStart(6, '0')}`;
    }
}