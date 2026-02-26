import UIComponent from './UIComponent.js';

export default class BestLapWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Best Lap',
            type: 'bestlap',
            ...config
        });
        
        this.sessionKey = config.sessionKey || '9165'; // Monza 2023 Race по умолчанию
        this.bestLap = null;
        this.driverInfo = null;
    }

    render() {
        const element = super.render();
        this.renderContent();
        return element;
    }

    async renderContent() {
        if (!this.element) return;
        
        const contentDiv = this.element.querySelector('.widget__content');
        const footerDiv = this.element.querySelector('.widget__footer');
        
        contentDiv.innerHTML = '<div class="bestlap-info" data-bestlap></div>';
        footerDiv.innerHTML = `
            <button class="btn btn--primary btn--small widget__refresh">Find Best Lap</button>
        `;
        
        const refreshBtn = footerDiv.querySelector('.widget__refresh');
        this.addEventWithCleanup(refreshBtn, 'click', () => this.updateContent());
        
        await this.updateContent();
    }

    async fetchBestLap() {
        try {
            // Получаем все круги для сессии
            const response = await fetch(`https://api.openf1.org/v1/laps?session_key=${this.sessionKey}`);
            if (!response.ok) throw new Error('Failed to fetch laps data');
            
            const laps = await response.json();
            
            // Находим лучший круг (минимальное время)
            const validLaps = laps.filter(lap => lap.lap_duration && lap.lap_duration > 0);
            if (validLaps.length === 0) return null;
            
            const best = validLaps.reduce((best, current) => 
                (current.lap_duration < best.lap_duration) ? current : best
            );
            
            // Получаем информацию о пилоте
            const driverResponse = await fetch(
                `https://api.openf1.org/v1/drivers?session_key=${this.sessionKey}&driver_number=${best.driver_number}`
            );
            
            if (driverResponse.ok) {
                const drivers = await driverResponse.json();
                this.driverInfo = drivers[0] || null;
            }
            
            return best;
        } catch (error) {
            console.error('Error fetching best lap:', error);
            throw error;
        }
    }

    async updateContent() {
        if (!this.element) return;
        
        const bestLapDiv = this.element.querySelector('[data-bestlap]');
        if (!bestLapDiv) return;
        
        bestLapDiv.innerHTML = '<div class="loading">Searching for best lap...</div>';
        
        try {
            this.bestLap = await this.fetchBestLap();
            this.renderBestLap(bestLapDiv);
        } catch (error) {
            bestLapDiv.innerHTML = `<div class="error-message">Error: ${error.message}</div>`;
        }
    }

    renderBestLap(container) {
        if (!this.bestLap) {
            container.innerHTML = '<div class="error-message">No lap data available</div>';
            return;
        }
        
        const driverName = this.driverInfo ? 
            `${this.driverInfo.first_name} ${this.driverInfo.last_name}` : 
            `Driver #${this.bestLap.driver_number}`;
        
        const teamColor = this.driverInfo?.team_colour || 'E10600';
        
        container.innerHTML = `
            <div class="bestlap-driver" style="color: #${teamColor};">${driverName}</div>
            <div class="bestlap-time">${this.formatLapTime(this.bestLap.lap_duration)}</div>
            <div class="bestlap-lap">Lap ${this.bestLap.lap_number}</div>
            ${this.driverInfo?.team_name ? `<div class="bestlap-team">${this.driverInfo.team_name}</div>` : ''}
        `;
    }

    formatLapTime(seconds) {
        if (!seconds) return '—';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = (seconds % 60).toFixed(3);
        return `${minutes}:${remainingSeconds.padStart(6, '0')}`;
    }
}