import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

export class Bullet {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.velocity = { x: 0, y: 0 };
        this.speed = 600; // pixels per second
        this.radius = 4; // Collision radius
        this.active = false;
        this.isPlayerBullet = true; // true = player bullet, false = enemy bullet
        this.trailTimer = 0; // For trail spawning
        this.trailInterval = 0.02; // Spawn trail particle every 0.02 seconds

        // Visual representation
        this.graphics = new PIXI.Graphics();
        this.createBulletGraphics();
    }

    createBulletGraphics() {
        const g = this.graphics;
        g.clear();

        // Outer glow (soft halo)
        g.beginFill(0x00ffff, 0.15);
        g.drawCircle(0, 0, 8);
        g.endFill();

        // Mid glow
        g.beginFill(0x00ffff, 0.3);
        g.drawCircle(0, 0, 6);
        g.endFill();

        // Energy shell
        g.beginFill(0x00ffff, 0.8);
        g.drawCircle(0, 0, 4);
        g.endFill();

        // Bright ring
        g.beginFill(0x66ffff);
        g.drawCircle(0, 0, 3);
        g.endFill();

        // Hot white core
        g.beginFill(0xffffff);
        g.drawCircle(0, 0, 2);
        g.endFill();

        // Brilliant center point
        g.beginFill(0xffffff);
        g.drawCircle(0, 0, 1);
        g.endFill();

        this.graphics.visible = false;
    }

    createEnemyBulletGraphics() {
        const g = this.graphics;
        g.clear();

        // Outer glow (menacing red halo)
        g.beginFill(0xff0000, 0.2);
        g.drawCircle(0, 0, 9);
        g.endFill();

        // Mid glow
        g.beginFill(0xff4400, 0.4);
        g.drawCircle(0, 0, 7);
        g.endFill();

        // Energy shell (plasma look)
        g.beginFill(0xff4400);
        g.drawCircle(0, 0, 5);
        g.endFill();

        // Hot ring
        g.beginFill(0xff6600, 0.9);
        g.drawCircle(0, 0, 4);
        g.endFill();

        // Bright core
        g.beginFill(0xffaa00);
        g.drawCircle(0, 0, 2.5);
        g.endFill();

        // Brilliant yellow-white center
        g.beginFill(0xffffaa);
        g.drawCircle(0, 0, 1.5);
        g.endFill();

        this.graphics.visible = false;
    }

    spawn(x, y, velocityX, velocityY, isPlayerBullet = true) {
        this.position.x = x;
        this.position.y = y;
        this.velocity.x = velocityX;
        this.velocity.y = velocityY;
        this.active = true;
        this.isPlayerBullet = isPlayerBullet;

        // Update graphics based on bullet type
        if (isPlayerBullet) {
            this.createBulletGraphics();
        } else {
            this.createEnemyBulletGraphics();
        }

        this.graphics.visible = true;
        this.updatePosition();
    }

    update(deltaTime, particleSystem = null) {
        if (!this.active) return;

        // Move bullet
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;

        // Create trail particles
        if (particleSystem) {
            this.trailTimer += deltaTime;
            if (this.trailTimer >= this.trailInterval) {
                this.trailTimer = 0;
                this.createTrail(particleSystem);
            }
        }

        this.updatePosition();
    }

    createTrail(particleSystem) {
        const color = this.isPlayerBullet ? 0x00ffff : 0xff4400;
        const size = this.isPlayerBullet ? 3 : 4;

        // Create trail particle at current position
        particleSystem.emit(
            this.position.x,
            this.position.y,
            0, 0, // No velocity, stays in place
            0.2, // Short lifetime
            size,
            color
        );
    }

    updatePosition() {
        this.graphics.x = this.position.x;
        this.graphics.y = this.position.y;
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
        this.graphics.visible = false;
    }

    isActive() {
        return this.active;
    }

    getSprite() {
        return this.graphics;
    }
}

// Bullet Pool for performance
export class BulletPool {
    constructor(size = 100) {
        this.pool = [];
        this.size = size;

        // Pre-create bullets
        for (let i = 0; i < size; i++) {
            this.pool.push(new Bullet());
        }

        console.log(`BulletPool created with ${size} bullets`);
    }

    getBullet() {
        // Find an inactive bullet
        for (let bullet of this.pool) {
            if (!bullet.isActive()) {
                return bullet;
            }
        }

        // If all bullets are active, return null (or create more)
        console.warn('BulletPool exhausted!');
        return null;
    }

    getActiveBullets() {
        return this.pool.filter(b => b.isActive());
    }

    updateAll(deltaTime, particleSystem = null) {
        for (let bullet of this.pool) {
            if (bullet.isActive()) {
                bullet.update(deltaTime, particleSystem);
            }
        }
    }

    addToContainer(container) {
        for (let bullet of this.pool) {
            container.addChild(bullet.getSprite());
        }
    }

    clear() {
        for (let bullet of this.pool) {
            bullet.deactivate();
        }
    }
}
