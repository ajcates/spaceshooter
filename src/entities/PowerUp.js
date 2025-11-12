import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

export const PowerUpTypes = {
    SPREAD_SHOT: 'spread_shot',
    RAPID_FIRE: 'rapid_fire',
    SHIELD: 'shield',
    BOMB: 'bomb',
    HEALTH: 'health'
};

export class PowerUp {
    constructor(type = PowerUpTypes.SPREAD_SHOT) {
        this.type = type;
        this.position = { x: 0, y: 0 };
        this.velocity = { x: 0, y: 100 }; // Slowly floats down
        this.radius = 15;
        this.active = false;
        this.pulseTimer = 0;

        // Visual
        this.container = new PIXI.Container();
        this.graphics = new PIXI.Graphics();
        this.glowGraphics = new PIXI.Graphics();
        this.container.addChild(this.glowGraphics);
        this.container.addChild(this.graphics);

        this.createGraphics();
    }

    createGraphics() {
        const g = this.graphics;
        const config = this.getConfig();

        g.clear();

        // Background glow
        g.beginFill(config.color, 0.2);
        g.drawCircle(0, 0, 16);
        g.endFill();

        // Shadow layer
        const darkerColor = this.darkenColor(config.color, 0.5);
        g.beginFill(darkerColor, 0.6);

        if (this.type === PowerUpTypes.SPREAD_SHOT) {
            g.drawPolygon([1, -11, -9, 1, -7, 9, 1, 11, 9, 9, 11, 1]);
        } else if (this.type === PowerUpTypes.RAPID_FIRE) {
            g.drawPolygon([1, -11, 5, -1, 9, -3, 3, 3, 5, 13, 1, 5, -3, 13, -1, 3, -7, -3, -3, -1]);
        } else if (this.type === PowerUpTypes.SHIELD) {
            g.drawPolygon([1, -11, 11, -7, 13, 5, 7, 13, -5, 13, -11, 5, -9, -7]);
        } else if (this.type === PowerUpTypes.BOMB) {
            const outerRadius = 13;
            const innerRadius = 7;
            for (let i = 0; i < 8; i++) {
                const angle = (Math.PI * 2 * i) / 8;
                const innerAngle = angle + Math.PI / 8;
                if (i === 0) g.moveTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                else g.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                g.lineTo(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius);
            }
            g.lineTo(0, -outerRadius);
        } else if (this.type === PowerUpTypes.HEALTH) {
            g.drawRect(-2, -9, 6, 20);
            g.drawRect(-9, -2, 20, 6);
        }
        g.endFill();

        // Main shape with metallic gradient
        g.beginFill(config.color, 0.9);

        if (this.type === PowerUpTypes.SPREAD_SHOT) {
            g.drawPolygon([0, -12, -10, 0, -8, 8, 0, 10, 8, 8, 10, 0]);
        } else if (this.type === PowerUpTypes.RAPID_FIRE) {
            g.drawPolygon([0, -12, 4, -2, 8, -4, 2, 2, 4, 12, 0, 4, -4, 12, -2, 2, -8, -4, -4, -2]);
        } else if (this.type === PowerUpTypes.SHIELD) {
            g.drawPolygon([0, -12, 10, -8, 12, 4, 6, 12, -6, 12, -12, 4, -10, -8]);
        } else if (this.type === PowerUpTypes.BOMB) {
            const outerRadius = 12;
            const innerRadius = 6;
            for (let i = 0; i < 8; i++) {
                const angle = (Math.PI * 2 * i) / 8;
                const innerAngle = angle + Math.PI / 8;
                if (i === 0) g.moveTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                else g.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                g.lineTo(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius);
            }
            g.lineTo(0, -outerRadius);
        } else if (this.type === PowerUpTypes.HEALTH) {
            g.drawRect(-3, -10, 6, 20);
            g.drawRect(-10, -3, 20, 6);
        }
        g.endFill();

        // Metallic highlight layer
        const lighterColor = this.lightenColor(config.color);
        g.beginFill(lighterColor, 0.6);

        if (this.type === PowerUpTypes.SPREAD_SHOT) {
            g.drawPolygon([0, -12, -8, -2, -6, 4, 0, 6, 6, 4, 8, -2]);
        } else if (this.type === PowerUpTypes.RAPID_FIRE) {
            g.drawPolygon([0, -12, 3, -4, 6, -5, 1, 0, 3, 8, 0, 2, -3, 8, -1, 0, -6, -5, -3, -4]);
        } else if (this.type === PowerUpTypes.SHIELD) {
            g.drawPolygon([0, -12, 8, -6, 10, 2, 4, 8, -4, 8, -10, 2, -8, -6]);
        } else if (this.type === PowerUpTypes.BOMB) {
            const outerRadius = 10;
            const innerRadius = 5;
            for (let i = 0; i < 8; i++) {
                const angle = (Math.PI * 2 * i) / 8;
                const innerAngle = angle + Math.PI / 8;
                if (i === 0) g.moveTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                else g.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
                g.lineTo(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius);
            }
            g.lineTo(0, -outerRadius);
        } else if (this.type === PowerUpTypes.HEALTH) {
            g.drawRect(-2, -8, 4, 14);
            g.drawRect(-8, -2, 14, 4);
        }
        g.endFill();

        // Bright center icon
        g.beginFill(0xffffff, 0.3);
        g.drawCircle(0, 0, 5);
        g.endFill();
        g.beginFill(0xffffff, 0.9);
        g.drawCircle(0, 0, 3);
        g.endFill();

        // Metallic border ring
        g.lineStyle(2, config.color, 0.8);
        g.drawCircle(0, 0, 14);
        g.lineStyle(1, lighterColor, 0.6);
        g.drawCircle(0, 0, 13);

        this.container.visible = false;
    }

    darkenColor(color, factor) {
        const r = ((color >> 16) & 0xff) * factor;
        const g = ((color >> 8) & 0xff) * factor;
        const b = (color & 0xff) * factor;
        return (r << 16) | (g << 8) | b;
    }

    lightenColor(color) {
        const r = Math.min(255, ((color >> 16) & 0xff) + 100);
        const g = Math.min(255, ((color >> 8) & 0xff) + 100);
        const b = Math.min(255, (color & 0xff) + 100);
        return (r << 16) | (g << 8) | b;
    }

    getConfig() {
        switch (this.type) {
            case PowerUpTypes.SPREAD_SHOT:
                return { color: 0x00ffff, name: 'SPREAD SHOT' };
            case PowerUpTypes.RAPID_FIRE:
                return { color: 0xffff00, name: 'RAPID FIRE' };
            case PowerUpTypes.SHIELD:
                return { color: 0x00ff00, name: 'SHIELD' };
            case PowerUpTypes.BOMB:
                return { color: 0xff00ff, name: 'SMART BOMB' };
            case PowerUpTypes.HEALTH:
                return { color: 0xff0000, name: 'HEALTH' };
            default:
                return { color: 0xffffff, name: 'POWER UP' };
        }
    }

    spawn(x, y, type = null) {
        if (type) this.type = type;
        this.position.x = x;
        this.position.y = y;
        this.active = true;
        this.pulseTimer = 0;

        this.createGraphics();
        this.container.visible = true;
        this.updatePosition();
    }

    update(deltaTime, particleSystem = null) {
        if (!this.active) return;

        // Float downward
        this.position.y += this.velocity.y * deltaTime;

        // Pulse animation
        this.pulseTimer += deltaTime * 5;
        const scale = 1 + Math.sin(this.pulseTimer) * 0.2;
        this.container.scale.set(scale);
        this.container.rotation += deltaTime * 2;

        // Glow effect
        const glowAlpha = 0.3 + Math.sin(this.pulseTimer * 2) * 0.2;
        this.glowGraphics.clear();
        this.glowGraphics.beginFill(this.getConfig().color, glowAlpha);
        this.glowGraphics.drawCircle(0, 0, 20);
        this.glowGraphics.endFill();

        // Particle trail
        if (particleSystem && Math.random() < 0.3) {
            particleSystem.emit(
                this.position.x + (Math.random() - 0.5) * 10,
                this.position.y + (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20,
                0.5,
                2,
                this.getConfig().color
            );
        }

        this.updatePosition();
    }

    updatePosition() {
        this.container.x = this.position.x;
        this.container.y = this.position.y;
    }

    getBounds() {
        return {
            x: this.position.x,
            y: this.position.y,
            radius: this.radius
        };
    }

    deactivate() {
        this.active = false;
        this.container.visible = false;
    }

    isActive() {
        return this.active;
    }

    getSprite() {
        return this.container;
    }
}

// PowerUp Pool
export class PowerUpPool {
    constructor(size = 20) {
        this.pool = [];
        this.size = size;

        // Pre-create power-ups of different types
        const types = Object.values(PowerUpTypes);
        for (let i = 0; i < size; i++) {
            const type = types[i % types.length];
            this.pool.push(new PowerUp(type));
        }

        console.log(`PowerUpPool created with ${size} power-ups`);
    }

    getPowerUp(type = null) {
        // Find inactive power-up
        for (let powerup of this.pool) {
            if (!powerup.isActive()) {
                return powerup;
            }
        }
        return null;
    }

    getActivePowerUps() {
        return this.pool.filter(p => p.isActive());
    }

    updateAll(deltaTime, particleSystem = null) {
        for (let powerup of this.pool) {
            if (powerup.isActive()) {
                powerup.update(deltaTime, particleSystem);
            }
        }
    }

    addToContainer(container) {
        for (let powerup of this.pool) {
            container.addChild(powerup.getSprite());
        }
    }

    clear() {
        for (let powerup of this.pool) {
            powerup.deactivate();
        }
    }
}
