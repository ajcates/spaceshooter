import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

export class Enemy {
    constructor(type = 'basic') {
        this.type = type;
        this.position = { x: 0, y: 0 };
        this.velocity = { x: 0, y: 0 };
        this.speed = 100; // pixels per second
        this.radius = 15; // Collision radius
        this.health = 1;
        this.maxHealth = 1;
        this.active = false;
        this.scoreValue = 10;
        this.baseColor = 0xffffff; // Original color before damage

        // Movement patterns
        this.movementType = 'straight'; // straight, sine, zigzag
        this.time = 0;
        this.amplitude = 50; // For sine wave movement

        // Death animation
        this.dying = false;
        this.deathTimer = 0;
        this.deathDuration = 0.5; // Half second death animation
        this.spinSpeed = 0;
        this.deathVelocityX = 0;
        this.deathVelocityY = 0;

        // Shooting mechanics
        this.canShoot = false;
        this.shootTimer = 0;
        this.shootInterval = 0;
        this.bulletSpeed = 300;

        // Dive bomber mechanics
        this.isDiveBomber = false;
        this.targetPosition = { x: 0, y: 0 };
        this.acceleration = 0;

        // Visual representation
        this.container = new PIXI.Container();
        this.graphics = new PIXI.Graphics();
        this.container.addChild(this.graphics);

        this.createEnemyGraphics();
    }

    createEnemyGraphics() {
        const g = this.graphics;
        g.clear();

        if (this.type === 'basic') {
            // Shadow
            g.beginFill(0x440000, 0.5);
            g.drawPolygon([1, 16, -11, -9, 13, -9]);
            g.endFill();

            // Main body with gradient
            g.beginFill(0xcc3333);
            g.drawPolygon([0, 15, -12, -10, 12, -10]);
            g.endFill();

            // Highlight layer
            g.beginFill(0xff4444, 0.8);
            g.drawPolygon([0, 10, -10, -8, 10, -8]);
            g.endFill();

            // Metallic edge
            g.lineStyle(1.5, 0xff8888, 0.6);
            g.moveTo(-12, -10);
            g.lineTo(0, 15);
            g.lineStyle(1.5, 0x882222, 0.4);
            g.moveTo(12, -10);
            g.lineTo(0, 15);

            // Dark core with glow
            g.beginFill(0xff0000, 0.3);
            g.drawCircle(0, 0, 7);
            g.endFill();
            g.beginFill(0x880000);
            g.drawCircle(0, 0, 5);
            g.endFill();

            // Gun barrel with detail
            g.beginFill(0x333333);
            g.drawRect(-2, 8, 4, 9);
            g.endFill();
            g.beginFill(0xffaa00);
            g.drawRect(-2, 8, 4, 7);
            g.endFill();
            g.beginFill(0xff6600);
            g.drawCircle(0, 15, 2);
            g.endFill();

            // Crisp outline
            g.lineStyle(1, 0xff6666, 0.9);
            g.drawPolygon([0, 15, -12, -10, 12, -10, 0, 15]);

            this.health = 2;
            this.maxHealth = 2;
            this.canShoot = true;
            this.shootInterval = 2.0;
            this.scoreValue = 15;
            this.baseColor = 0xff4444;
        } else if (this.type === 'fast') {
            // Shadow
            g.beginFill(0x442200, 0.5);
            g.drawPolygon([1, -11, 9, 1, 1, 13, -7, 1]);
            g.endFill();

            // Main body gradient
            g.beginFill(0xdd6600);
            g.drawPolygon([0, -12, 8, 0, 0, 12, -8, 0]);
            g.endFill();

            // Bright gradient overlay
            g.beginFill(0xff8800, 0.8);
            g.drawPolygon([0, -10, 6, 0, 0, 10, -6, 0]);
            g.endFill();

            // Hot spots
            g.beginFill(0xffaa00, 0.6);
            g.drawPolygon([0, -8, 4, 0, 0, 8, -4, 0]);
            g.endFill();

            // Metallic edges
            g.lineStyle(1.5, 0xffbb44, 0.7);
            g.moveTo(0, -12);
            g.lineTo(8, 0);
            g.lineStyle(1.5, 0x884400, 0.4);
            g.moveTo(0, 12);
            g.lineTo(-8, 0);

            // Glowing core
            g.beginFill(0xffcc00, 0.4);
            g.drawCircle(0, 0, 6);
            g.endFill();
            g.beginFill(0xffaa00);
            g.drawCircle(0, 0, 4);
            g.endFill();
            g.beginFill(0xffffaa, 0.9);
            g.drawCircle(-1, -1, 2);
            g.endFill();

            // Twin guns with glow
            g.beginFill(0x660000);
            g.drawRect(-5, 5, 3, 7);
            g.drawRect(2, 5, 3, 7);
            g.endFill();
            g.beginFill(0xff0000);
            g.drawRect(-5, 5, 3, 5);
            g.drawRect(2, 5, 3, 5);
            g.endFill();

            // Outline
            g.lineStyle(1, 0xff9944, 0.9);
            g.drawPolygon([0, -12, 8, 0, 0, 12, -8, 0, 0, -12]);

            this.health = 2;
            this.maxHealth = 2;
            this.speed = 150;
            this.canShoot = true;
            this.shootInterval = 1.5;
            this.scoreValue = 20;
            this.baseColor = 0xff8800;
        } else if (this.type === 'tank') {
            // Shadow
            g.beginFill(0x220000, 0.6);
            g.drawPolygon([1, 19, -15, -11, 17, -11]);
            g.endFill();

            // Main body gradient
            g.beginFill(0x662222);
            g.drawPolygon([0, 18, -16, -12, 16, -12]);
            g.endFill();

            // Highlight layer
            g.beginFill(0x884444, 0.8);
            g.drawPolygon([0, 15, -14, -10, 14, -10]);
            g.endFill();

            // Metallic armor plates with rivets
            g.beginFill(0x888888);
            g.drawRect(-10, -8, 20, 10);
            g.endFill();
            g.beginFill(0x666666, 0.7);
            g.drawRect(-9, -7, 18, 8);
            g.endFill();
            g.beginFill(0x999999);
            g.drawCircle(-8, -5, 1.5);
            g.drawCircle(8, -5, 1.5);
            g.drawCircle(-8, 0, 1.5);
            g.drawCircle(8, 0, 1.5);
            g.endFill();

            // Heavy cannon with barrel details
            g.beginFill(0x333333);
            g.drawRect(-3, 10, 6, 11);
            g.endFill();
            g.beginFill(0xff4400);
            g.drawRect(-3, 10, 6, 9);
            g.endFill();
            g.beginFill(0xff6600, 0.7);
            g.drawRect(-2, 10, 4, 6);
            g.endFill();
            g.beginFill(0x880000);
            g.drawCircle(0, 19, 3);
            g.endFill();

            // Glowing reactor core
            g.beginFill(0xff0000, 0.4);
            g.drawCircle(0, 0, 8);
            g.endFill();
            g.beginFill(0xff0000);
            g.drawCircle(0, 0, 6);
            g.endFill();
            g.beginFill(0xff6666, 0.9);
            g.drawCircle(-2, -2, 3);
            g.endFill();

            // Armor edges
            g.lineStyle(2, 0xaaaaaa, 0.6);
            g.moveTo(-10, -8);
            g.lineTo(-10, 2);
            g.lineStyle(1.5, 0x444444, 0.5);
            g.moveTo(10, -8);
            g.lineTo(10, 2);

            // Outline
            g.lineStyle(1, 0x995555, 0.9);
            g.drawPolygon([0, 18, -16, -12, 16, -12, 0, 18]);

            this.health = 5;
            this.maxHealth = 5;
            this.speed = 60;
            this.radius = 20;
            this.canShoot = true;
            this.shootInterval = 2.5;
            this.scoreValue = 50;
            this.baseColor = 0x884444;
        } else if (this.type === 'divebomber') {
            // Shadow
            g.beginFill(0x330033, 0.5);
            g.drawPolygon([1, -14, -9, -4, -7, 11, 1, 9, 9, 11, 11, -4]);
            g.endFill();

            // Main body gradient
            g.beginFill(0xdd00dd);
            g.drawPolygon([0, -15, -10, -5, -8, 10, 0, 8, 8, 10, 10, -5]);
            g.endFill();

            // Highlight overlay
            g.beginFill(0xff00ff, 0.8);
            g.drawPolygon([0, -13, -8, -3, -6, 7, 0, 6, 6, 7, 8, -3]);
            g.endFill();

            // Hot nose
            g.beginFill(0xff66ff, 0.7);
            g.drawPolygon([0, -15, -5, -8, 5, -8]);
            g.endFill();

            // Wing details
            g.lineStyle(1, 0xff88ff, 0.7);
            g.moveTo(-8, -2);
            g.lineTo(-10, -5);
            g.moveTo(8, -2);
            g.lineTo(10, -5);

            // Cockpit with detail
            g.beginFill(0xff00ff, 0.3);
            g.drawCircle(0, -5, 5);
            g.endFill();
            g.beginFill(0xaa00aa);
            g.drawCircle(0, -5, 4);
            g.endFill();
            g.beginFill(0xdd66dd, 0.8);
            g.drawCircle(-1, -6, 2);
            g.endFill();

            // Glowing cyan thrusters with gradient
            g.beginFill(0x00ffff, 0.4);
            g.drawCircle(-5, 8, 4);
            g.drawCircle(5, 8, 4);
            g.endFill();
            g.beginFill(0x00ffff, 0.8);
            g.drawCircle(-5, 8, 3);
            g.drawCircle(5, 8, 3);
            g.endFill();
            g.beginFill(0xaaffff);
            g.drawCircle(-5, 8, 1.5);
            g.drawCircle(5, 8, 1.5);
            g.endFill();

            // Outline
            g.lineStyle(1, 0xff66ff, 0.9);
            g.drawPolygon([0, -15, -10, -5, -8, 10, 0, 8, 8, 10, 10, -5, 0, -15]);

            this.health = 1;
            this.maxHealth = 1;
            this.speed = 80;
            this.isDiveBomber = true;
            this.acceleration = 200;
            this.canShoot = false;
            this.scoreValue = 25;
            this.baseColor = 0xff00ff;
        } else if (this.type === 'sniper') {
            // Shadow
            g.beginFill(0x003300, 0.5);
            g.drawPolygon([1, 13, -13, -7, -5, -11, 1, -7, 7, -11, 15, -7]);
            g.endFill();

            // Main body gradient
            g.beginFill(0x00cc00);
            g.drawPolygon([0, 12, -14, -8, -6, -12, 0, -8, 6, -12, 14, -8]);
            g.endFill();

            // Highlight overlay
            g.beginFill(0x00ff00, 0.8);
            g.drawPolygon([0, 10, -12, -6, -5, -10, 0, -6, 5, -10, 12, -6]);
            g.endFill();

            // Tech panels
            g.beginFill(0x00aa00, 0.6);
            g.drawPolygon([-10, -6, -13, -8, -8, -8]);
            g.drawPolygon([10, -6, 13, -8, 8, -8]);
            g.endFill();

            // Wing edge highlights
            g.lineStyle(1.5, 0x66ff66, 0.6);
            g.moveTo(-14, -8);
            g.lineTo(-6, -12);
            g.lineStyle(1.5, 0x006600, 0.4);
            g.moveTo(14, -8);
            g.lineTo(6, -12);

            // Glowing scope/sensor with rings
            g.beginFill(0xffff00, 0.3);
            g.drawCircle(0, -5, 7);
            g.endFill();
            g.beginFill(0xffff00);
            g.drawCircle(0, -5, 5);
            g.endFill();
            g.beginFill(0xff0000, 0.7);
            g.drawCircle(0, -5, 3);
            g.endFill();
            g.beginFill(0xffffaa);
            g.drawCircle(-1, -6, 1.5);
            g.endFill();

            // Tech rings around scope
            g.lineStyle(1, 0xffff66, 0.6);
            g.drawCircle(0, -5, 6);

            // Pulsing targeting laser
            g.lineStyle(2, 0xff0000, 0.8);
            g.moveTo(0, 0);
            g.lineTo(0, 15);
            g.lineStyle(1, 0xff6666, 0.4);
            g.moveTo(-1, 0);
            g.lineTo(-1, 15);
            g.moveTo(1, 0);
            g.lineTo(1, 15);

            // Long precision sniper rifle
            g.beginFill(0x003300);
            g.drawRect(-2, 10, 4, 11);
            g.endFill();
            g.beginFill(0x008800);
            g.drawRect(-2, 10, 4, 9);
            g.endFill();
            g.beginFill(0x00cc00, 0.7);
            g.drawRect(-1.5, 10, 3, 6);
            g.endFill();
            g.beginFill(0x660000);
            g.drawCircle(0, 19, 2.5);
            g.endFill();

            // Outline
            g.lineStyle(1, 0x44ff44, 0.9);
            g.drawPolygon([0, 12, -14, -8, -6, -12, 0, -8, 6, -12, 14, -8, 0, 12]);

            this.health = 1;
            this.maxHealth = 1;
            this.speed = 40;
            this.canShoot = true;
            this.shootInterval = 2.0;
            this.bulletSpeed = 400;
            this.scoreValue = 30;
            this.baseColor = 0x00ff00;
        }

        this.container.visible = false;
        this.updateDamageTint();
    }

    updateDamageTint() {
        // Calculate health percentage
        const healthPercent = this.health / this.maxHealth;

        // Target dark grey color
        const darkGrey = 0x333333;

        // Interpolate between base color and dark grey based on health
        const tintColor = this.lerpColor(this.baseColor, darkGrey, 1 - healthPercent);

        // Apply tint
        this.graphics.tint = tintColor;
    }

    lerpColor(color1, color2, t) {
        // Extract RGB components
        const r1 = (color1 >> 16) & 0xff;
        const g1 = (color1 >> 8) & 0xff;
        const b1 = color1 & 0xff;

        const r2 = (color2 >> 16) & 0xff;
        const g2 = (color2 >> 8) & 0xff;
        const b2 = color2 & 0xff;

        // Interpolate
        const r = Math.floor(r1 + (r2 - r1) * t);
        const g = Math.floor(g1 + (g2 - g1) * t);
        const b = Math.floor(b1 + (b2 - b1) * t);

        // Combine back into hex
        return (r << 16) | (g << 8) | b;
    }

    spawn(x, y, movementType = 'straight', playerPosition = null) {
        this.position.x = x;
        this.position.y = y;
        this.movementType = movementType;
        this.active = true;
        this.dying = false;
        this.time = 0;
        this.health = this.maxHealth;
        this.container.visible = true;
        this.container.rotation = 0;

        // Reset shooting timer with random offset so they don't all shoot at once
        this.shootTimer = Math.random() * this.shootInterval;

        // Set initial velocity based on movement type
        this.velocity.y = this.speed;
        this.velocity.x = 0;

        // For dive bombers, set target to player position
        if (this.isDiveBomber && playerPosition) {
            this.targetPosition.x = playerPosition.x;
            this.targetPosition.y = playerPosition.y;
        }

        // Reset tint to full health
        this.updateDamageTint();

        this.updatePosition();
    }

    update(deltaTime, bulletPool = null, particleSystem = null, playerPosition = null) {
        if (!this.active) return;

        this.time += deltaTime;

        // Death animation
        if (this.dying) {
            this.deathTimer += deltaTime;

            // Spin and fly backwards with velocity
            this.container.rotation += this.spinSpeed * deltaTime;
            this.position.x += this.deathVelocityX * deltaTime;
            this.position.y += this.deathVelocityY * deltaTime;
            this.container.alpha = 1 - (this.deathTimer / this.deathDuration);

            // Leave a smoke trail while dying
            if (particleSystem && Math.random() < 0.5) {
                let enemyColor = 0xff4444;
                if (this.type === 'fast') enemyColor = 0xff8800;
                else if (this.type === 'tank') enemyColor = 0x884444;

                particleSystem.emit(
                    this.position.x + (Math.random() - 0.5) * 10,
                    this.position.y + (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 30,
                    (Math.random() - 0.5) * 30,
                    0.3,
                    3,
                    enemyColor
                );
            }

            this.updatePosition();

            // Fully dead, deactivate
            if (this.deathTimer >= this.deathDuration) {
                this.deactivate();
            }
            return;
        }

        // Update shooting timer (pass player position for snipers)
        if (this.canShoot && bulletPool) {
            this.shootTimer -= deltaTime;
            if (this.shootTimer <= 0) {
                this.shoot(bulletPool, playerPosition);
                this.shootTimer = this.shootInterval;
            }
        }

        // Dive bomber special behavior - move toward target
        if (this.isDiveBomber && !this.dying) {
            const dx = this.targetPosition.x - this.position.x;
            const dy = this.targetPosition.y - this.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 5) {
                // Normalize and apply velocity
                const dirX = dx / distance;
                const dirY = dy / distance;

                // Accelerate toward target
                this.velocity.x += dirX * this.acceleration * deltaTime;
                this.velocity.y += dirY * this.acceleration * deltaTime;

                // Cap maximum speed
                const currentSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
                const maxSpeed = 300;
                if (currentSpeed > maxSpeed) {
                    this.velocity.x = (this.velocity.x / currentSpeed) * maxSpeed;
                    this.velocity.y = (this.velocity.y / currentSpeed) * maxSpeed;
                }

                this.position.x += this.velocity.x * deltaTime;
                this.position.y += this.velocity.y * deltaTime;

                // Rotate to face movement direction
                const angle = Math.atan2(this.velocity.y, this.velocity.x);
                this.container.rotation = angle + Math.PI / 2; // +90 degrees since sprite faces down
            }
        } else {
            // Update position based on movement pattern
            switch (this.movementType) {
                case 'straight':
                    this.position.y += this.velocity.y * deltaTime;
                    break;

                case 'sine':
                    this.position.y += this.velocity.y * deltaTime;
                    this.position.x += Math.sin(this.time * 3) * this.amplitude * deltaTime;
                    break;

                case 'zigzag':
                    this.position.y += this.velocity.y * deltaTime;
                    const zigzagSpeed = 100;
                    if (Math.floor(this.time * 2) % 2 === 0) {
                        this.position.x += zigzagSpeed * deltaTime;
                    } else {
                        this.position.x -= zigzagSpeed * deltaTime;
                    }
                    break;

                case 'diagonal-left':
                    this.position.y += this.velocity.y * deltaTime;
                    this.position.x -= 80 * deltaTime; // Move diagonally left
                    break;

                case 'diagonal-right':
                    this.position.y += this.velocity.y * deltaTime;
                    this.position.x += 80 * deltaTime; // Move diagonally right
                    break;
            }
        }

        this.updatePosition();
    }

    updatePosition() {
        this.container.x = this.position.x;
        this.container.y = this.position.y;
    }

    shoot(bulletPool, playerPosition = null) {
        if (!bulletPool) return;

        const bullet = bulletPool.getBullet();
        if (!bullet) return;

        // Shoot from bottom of enemy
        const bulletX = this.position.x;
        const bulletY = this.position.y + 20;

        // Sniper shoots aimed shots at player!
        if (this.type === 'sniper' && playerPosition) {
            const dx = playerPosition.x - bulletX;
            const dy = playerPosition.y - bulletY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0) {
                const velocityX = (dx / distance) * this.bulletSpeed;
                const velocityY = (dy / distance) * this.bulletSpeed;
                bullet.spawn(bulletX, bulletY, velocityX, velocityY, false);
            }
        } else {
            // Normal enemies shoot straight down
            bullet.spawn(bulletX, bulletY, 0, this.bulletSpeed, false);
        }
    }

    takeDamage(amount = 1) {
        if (this.dying) return false; // Already dying

        this.health -= amount;

        // Update tint to show damage
        this.updateDamageTint();

        if (this.health <= 0) {
            this.startDeathAnimation();
            return true; // Enemy destroyed
        }
        return false;
    }

    startDeathAnimation() {
        this.dying = true;
        this.deathTimer = 0;
        this.spinSpeed = 10 + Math.random() * 10; // Random spin speed
        this.container.alpha = 1;

        // Add some random horizontal velocity for more chaos!
        this.deathVelocityX = (Math.random() - 0.5) * 100; // Random horizontal movement
        this.deathVelocityY = -250 - Math.random() * 100; // Strong backwards velocity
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
        this.dying = false;
        this.container.visible = false;
        this.container.alpha = 1;
        this.container.rotation = 0;
    }

    isDying() {
        return this.dying;
    }

    isActive() {
        return this.active;
    }

    getSprite() {
        return this.container;
    }

    getScoreValue() {
        return this.scoreValue;
    }
}

// Enemy Pool for performance
export class EnemyPool {
    constructor(size = 50) {
        this.pool = [];
        this.size = size;

        // Pre-create enemies with different types
        const types = ['basic', 'fast', 'tank'];
        for (let i = 0; i < size; i++) {
            const type = types[Math.floor(Math.random() * types.length)];
            this.pool.push(new Enemy(type));
        }

        console.log(`EnemyPool created with ${size} enemies`);
    }

    getEnemy(type = 'basic') {
        // Find an inactive enemy of the requested type
        for (let enemy of this.pool) {
            if (!enemy.isActive() && enemy.type === type) {
                return enemy;
            }
        }

        // If no enemy of that type available, get any inactive enemy
        for (let enemy of this.pool) {
            if (!enemy.isActive()) {
                return enemy;
            }
        }

        console.warn('EnemyPool exhausted!');
        return null;
    }

    getActiveEnemies() {
        return this.pool.filter(e => e.isActive());
    }

    updateAll(deltaTime, bulletPool = null, particleSystem = null, playerPosition = null) {
        for (let enemy of this.pool) {
            if (enemy.isActive()) {
                enemy.update(deltaTime, bulletPool, particleSystem, playerPosition);
            }
        }
    }

    addToContainer(container) {
        for (let enemy of this.pool) {
            container.addChild(enemy.getSprite());
        }
    }

    clear() {
        for (let enemy of this.pool) {
            enemy.deactivate();
        }
    }
}
