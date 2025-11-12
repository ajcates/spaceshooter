export class DebugConsole {
    constructor() {
        this.logs = [];
        this.maxLogs = 100;
        this.isVisible = false;
        this.container = null;
        this.logContainer = null;

        this.init();
        this.captureErrors();
    }

    init() {
        // Create console UI
        this.container = document.createElement('div');
        this.container.id = 'debug-console';
        this.container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 40%;
            background: rgba(0, 0, 0, 0.95);
            color: #0f0;
            font-family: 'Courier New', monospace;
            font-size: 11px;
            overflow: hidden;
            display: none;
            z-index: 10000;
            border-bottom: 2px solid #0f0;
            flex-direction: column;
        `;

        // Header with controls
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 8px;
            background: rgba(0, 255, 0, 0.1);
            border-bottom: 1px solid #0f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-shrink: 0;
        `;

        const title = document.createElement('span');
        title.textContent = '🐛 Debug Console';
        title.style.fontWeight = 'bold';

        const controls = document.createElement('div');
        controls.style.display = 'flex';
        controls.style.gap = '8px';

        // Copy button
        const copyBtn = this.createButton('📋 Copy', () => this.copyLogs());
        // Clear button
        const clearBtn = this.createButton('🗑️ Clear', () => this.clearLogs());
        // Close button
        const closeBtn = this.createButton('✕ Close', () => this.hide());

        controls.appendChild(copyBtn);
        controls.appendChild(clearBtn);
        controls.appendChild(closeBtn);

        header.appendChild(title);
        header.appendChild(controls);

        // Log container
        this.logContainer = document.createElement('div');
        this.logContainer.style.cssText = `
            flex: 1;
            overflow-y: auto;
            padding: 8px;
            font-size: 11px;
            line-height: 1.4;
        `;

        this.container.appendChild(header);
        this.container.appendChild(this.logContainer);
        document.body.appendChild(this.container);

        // Toggle button (always visible)
        const toggleBtn = document.createElement('button');
        toggleBtn.textContent = '🐛';
        toggleBtn.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: rgba(0, 255, 0, 0.2);
            border: 2px solid #0f0;
            color: #0f0;
            font-size: 20px;
            cursor: pointer;
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
        `;
        toggleBtn.addEventListener('click', () => this.toggle());
        document.body.appendChild(toggleBtn);

        this.addLog('info', 'Debug console initialized');
    }

    createButton(text, onClick) {
        const btn = document.createElement('button');
        btn.textContent = text;
        btn.style.cssText = `
            background: rgba(0, 255, 0, 0.2);
            border: 1px solid #0f0;
            color: #0f0;
            padding: 4px 8px;
            cursor: pointer;
            font-size: 10px;
            border-radius: 3px;
        `;
        btn.addEventListener('click', onClick);
        return btn;
    }

    captureErrors() {
        // Capture console methods
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;

        console.log = (...args) => {
            originalLog.apply(console, args);
            this.addLog('log', args.map(a => this.stringify(a)).join(' '));
        };

        console.error = (...args) => {
            originalError.apply(console, args);
            this.addLog('error', args.map(a => this.stringify(a)).join(' '));
        };

        console.warn = (...args) => {
            originalWarn.apply(console, args);
            this.addLog('warn', args.map(a => this.stringify(a)).join(' '));
        };

        // Capture uncaught errors
        window.addEventListener('error', (event) => {
            const stack = event.error?.stack || 'No stack trace available';
            this.addLog('error', `Uncaught Error: ${event.message}\n${stack}`);
            this.show();
        });

        // Capture unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            const reason = event.reason?.stack || event.reason || 'Unknown error';
            this.addLog('error', `Unhandled Promise Rejection: ${reason}`);
            this.show();
        });
    }

    stringify(obj) {
        if (obj === null) return 'null';
        if (obj === undefined) return 'undefined';
        if (typeof obj === 'string') return obj;
        if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj);
        if (obj instanceof Error) return obj.stack || obj.message;

        try {
            return JSON.stringify(obj, null, 2);
        } catch (e) {
            return String(obj);
        }
    }

    addLog(type, message) {
        const timestamp = new Date().toLocaleTimeString();
        this.logs.push({ type, message, timestamp });

        // Keep only last N logs
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }

        this.render();
    }

    render() {
        if (!this.logContainer) return;

        this.logContainer.innerHTML = '';

        this.logs.forEach(log => {
            const logEntry = document.createElement('div');
            logEntry.style.cssText = `
                margin-bottom: 4px;
                padding: 4px;
                border-left: 3px solid ${this.getTypeColor(log.type)};
                background: rgba(255, 255, 255, 0.03);
                word-wrap: break-word;
                white-space: pre-wrap;
            `;

            const header = document.createElement('div');
            header.style.cssText = `
                color: ${this.getTypeColor(log.type)};
                font-size: 10px;
                margin-bottom: 2px;
            `;
            header.textContent = `[${log.timestamp}] ${log.type.toUpperCase()}`;

            const content = document.createElement('div');
            content.style.color = '#ccc';
            content.textContent = log.message;

            logEntry.appendChild(header);
            logEntry.appendChild(content);
            this.logContainer.appendChild(logEntry);
        });

        // Auto-scroll to bottom
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    getTypeColor(type) {
        switch (type) {
            case 'error': return '#ff4444';
            case 'warn': return '#ffaa00';
            case 'info': return '#00aaff';
            default: return '#0f0';
        }
    }

    clearLogs() {
        this.logs = [];
        this.render();
        console.log('Logs cleared');
    }

    async copyLogs() {
        const text = this.logs.map(log =>
            `[${log.timestamp}] ${log.type.toUpperCase()}: ${log.message}`
        ).join('\n');

        try {
            await navigator.clipboard.writeText(text);
            this.addLog('info', '📋 Logs copied to clipboard!');
        } catch (err) {
            // Fallback for browsers that don't support clipboard API
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                this.addLog('info', '📋 Logs copied to clipboard!');
            } catch (e) {
                this.addLog('error', 'Failed to copy logs');
            }
            document.body.removeChild(textarea);
        }
    }

    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    show() {
        this.isVisible = true;
        this.container.style.display = 'flex';
    }

    hide() {
        this.isVisible = false;
        this.container.style.display = 'none';
    }
}
