class JourApp {
    constructor() {
        this.currentEntry = null;
        this.saveTimeout = null;
        this.entries = [];
        this.currentDate = new Date().toISOString().split('T')[0];
        this.isDarkMode = false;
        this.isZenMode = false;
        this.config = null;
        this.isAuthenticated = false;
        this.currentFontSize = 16; // Font size di default
        this.minFontSize = 6;
        this.maxFontSize = 60;
        
        this.initializeElements();
        this.bindEvents();
        this.loadConfig();
        this.loadSettings();
        this.showPasswordModal();
    }

    initializeElements() {
        this.editor = document.getElementById('entry-editor');
        this.newEntryBtn = document.getElementById('new-entry-btn');
        this.currentDateEl = document.getElementById('current-date');
        this.entryTimeEl = document.getElementById('entry-time');
        this.saveStatusEl = document.getElementById('save-status');
        this.charCountEl = document.getElementById('char-count');
        this.datesListEl = document.getElementById('dates-list');
        this.darkModeBtn = document.getElementById('dark-mode-toggle');
        this.zenModeBtn = document.getElementById('zen-mode-toggle');
        this.aiAssistantBtn = document.getElementById('ai-assistant-btn');
        this.aiBalloon = document.getElementById('ai-balloon');
        this.aiBalloonClose = document.getElementById('ai-balloon-close');
        this.aiResponseText = document.getElementById('ai-response-text');
        this.aiLoadingBar = document.getElementById('ai-loading-bar');
    }

    bindEvents() {
        // Auto-save mentre si scrive
        this.editor.addEventListener('input', () => {
            this.updateCharCount();
            this.setSaveStatus('saving');
            this.scheduleAutoSave();
        });

        // Nuova entry
        this.newEntryBtn.addEventListener('click', () => {
            this.createNewEntry();
        });

        // Dark mode toggle
        this.darkModeBtn.addEventListener('click', () => {
            this.toggleDarkMode();
        });

        // Zen mode toggle
        this.zenModeBtn.addEventListener('click', () => {
            this.toggleZenMode();
        });

        // AI Assistant
        this.aiAssistantBtn.addEventListener('click', () => {
            this.askAiAssistant();
        });

        // AI Balloon close
        this.aiBalloonClose.addEventListener('click', () => {
            this.hideAiBalloon();
        });

        // Scorciatoia da tastiera CMD+D per AI Assistant
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
                e.preventDefault();
                this.askAiAssistant();
            }
        });

        // Scorciatoie per controllo font size
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && (e.key === '=' || e.key === '+')) {
                e.preventDefault();
                this.increaseFontSize();
            } else if ((e.metaKey || e.ctrlKey) && e.key === '-') {
                e.preventDefault();
                this.decreaseFontSize();
            }
        });

        // Aggiorna contatore caratteri iniziale
        this.updateCharCount();
    }

    async loadInitialData() {
        await this.loadAllDates();
        await this.loadTodayEntries();
        
        if (this.entries.length === 0) {
            this.createNewEntry();
        } else {
            this.selectEntry(this.entries[this.entries.length - 1]);
        }
    }

    async loadAllDates() {
        try {
            const dates = await window.electronAPI.getAllDates();
            this.renderDatesList(dates);
        } catch (error) {
            console.error('Errore nel caricare le date:', error);
        }
    }

    async loadTodayEntries() {
        try {
            this.entries = await window.electronAPI.loadEntries(this.currentDate);
        } catch (error) {
            console.error('Errore nel caricare le entry di oggi:', error);
            this.entries = [];
        }
    }

    async loadEntriesForDate(date) {
        try {
            const entries = await window.electronAPI.loadEntries(date);
            return entries;
        } catch (error) {
            console.error('Errore nel caricare le entry per la data:', date, error);
            return [];
        }
    }

    renderDatesList(dates) {
        this.datesListEl.innerHTML = '';

        dates.forEach(async (date) => {
            const entries = await this.loadEntriesForDate(date);
            if (entries.length > 0) {
                this.renderDateGroup(date, entries);
            }
        });
    }

    renderDateGroup(date, entries) {
        const dateGroup = document.createElement('div');
        dateGroup.className = 'date-group';

        const dateHeader = document.createElement('div');
        dateHeader.className = 'date-header';
        // dateHeader.textContent = this.formatDateHeader(date);

        dateGroup.appendChild(dateHeader);

        entries.forEach(entry => {
            const entryItem = this.createEntryItem(entry, date);
            dateGroup.appendChild(entryItem);
        });

        this.datesListEl.appendChild(dateGroup);
    }

    createEntryItem(entry, date) {
        const entryItem = document.createElement('div');
        entryItem.className = 'entry-item';
        entryItem.dataset.entryId = entry.id;
        entryItem.dataset.date = date;

        const entryTime = document.createElement('div');
        entryTime.className = 'entry-time';
        entryTime.textContent = this.formatTime(entry.timestamp);

        const entryPreview = document.createElement('div');
        entryPreview.className = 'entry-preview';
        entryPreview.textContent = entry.content.substring(0, 100) + (entry.content.length > 100 ? '...' : '');

        entryItem.appendChild(entryTime);
        entryItem.appendChild(entryPreview);

        entryItem.addEventListener('click', () => {
            this.loadEntryFromSidebar(date, entry.id);
        });

        return entryItem;
    }

    async loadEntryFromSidebar(date, entryId) {
        try {
            const entries = await window.electronAPI.loadEntries(date);
            const entry = entries.find(e => e.id === entryId);
            
            if (entry) {
                this.currentDate = date;
                this.entries = entries;
                this.selectEntry(entry);
                this.updateDateDisplay();
            }
        } catch (error) {
            console.error('Errore nel caricare entry dalla sidebar:', error);
        }
    }

    selectEntry(entry) {
        this.currentEntry = entry;
        this.editor.value = entry.content;
        this.updateCharCount();
        this.updateEntryTime();
        this.updateActiveEntryInSidebar();
        this.setSaveStatus('saved');
    }

    updateActiveEntryInSidebar() {
        // Rimuovi classe active da tutti gli elementi
        document.querySelectorAll('.entry-item').forEach(item => {
            item.classList.remove('active');
        });

        // Aggiungi classe active all'entry corrente
        if (this.currentEntry) {
            const activeItem = document.querySelector(`[data-entry-id="${this.currentEntry.id}"]`);
            if (activeItem) {
                activeItem.classList.add('active');
            }
        }
    }

    createNewEntry() {
        const now = new Date();
        this.currentDate = now.toISOString().split('T')[0];
        
        const newEntry = {
            id: this.generateId(),
            timestamp: now.toISOString(),
            content: ''
        };

        this.currentEntry = newEntry;
        this.editor.value = '';
        this.editor.focus();
        this.updateCharCount();
        this.updateDateDisplay();
        this.updateEntryTime();
        this.setSaveStatus('saved');

        // Ricarica la lista delle date per includere la nuova entry
        this.loadAllDates();
    }

    scheduleAutoSave() {
        if (this.saveTimeout) {
            clearTimeout(this.saveTimeout);
        }

        this.saveTimeout = setTimeout(() => {
            this.saveCurrentEntry();
        }, 2000); // Salva dopo 2 secondi di inattività
    }

    async saveCurrentEntry() {
        if (!this.currentEntry) return;

        this.currentEntry.content = this.editor.value;
        this.currentEntry.lastModified = new Date().toISOString();

        try {
            const result = await window.electronAPI.saveEntry(this.currentEntry);
            
            if (result.success) {
                this.setSaveStatus('saved');
                // Ricarica le entry per la data corrente
                await this.loadTodayEntries();
                // Aggiorna la sidebar
                await this.loadAllDates();
            } else {
                this.setSaveStatus('error');
                console.error('Errore nel salvare:', result.error);
            }
        } catch (error) {
            this.setSaveStatus('error');
            console.error('Errore nel salvare entry:', error);
        }
    }

    updateCharCount() {
        const count = this.editor.value.length;
        this.charCountEl.textContent = count;
    }

    updateDateDisplay() {
        // this.currentDateEl.textContent = this.formatDateHeader(this.currentDate);
    }

    updateEntryTime() {
        if (this.currentEntry) {
            this.entryTimeEl.textContent = this.formatTime(this.currentEntry.timestamp);
        }
    }

    setSaveStatus(status) {
        this.saveStatusEl.className = `save-status ${status}`;
        // Rimuovi il testo, mostra solo il pallino colorato
        this.saveStatusEl.textContent = '';
    }

    formatDateHeader(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (dateString === today.toISOString().split('T')[0]) {
            return 'Oggi';
        } else if (dateString === yesterday.toISOString().split('T')[0]) {
            return 'Ieri';
        } else {
            return date.toLocaleDateString('it-IT', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Gestione Dark Mode
    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        this.applyDarkMode();
        this.saveSettings();
    }

    applyDarkMode() {
        if (this.isDarkMode) {
            document.body.classList.add('dark-mode');
            this.darkModeBtn.classList.add('active');
            this.darkModeBtn.querySelector('.mode-icon').className = 'ph ph-sun mode-icon';
        } else {
            document.body.classList.remove('dark-mode');
            this.darkModeBtn.classList.remove('active');
            this.darkModeBtn.querySelector('.mode-icon').className = 'ph ph-moon mode-icon';
        }
    }

    // Gestione Zen Mode
    toggleZenMode() {
        this.isZenMode = !this.isZenMode;
        this.applyZenMode();
        this.saveSettings();
    }

    applyZenMode() {
        if (this.isZenMode) {
            document.body.classList.add('zen-mode');
            this.zenModeBtn.classList.add('active');
            this.zenModeBtn.querySelector('.mode-icon').className = 'ph ph-book-open mode-icon';
            
            // Applica configurazione zen mode se disponibile
            if (this.config && this.config.editor.zenMode) {
                if (this.editor) {
                    this.editor.style.fontSize = this.config.editor.zenMode.fontSize;
                    this.editor.style.lineHeight = this.config.editor.zenMode.lineHeight;
                }
                
                const editorContainer = document.querySelector('.editor-container');
                if (editorContainer) {
                    editorContainer.style.padding = this.config.editor.zenMode.padding;
                }
            }
        } else {
            document.body.classList.remove('zen-mode');
            this.zenModeBtn.classList.remove('active');
            this.zenModeBtn.querySelector('.mode-icon').className = 'ph ph-flower-lotus mode-icon';
            
            // Ripristina configurazione normale
            if (this.config) {
                if (this.editor) {
                    this.editor.style.fontSize = this.config.editor.fontSize;
                    this.editor.style.lineHeight = this.config.editor.lineHeight;
                }
                
                const editorContainer = document.querySelector('.editor-container');
                if (editorContainer) {
                    editorContainer.style.padding = '30px';
                }
            }
        }
    }

    // Gestione configurazione
    async loadConfig() {
        try {
            this.config = await window.electronAPI.getConfig();
            this.applyConfig();
        } catch (error) {
            console.error('Errore nel caricare la configurazione:', error);
        }
    }

    applyConfig() {
        if (!this.config) return;

        // Applica la configurazione dell'editor
        if (this.editor) {
            this.editor.style.maxWidth = this.config.editor.maxWidth;
            this.editor.style.fontSize = this.config.editor.fontSize;
            this.editor.style.lineHeight = this.config.editor.lineHeight;
            this.editor.style.margin = '0 auto';
            this.editor.style.display = 'block';
        }

        // Applica la configurazione della sidebar
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.style.width = this.config.sidebar.width;
        }
    }

    // Gestione impostazioni
    loadSettings() {
        const settings = localStorage.getItem('jour-settings');
        if (settings) {
            const parsed = JSON.parse(settings);
            this.isDarkMode = parsed.darkMode || false;
            this.isZenMode = parsed.zenMode || false;
            this.currentFontSize = parsed.fontSize || 16;
        }
        
        this.applyDarkMode();
        this.applyZenMode();
        this.applyFontSize();
    }

    saveSettings() {
        const settings = {
            darkMode: this.isDarkMode,
            zenMode: this.isZenMode,
            fontSize: this.currentFontSize
        };
        localStorage.setItem('jour-settings', JSON.stringify(settings));
    }

    // Gestione password e autenticazione
    showPasswordModal() {
        const modal = document.getElementById('password-modal');
        const form = document.getElementById('password-form');
        const input = document.getElementById('password-input');
        const error = document.getElementById('password-error');

        modal.classList.remove('hidden');
        input.focus();

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = input.value;

            if (!password) {
                this.showPasswordError('Inserisci una password');
                return;
            }

            try {
                const result = await window.electronAPI.verifyPassword(password);
                
                if (result.success) {
                    this.isAuthenticated = true;
                    this.hidePasswordModal();
                    await this.loadInitialData();
                } else {
                    this.showPasswordError(result.error || 'Password non corretta');
                    input.value = '';
                    input.focus();
                }
            } catch (error) {
                this.showPasswordError('Errore durante l\'autenticazione');
                console.error('Errore autenticazione:', error);
            }
        });
    }

    hidePasswordModal() {
        const modal = document.getElementById('password-modal');
        modal.classList.add('hidden');
    }

    showPasswordError(message) {
        const error = document.getElementById('password-error');
        error.textContent = message;
        
        // Rimuovi il messaggio dopo 3 secondi
        setTimeout(() => {
            error.textContent = '';
        }, 3000);
    }

    // Gestione AI Assistant
    async askAiAssistant() {
        const text = this.editor.value.trim();
        
        if (!text) {
            this.showAiBalloon('Scrivi qualcosa nel tuo diario prima di chiedere all\'assistente AI!');
            return;
        }

        // Mostra stato di caricamento
        this.showAiLoading();
        this.aiAssistantBtn.classList.add('active');
        this.aiAssistantBtn.disabled = true;
        this.setSaveStatus('thinking');
        
        try {
            const result = await window.electronAPI.askAiAssistant(text);
            
            if (result.success) {
                this.showAiBalloon(result.response);
            } else {
                this.showAiBalloon(`Errore: ${result.error}`);
            }
        } catch (error) {
            console.error('Errore nell\'interrogare l\'AI:', error);
            this.showAiBalloon('Errore di connessione con l\'assistente AI');
        } finally {
            // Rimuovi stato di caricamento
            this.hideAiLoading();
            this.aiAssistantBtn.classList.remove('active');
            this.aiAssistantBtn.disabled = false;
            this.setSaveStatus('saved');
        }
    }

    showAiLoading() {
        this.aiLoadingBar.classList.remove('hidden');
    }

    hideAiLoading() {
        this.aiLoadingBar.classList.add('hidden');
    }

    showAiBalloon(message) {
        this.aiResponseText.textContent = message;
        this.aiBalloon.classList.remove('hidden');
    }

    hideAiBalloon() {
        this.aiBalloon.classList.add('hidden');
    }

    // Gestione Font Size
    increaseFontSize() {
        if (this.currentFontSize < this.maxFontSize) {
            this.currentFontSize += 2;
            this.applyFontSize();
            this.saveSettings();
        }
    }

    decreaseFontSize() {
        if (this.currentFontSize > this.minFontSize) {
            this.currentFontSize -= 2;
            this.applyFontSize();
            this.saveSettings();
        }
    }

    applyFontSize() {
        if (this.editor) {
            this.editor.style.fontSize = `${this.currentFontSize}px`;
            
            // Aggiusta anche il line-height proporzionalmente
            const lineHeight = Math.max(1.2, this.currentFontSize * 0.1);
            this.editor.style.lineHeight = lineHeight.toString();
        }
    }
}

// Inizializza l'app quando il DOM è pronto
document.addEventListener('DOMContentLoaded', () => {
    new JourApp();
});
