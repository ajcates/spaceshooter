import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

class BossComponent extends PIXI.Graphics {
    constructor(health) {
        super();
        this.health = health;
        this.maxHealth = health;
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        return this.health === 0;
    }

    getBounds() {
        return super.getBounds();
    }
}

export class Boss {
    constructor(app, enemyPool, bulletPool, particleSystem) {
        this.app = app;
        this.enemyPool = enemyPool;
        this.bulletPool = bulletPool;
        this.particleSystem = particleSystem;
        this.container = new PIXI.Container();
        this.container.x = this.app.screen.width / 2;
        this.container.y = -300; // Start off-screen

        this.health = 1000;
        this.maxHealth = 1000;
        this.isAlive = true;
        this.introComplete = false;

        this.weakSpots = [];
        this.shipBays = [];

        this.shieldGraphics = new PIXI.Graphics();
        this.shieldHealth = 500;
        this.maxShieldHealth = 500;
        this.shieldActive = true;

        this.createBossGraphics();
        this.container.addChild(this.shieldGraphics);

        // Intro animation
        this.introAnimation();
    }

    createBossGraphics() {
        // Main station body (smaller and more detailed)
        const body = new PIXI.Graphics();
        body.beginFill(0x333344); // Darker base
        body.lineStyle(2, 0x555566); // Subtle outline
        body.drawCircle(0, 0, 120); // Reduced from 180
        body.endFill();
        body.beginFill(0x222233);
        body.drawCircle(0, 0, 90); // Reduced from 140
        body.endFill();
        this.container.addChild(body);

        // Central core (pulsing)
        const core = new PIXI.Graphics();
        core.beginFill(0xff4400); // More orange-red
        core.drawCircle(0, 0, 25); // Reduced from 40
        core.endFill();
        this.container.addChild(core);
        this.core = core; // Save for animation

        // Weak spots (turrets, smaller and more distinct)
        const weakSpotPositions = [
            { x: -100, y: 0 }, { x: 100, y: 0 },
            { x: 0, y: -100 }, { x: 0, y: 100 }
        ];

        weakSpotPositions.forEach(pos => {
            const weakSpot = new BossComponent(100);
            weakSpot.beginFill(0x222233);
            weakSpot.lineStyle(2, 0x00ffff); // Cyan outline
            weakSpot.drawCircle(pos.x, pos.y, 20); // Reduced from 25
            weakSpot.endFill();

            // Inner turret barrel
            weakSpot.beginFill(0x00ff00);
            weakSpot.drawCircle(pos.x, pos.y, 8);
            weakSpot.endFill();

            this.container.addChild(weakSpot);
            this.weakSpots.push(weakSpot);
        });

        // Ship bays (more integrated design)
        const shipBayPositions = [
            { x: -60, y: -60 }, { x: 60, y: -60 },
            { x: -60, y: 60 }, { x: 60, y: 60 }
        ];

        shipBayPositions.forEach(pos => {
            const shipBay = new PIXI.Graphics();
            shipBay.beginFill(0x111122);
            shipBay.lineStyle(2, 0x444455);
            // Angled design
            shipBay.moveTo(pos.x - 20, pos.y - 15);
            shipBay.lineTo(pos.x + 20, pos.y - 15);
            shipBay.lineTo(pos.x + 15, pos.y + 15);
            shipBay.lineTo(pos.x - 15, pos.y + 15);
            shipBay.closePath();
            shipBay.endFill();
            this.container.addChild(shipBay);
            this.shipBays.push(shipBay);
        });
    }

    introAnimation() {
        const targetY = 250;
        const duration = 4000; // 4 seconds
        let elapsed = 0;

        const ticker = (delta) => {
            elapsed += delta / 60 * 1000;
            const progress = Math.min(1, elapsed / duration);
            this.container.y = -300 + (targetY - (-300)) * progress;

            if (progress === 1) {
                this.app.ticker.remove(ticker);
                this.introComplete = true;
            }
        };

        this.app.ticker.add(ticker);
    }

    update(deltaTime) {
        if (!this.isAlive || !this.introComplete) return;

        // Pulse animation for the core
        if (this.core) {
            const scale = 1 + Math.sin(Date.now() * 0.005) * 0.1;
            this.core.scale.set(scale);
        }

        this.updateShield(deltaTime);
        this.spawnEnemies(deltaTime);
        this.attack(deltaTime);
    }

    attack(deltaTime) {
        this.attackTimer = (this.attackTimer || 0) + deltaTime;
        if (this.attackTimer > 2) { // Attack every 2 seconds
            this.attackTimer = 0;

            const attackType = Math.random() > 0.5 ? 'turrets' : 'main_cannon';
            if (attackType === 'turrets') {
                this.fireWeakSpotTurrets();
            } else {
                this.fireMainCannon();
            }
        }
    }

    fireWeakSpotTurrets() {
        this.weakSpots.forEach(ws => {
            if (ws.health > 0) {
                const spawnPos = this.container.toGlobal(ws.position);
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI * 2 / 6) * i;
                    const bullet = this.bulletPool.getBullet();
                    if (bullet) {
                        bullet.spawn(spawnPos.x, spawnPos.y, Math.cos(angle) * 200, Math.sin(angle) * 200, false);
                    }
                }
            }
        });
    }

    fireMainCannon() {
        const spawnPos = this.container.toGlobal({ x: 0, y: 0 });
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 / 12) * i;
            const bullet = this.bulletPool.getBullet();
            if (bullet) {
                bullet.spawn(spawnPos.x, spawnPos.y, Math.cos(angle) * 300, Math.sin(angle) * 300, false);
            }
        }
    }

    takeDamage(amount, weakSpot = null) {
        if (this.shieldActive) {
            this.shieldHealth -= amount;
            if (this.shieldHealth <= 0) {
                this.shieldActive = false;
                this.particleSystem.createBurst(this.container.x, this.container.y, 100, 0x00ffff);
            }
            return;
        }

        if (weakSpot && weakSpot.health > 0) {
            if (weakSpot.takeDamage(amount)) {
                // Weak spot destroyed
                this.health -= 250; // Reduce main health
                weakSpot.visible = false;
                const globalWsPos = weakSpot.getGlobalPosition();
                this.particleSystem.createBurst(globalWsPos.x, globalWsPos.y, 50, 0x00ff00);
                if (this.health <= 0) {
                    this.destroy();
                }
            }
        }
    }

    destroy() {
        this.isAlive = false;
        this.container.destroy();
    }

    spawnEnemies(deltaTime) {
        // Simple timer to spawn enemies from ship bays
        this.spawnTimer = (this.spawnTimer || 0) + deltaTime;
        if (this.spawnTimer > 5) { // Spawn every 5 seconds
            this.spawnTimer = 0;
            this.shipBays.forEach(bay => {
                const enemy = this.enemyPool.getEnemy('basic');
                if (enemy) {
                    const spawnPos = this.container.toGlobal(bay.position);
                    enemy.spawn(spawnPos.x, spawnPos.y, 'straight');
                }
            });
        }
    }

    updateShield(deltaTime) {
        if (!this.shieldActive) {
            this.shieldGraphics.visible = false;
            return;
        }
        this.shieldGraphics.visible = true;

        const pulse = Math.sin(Date.now() * 0.002) * 0.2 + 0.8;
        const alpha = (this.shieldHealth / this.maxShieldHealth) * 0.7;

        this.shieldGraphics.clear();
        this.shieldGraphics.lineStyle(5, 0x00ffff, alpha * pulse);
        this.shieldGraphics.drawCircle(0, 0, 200);
    }

    getSprite() {
        return this.container;
    }
}
