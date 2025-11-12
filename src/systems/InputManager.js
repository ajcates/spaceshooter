export class InputManager {
    constructor(app) {
        this.app = app;
        this.touchActive = false;
        this.touchPosition = { x: 0, y: 0 };
        this.touchStartPosition = { x: 0, y: 0 };
        this.touchDelta = { x: 0, y: 0 };
        this.listeners = [];

        this.init();
    }

    init() {
        const canvas = this.app.view;

        // Touch events for mobile
        canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
        canvas.addEventListener('touchcancel', (e) => this.handleTouchEnd(e), { passive: false });

        // Mouse events for desktop testing
        canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));

        console.log('InputManager initialized');
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.touchActive = true;
        this.updateTouchPosition(touch.clientX, touch.clientY);

        // Record starting position
        this.touchStartPosition.x = this.touchPosition.x;
        this.touchStartPosition.y = this.touchPosition.y;
        this.touchDelta.x = 0;
        this.touchDelta.y = 0;

        this.notifyListeners('start', this.getTouchData());
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (!this.touchActive) return;
        const touch = e.touches[0];
        this.updateTouchPosition(touch.clientX, touch.clientY);

        // Calculate delta from start position
        this.touchDelta.x = this.touchPosition.x - this.touchStartPosition.x;
        this.touchDelta.y = this.touchPosition.y - this.touchStartPosition.y;

        this.notifyListeners('move', this.getTouchData());
    }

    handleTouchEnd(e) {
        e.preventDefault();
        this.touchActive = false;
        this.touchDelta.x = 0;
        this.touchDelta.y = 0;
        this.notifyListeners('end', this.getTouchData());
    }

    handleMouseDown(e) {
        this.touchActive = true;
        this.updateTouchPosition(e.clientX, e.clientY);

        // Record starting position
        this.touchStartPosition.x = this.touchPosition.x;
        this.touchStartPosition.y = this.touchPosition.y;
        this.touchDelta.x = 0;
        this.touchDelta.y = 0;

        this.notifyListeners('start', this.getTouchData());
    }

    handleMouseMove(e) {
        if (!this.touchActive) return;
        this.updateTouchPosition(e.clientX, e.clientY);

        // Calculate delta from start position
        this.touchDelta.x = this.touchPosition.x - this.touchStartPosition.x;
        this.touchDelta.y = this.touchPosition.y - this.touchStartPosition.y;

        this.notifyListeners('move', this.getTouchData());
    }

    handleMouseUp(e) {
        this.touchActive = false;
        this.touchDelta.x = 0;
        this.touchDelta.y = 0;
        this.notifyListeners('end', this.getTouchData());
    }

    updateTouchPosition(clientX, clientY) {
        // Convert screen coordinates to canvas coordinates
        const rect = this.app.view.getBoundingClientRect();
        const scaleX = this.app.screen.width / rect.width;
        const scaleY = this.app.screen.height / rect.height;

        this.touchPosition.x = (clientX - rect.left) * scaleX;
        this.touchPosition.y = (clientY - rect.top) * scaleY;
    }

    addListener(callback) {
        this.listeners.push(callback);
    }

    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }

    notifyListeners(event, data) {
        this.listeners.forEach(callback => {
            callback(event, data);
        });
    }

    getTouchData() {
        return {
            position: { ...this.touchPosition },
            startPosition: { ...this.touchStartPosition },
            delta: { ...this.touchDelta }
        };
    }

    isTouchActive() {
        return this.touchActive;
    }

    getTouchPosition() {
        return { ...this.touchPosition };
    }

    getTouchDelta() {
        return { ...this.touchDelta };
    }
}
