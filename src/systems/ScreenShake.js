export class ScreenShake {
    constructor(container) {
        this.container = container;
        this.originalX = 0;
        this.originalY = 0;
        this.shakeAmount = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.shaking = false;
    }

    shake(intensity = 10, duration = 0.2) {
        // Store original position if not already shaking
        if (!this.shaking) {
            this.originalX = this.container.x;
            this.originalY = this.container.y;
        }

        // Set shake parameters (accumulate if already shaking)
        this.shakeAmount = Math.max(this.shakeAmount, intensity);
        this.shakeDuration = Math.max(this.shakeDuration, duration);
        this.shakeTimer = 0;
        this.shaking = true;
    }

    update(deltaTime) {
        if (!this.shaking) return;

        this.shakeTimer += deltaTime;

        if (this.shakeTimer >= this.shakeDuration) {
            // Shake complete, reset position
            this.container.x = this.originalX;
            this.container.y = this.originalY;
            this.shaking = false;
            this.shakeAmount = 0;
            this.shakeDuration = 0;
            this.shakeTimer = 0;
            return;
        }

        // Calculate shake intensity (decreases over time)
        const progress = this.shakeTimer / this.shakeDuration;
        const currentIntensity = this.shakeAmount * (1 - progress);

        // Apply random offset
        const offsetX = (Math.random() - 0.5) * currentIntensity * 2;
        const offsetY = (Math.random() - 0.5) * currentIntensity * 2;

        this.container.x = this.originalX + offsetX;
        this.container.y = this.originalY + offsetY;
    }

    isShaking() {
        return this.shaking;
    }
}
