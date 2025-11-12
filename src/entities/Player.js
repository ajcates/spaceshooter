import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

export class Player {
    constructor(x, y) {
        this.position = { x, y };
        this.targetPosition = { x, y };
        this.velocity = { x: 0, y: 0 };
        this.speed = 400; // pixels per second
        this.lerpFactor = 0.3; // Smooth following (0-1, higher = faster, increased for relative movement)
        this.radius = 15; // Collision radius
        this.health = 3;
        this.maxHealth = 3;

        // Shooting mechanics
        this.weaponType = 'normal'; // normal, spread, rapid
        this.shootCooldown = 0.15; // Seconds between shots
        this.shootTimer = 0;
        this.bulletSpeed = 600; // Bullet speed in pixels per second
        this.weaponTimer = 0; // Timer for power-up duration
        this.weaponDuration = 15; // Power-up lasts 15 seconds

        // Shield
        this.hasShield = false;
        this.shieldGraphics = null;

        // Effect timers
        this.thrustTimer = 0;
        this.thrustInterval = 0.03; // Engine particles every 0.03 seconds

        // Visual representation
        this.container = new PIXI.Container();
        this.graphics = new PIXI.Graphics();
        this.container.addChild(this.graphics);

        this.createShipGraphics();
    }

    createShipGraphics() {
        const g = this.graphics;
        g.clear();

        // Shadow layer for depth
        g.beginFill(0x003322, 0.6);
        g.drawPolygon([
            1, -19,
            -11, 11,
            -5, 9,
            1, 13,
            7, 9,
            13, 11
        ]);
        g.endFill();

        // Main ship body with gradient effect (darker base)
        g.beginFill(0x00cc77);
        g.drawPolygon([
            0, -20,      // Nose (top)
            -12, 10,     // Left wing
            -6, 8,       // Left indent
            0, 12,       // Bottom center
            6, 8,        // Right indent
            12, 10       // Right wing
        ]);
        g.endFill();

        // Lighter gradient overlay (top part)
        g.beginFill(0x00ffaa, 0.7);
        g.drawPolygon([
            0, -20,
            -10, 5,
            -5, 3,
            0, 5,
            5, 3,
            10, 5
        ]);
        g.endFill();

        // Metallic highlights on wings
        g.beginFill(0xaaffdd, 0.5);
        g.drawPolygon([-8, 2, -10, 8, -7, 6]);
        g.drawPolygon([8, 2, 10, 8, 7, 6]);
        g.endFill();

        // Cockpit with glow
        g.beginFill(0x0088ff, 0.3);
        g.drawCircle(0, -5, 6);
        g.endFill();
        g.beginFill(0x00ccff);
        g.drawCircle(0, -5, 4);
        g.endFill();
        g.beginFill(0xaaffff, 0.8);
        g.drawCircle(-1, -6, 2);
        g.endFill();

        // Engine glow with gradient (will pulse)
        g.beginFill(0xff6600, 0.4);
        g.drawPolygon([
            -7, 9,
            0, 18,
            7, 9
        ]);
        g.endFill();
        g.beginFill(0xff3300, 0.8);
        g.drawPolygon([
            -5, 10,
            0, 15,
            5, 10
        ]);
        g.endFill();
        g.beginFill(0xffaa00, 1);
        g.drawPolygon([
            -3, 10,
            0, 13,
            3, 10
        ]);
        g.endFill();

        // Wing panel lines
        g.lineStyle(1, 0x00ffcc, 0.8);
        g.moveTo(-8, 0);
        g.lineTo(-12, 10);
        g.moveTo(8, 0);
        g.lineTo(12, 10);
        g.moveTo(0, -15);
        g.lineTo(0, -10);

        // Metallic edge highlight
        g.lineStyle(2, 0xaaffff, 0.6);
        g.moveTo(-1, -20);
        g.lineTo(-10, 8);
        g.lineStyle(2, 0x006655, 0.4);
        g.moveTo(1, -19);
        g.lineTo(11, 9);

        // Crisp outline
        g.lineStyle(1, 0x00ffaa, 0.9);
        g.drawPolygon([
            0, -20,
            -12, 10,
            -6, 8,
            0, 12,
            6, 8,
            12, 10,
            0, -20
        ]);

        this.updatePosition();
    }

    setTarget(x, y) {
        this.targetPosition.x = x;
        this.targetPosition.y = y;
    }

    update(deltaTime, particleSystem = null) {
        // Smooth interpolation to target position
        const dx = this.targetPosition.x - this.position.x;
        const dy = this.targetPosition.y - this.position.y;

        // Use lerp for smooth following
        this.position.x += dx * this.lerpFactor;
        this.position.y += dy * this.lerpFactor;

        // Calculate velocity for effects (like trails)
        this.velocity.x = dx * this.lerpFactor / deltaTime;
        this.velocity.y = dy * this.lerpFactor / deltaTime;

        // Update shooting timer
        if (this.shootTimer > 0) {
            this.shootTimer -= deltaTime;
        }

        // Update weapon power-up timer
        if (this.weaponTimer > 0) {
            this.weaponTimer -= deltaTime;
            if (this.weaponTimer <= 0) {
                this.weaponType = 'normal';
                this.shootCooldown = 0.15;
            }
        }

        // Update shield visual
        if (this.hasShield) {
            this.updateShield(deltaTime);
        }

        // Create engine thrust particles
        if (particleSystem) {
            this.thrustTimer += deltaTime;
            if (this.thrustTimer >= this.thrustInterval) {
                this.thrustTimer = 0;
                this.createEngineThrust(particleSystem);
            }
        }

        this.updatePosition();
        this.animateEngine(deltaTime);
    }

    createEngineThrust(particleSystem) {
        // Create thrust particles from the back of the ship
        const thrustX = this.position.x + (Math.random() - 0.5) * 8;
        const thrustY = this.position.y + 12; // Behind the ship

        const colors = [0xff3300, 0xff6600, 0xff9900, 0xffcc00];
        const color = colors[Math.floor(Math.random() * colors.length)];

        particleSystem.emit(
            thrustX,
            thrustY,
            (Math.random() - 0.5) * 30, // Small horizontal spread
            50 + Math.random() * 50, // Downward velocity
            0.3 + Math.random() * 0.2, // Short lifetime
            2 + Math.random() * 2,
            color
        );
    }

    canShoot() {
        return this.shootTimer <= 0;
    }

    shoot(bulletPool, particleSystem = null) {
        if (!this.canShoot()) return null;

        // Shoot based on weapon type
        let result = null;
        switch (this.weaponType) {
            case 'spread':
                result = this.shootSpread(bulletPool, particleSystem);
                break;
            case 'rapid':
                result = this.shootNormal(bulletPool, particleSystem);
                break;
            default:
                result = this.shootNormal(bulletPool, particleSystem);
        }

        // Reset cooldown
        this.shootTimer = this.shootCooldown;

        return result;
    }

    shootNormal(bulletPool, particleSystem) {
        const bullet = bulletPool.getBullet();
        if (!bullet) return null;

        const bulletX = this.position.x;
        const bulletY = this.position.y - 25;

        bullet.spawn(bulletX, bulletY, 0, -this.bulletSpeed, true);

        // Muzzle flash
        this.createMuzzleFlash(bulletX, bulletY, particleSystem);

        return bullet;
    }

    shootSpread(bulletPool, particleSystem) {
        // Fire 5 bullets in a spread pattern
        const angles = [-0.4, -0.2, 0, 0.2, 0.4]; // Radians
        const bulletY = this.position.y - 25;

        for (let angle of angles) {
            const bullet = bulletPool.getBullet();
            if (!bullet) continue;

            const velocityX = Math.sin(angle) * this.bulletSpeed;
            const velocityY = -Math.cos(angle) * this.bulletSpeed;

            bullet.spawn(this.position.x, bulletY, velocityX, velocityY, true);
        }

        // Bigger muzzle flash for spread
        this.createMuzzleFlash(this.position.x, bulletY, particleSystem, 25);

        return true;
    }

    createMuzzleFlash(x, y, particleSystem, count = 15) {
        if (!particleSystem) return;

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 100 + Math.random() * 100;
            particleSystem.emit(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed - 200,
                0.15 + Math.random() * 0.1,
                2 + Math.random() * 2,
                Math.random() > 0.5 ? 0x00ffff : 0xffffff
            );
        }
    }

    animateEngine(deltaTime) {
        // Pulse the engine glow
        const pulseSpeed = 10;
        const pulse = Math.sin(Date.now() * 0.01 * pulseSpeed) * 0.3 + 0.7;

        // Update engine glow alpha
        if (this.graphics.children.length > 0) {
            // This is a simple animation, we'll redraw if needed
            // For now, the static graphics are good enough
        }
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

    collectPowerUp(type, particleSystem = null) {
        // Apply power-up effects based on type
        switch (type) {
            case 'spread_shot':
                this.weaponType = 'spread';
                this.weaponTimer = this.weaponDuration;
                this.shootCooldown = 0.15;
                break;

            case 'rapid_fire':
                this.weaponType = 'rapid';
                this.weaponTimer = this.weaponDuration;
                this.shootCooldown = 0.05; // Much faster!
                break;

            case 'shield':
                this.activateShield();
                break;

            case 'bomb':
                return 'bomb'; // Return to game to trigger smart bomb

            case 'health':
                if (this.health < this.maxHealth) {
                    this.health++;
                    // Health restore particle effect
                    if (particleSystem) {
                        for (let i = 0; i < 30; i++) {
                            const angle = Math.random() * Math.PI * 2;
                            const speed = 50 + Math.random() * 100;
                            particleSystem.emit(
                                this.position.x,
                                this.position.y,
                                Math.cos(angle) * speed,
                                Math.sin(angle) * speed,
                                0.5,
                                3,
                                0x00ff00
                            );
                        }
                    }
                }
                break;
        }

        return type;
    }

    activateShield() {
        this.hasShield = true;

        // Create shield graphics if it doesn't exist
        if (!this.shieldGraphics) {
            this.shieldGraphics = new PIXI.Graphics();
            this.container.addChild(this.shieldGraphics);
        }

        this.shieldGraphics.visible = true;
    }

    updateShield(deltaTime) {
        if (!this.shieldGraphics) return;

        // Rotating shield effect
        this.shieldGraphics.clear();
        this.shieldGraphics.lineStyle(3, 0x00ff00, 0.8);
        this.shieldGraphics.drawCircle(0, 0, 25);

        // Pulse effect
        const pulse = Math.sin(Date.now() * 0.005) * 0.3 + 0.7;
        this.shieldGraphics.alpha = pulse;

        // Rotate
        this.shieldGraphics.rotation += deltaTime * 3;

        // Add hexagon pattern
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 + this.shieldGraphics.rotation;
            const x1 = Math.cos(angle) * 25;
            const y1 = Math.sin(angle) * 25;
            const x2 = Math.cos(angle + Math.PI / 3) * 25;
            const y2 = Math.sin(angle + Math.PI / 3) * 25;

            this.shieldGraphics.lineStyle(2, 0x00ff00, 0.5);
            this.shieldGraphics.moveTo(x1, y1);
            this.shieldGraphics.lineTo(x2, y2);
        }
    }

    removeShield(particleSystem = null) {
        this.hasShield = false;
        if (this.shieldGraphics) {
            this.shieldGraphics.visible = false;

            // Shield break effect
            if (particleSystem) {
                for (let i = 0; i < 50; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 100 + Math.random() * 150;
                    particleSystem.emit(
                        this.position.x,
                        this.position.y,
                        Math.cos(angle) * speed,
                        Math.sin(angle) * speed,
                        0.5,
                        3,
                        0x00ff00
                    );
                }
            }
        }
    }

    takeDamage(amount = 1, particleSystem = null) {
        // Shield blocks damage
        if (this.hasShield) {
            this.removeShield(particleSystem);
            return false; // Not dead
        }

        this.health -= amount;
        this.flashDamage();
        return this.health <= 0;
    }

    flashDamage() {
        // Visual feedback for taking damage
        this.graphics.tint = 0xff0000;
        setTimeout(() => {
            this.graphics.tint = 0xffffff;
        }, 100);
    }

    getWeaponTimeRemaining() {
        return Math.max(0, this.weaponTimer);
    }

    getSprite() {
        return this.container;
    }

    destroy() {
        this.container.destroy();
    }
}
