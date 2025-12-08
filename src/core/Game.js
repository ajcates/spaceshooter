import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';
import { Player } from '../entities/Player.js';
import { BulletPool } from '../entities/Bullet.js';
import { EnemyPool } from '../entities/Enemy.js';
import { PowerUpPool, PowerUpTypes } from '../entities/PowerUp.js';
import { InputManager } from '../systems/InputManager.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { EnemySpawner } from '../systems/EnemySpawner.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { ScreenShake } from '../systems/ScreenShake.js';
import { GameStateManager, GameStates } from './GameState.js';
import { Boss } from '../entities/Boss.js';

export class Game {
    constructor(container) {
        this.container = container;
        this.app = null;
        this.lastTime = performance.now();
        this.isRunning = false;

        // Game systems
        this.player = null;
        this.boss = null;
        this.inputManager = null;
        this.collisionSystem = null;
        this.gameState = null;
        this.bulletPool = null;
        this.enemyPool = null;
        this.powerUpPool = null;
        this.enemySpawner = null;
        this.particleSystem = null;
        this.screenShake = null;

        // Game boundaries
        this.boundaries = {
            margin: 30 // Keep player within screen with margin
        };

        // Track player start position for relative movement
        this.playerStartPosition = { x: 0, y: 0 };

        // Background scrolling
        this.stars = [];
        this.starScrollSpeed = 100; // pixels per second

        // Combo system
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = 2.0; // Seconds before combo resets
        this.comboText = null;

        // Boss UI
        this.bossHealthBar = null;
        this.bossShieldBar = null;

        this.init();
    }

    init() {
        // Get viewport dimensions for portrait mode
        const width = Math.min(window.innerWidth, 600); // Max width for portrait
        const height = window.innerHeight;

        // Create Pixi application
        this.app = new PIXI.Application({
            width,
            height,
            backgroundColor: 0x000000,
            resolution: window.devicePixelRatio || 1,
            autoDensity: true,
            antialias: true
        });

        // Add canvas to container
        this.container.appendChild(this.app.view);

        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());

        // Set up game scene
        this.setupScene();
    }

    setupScene() {
        // Create game layers
        this.backgroundLayer = new PIXI.Container();
        this.gameLayer = new PIXI.Container();
        this.uiLayer = new PIXI.Container();

        this.app.stage.addChild(this.backgroundLayer);
        this.app.stage.addChild(this.gameLayer);
        this.app.stage.addChild(this.uiLayer);

        // Initialize systems
        this.initSystems();

        // Create background
        this.createBackground();

        // Create player
        this.createPlayer();

        // Create UI
        this.createUI();
    }

    initSystems() {
        // Input system
        this.inputManager = new InputManager(this.app);
        this.inputManager.addListener((event, position) => {
            this.handleInput(event, position);
        });

        // Collision system
        this.collisionSystem = new CollisionSystem();

        // Game state
        this.gameState = new GameStateManager();
        this.gameState.addListener((oldState, newState) => {
            this.handleStateChange(oldState, newState);
        });

        // Bullet pool
        this.bulletPool = new BulletPool(100);
        this.bulletPool.addToContainer(this.gameLayer);

        // Enemy pool
        this.enemyPool = new EnemyPool(50);
        this.enemyPool.addToContainer(this.gameLayer);

        // Power-up pool
        this.powerUpPool = new PowerUpPool(20);
        this.powerUpPool.addToContainer(this.gameLayer);

        // Enemy spawner with spawn effect callback
        this.enemySpawner = new EnemySpawner(
            this.app.screen.width,
            this.app.screen.height,
            this.enemyPool,
            (enemy, x, y) => this.onEnemySpawn(enemy, x, y)
        );

        // Particle system (LUDICROUS MODE - 5x particles!)
        this.particleSystem = new ParticleSystem(2500);
        this.particleSystem.addToContainer(this.gameLayer);

        // Screen shake (applied to entire stage)
        this.screenShake = new ScreenShake(this.app.stage);

        console.log('All game systems initialized');
    }

    createBackground() {
        // Create realistic multi-layer starfield with 400 stars
        for (let i = 0; i < 400; i++) {
            const star = new PIXI.Graphics();

            // Depth layer (1 = far, 3 = near)
            const depth = Math.random();
            let layer;
            if (depth < 0.5) layer = 1; // Far stars (50%)
            else if (depth < 0.85) layer = 2; // Mid stars (35%)
            else layer = 3; // Near stars (15%)

            // Size based on depth
            const baseSize = layer === 1 ? 0.5 + Math.random() * 0.5 :
                            layer === 2 ? 1 + Math.random() * 1.5 :
                            2 + Math.random() * 2;

            // Realistic star colors based on temperature
            let color;
            const temp = Math.random();
            if (temp < 0.6) color = 0xffffff; // White (most common)
            else if (temp < 0.75) color = 0xffffdd; // Pale yellow
            else if (temp < 0.85) color = 0xaaccff; // Blue-white
            else if (temp < 0.93) color = 0xffddaa; // Orange
            else color = 0xffaaaa; // Red

            // Draw star with soft glow
            const alpha = 0.4 + Math.random() * 0.6;

            // Outer glow
            star.beginFill(color, alpha * 0.2);
            star.drawCircle(0, 0, baseSize * 2);
            star.endFill();

            // Inner bright core
            star.beginFill(color, alpha);
            star.drawCircle(0, 0, baseSize);
            star.endFill();

            star.x = Math.random() * this.app.screen.width;
            star.y = Math.random() * this.app.screen.height;

            // Store properties for animation
            star.layer = layer;
            star.baseSize = baseSize;
            star.baseAlpha = alpha;
            star.speed = layer * 30 + Math.random() * 20; // Parallax based on depth
            star.twinklePhase = Math.random() * Math.PI * 2; // Random phase for twinkling
            star.twinkleSpeed = 1 + Math.random() * 2;

            this.backgroundLayer.addChild(star);
            this.stars.push(star);
        }

        // Add some distant nebula clouds
        for (let i = 0; i < 8; i++) {
            const nebula = new PIXI.Graphics();
            const nebulaColors = [0x1a0033, 0x001a33, 0x331a00, 0x1a3300];
            const color = nebulaColors[Math.floor(Math.random() * nebulaColors.length)];

            const x = Math.random() * this.app.screen.width;
            const y = Math.random() * this.app.screen.height;
            const radius = 40 + Math.random() * 80;

            // Soft gradient cloud
            nebula.beginFill(color, 0.15);
            nebula.drawCircle(0, 0, radius);
            nebula.endFill();
            nebula.beginFill(color, 0.08);
            nebula.drawCircle(0, 0, radius * 1.5);
            nebula.endFill();

            nebula.x = x;
            nebula.y = y;
            nebula.speed = 10 + Math.random() * 10; // Very slow

            this.backgroundLayer.addChild(nebula);
            this.stars.push(nebula);
        }
    }

    updateBackground(deltaTime) {
        // Scroll stars downward with parallax and twinkling
        this.stars.forEach(star => {
            star.y += star.speed * deltaTime;

            // Wrap around to top when off screen
            if (star.y > this.app.screen.height + 10) {
                star.y = -10;
                star.x = Math.random() * this.app.screen.width;
            }

            // Twinkling effect for stars (not nebulas)
            if (star.twinklePhase !== undefined) {
                star.twinklePhase += deltaTime * star.twinkleSpeed;
                const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7; // 0.4 to 1.0
                star.alpha = star.baseAlpha * twinkle;

                // Subtle size pulsing
                const pulse = Math.sin(star.twinklePhase * 0.5) * 0.15 + 1; // 0.85 to 1.15
                star.scale.set(pulse);
            }
        });
    }

    createPlayer() {
        const startX = this.app.screen.width / 2;
        const startY = this.app.screen.height - 100;

        this.player = new Player(startX, startY);
        this.gameLayer.addChild(this.player.getSprite());

        console.log('Player created at', startX, startY);
    }

    onEnemySpawn(enemy, x, y) {
        // Create warning flash and particles at spawn location
        // Red warning circle
        const colors = [0xff0000, 0xff4400, 0xff8800];

        for (let i = 0; i < 40; i++) {
            const angle = (Math.PI * 2 * i) / 40;
            const speed = 100 + Math.random() * 100;
            this.particleSystem.emit(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                0.3 + Math.random() * 0.2,
                2 + Math.random() * 2,
                colors[Math.floor(Math.random() * colors.length)]
            );
        }

        // Small screen flash
        this.screenShake.shake(2, 0.1);
    }

    createUI() {
        // Score display
        const style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 24,
            fill: 0xffffff,
            align: 'left'
        });

        this.scoreText = new PIXI.Text('Score: 0', style);
        this.scoreText.x = 10;
        this.scoreText.y = 10;
        this.uiLayer.addChild(this.scoreText);

        // Health display
        this.healthText = new PIXI.Text('Health: 3', style);
        this.healthText.x = 10;
        this.healthText.y = 40;
        this.uiLayer.addChild(this.healthText);

        // Weapon display
        this.weaponText = new PIXI.Text('Weapon: Normal', style);
        this.weaponText.x = 10;
        this.weaponText.y = 70;
        this.uiLayer.addChild(this.weaponText);

        // Combo display (smaller, cleaner, animated)
        const comboStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 36,
            fill: 0xffaa00, // Simple orange/gold
            align: 'center',
            stroke: 0x000000,
            strokeThickness: 4,
            fontWeight: 'bold'
        });

        this.comboText = new PIXI.Text('', comboStyle);
        this.comboText.anchor.set(0.5);
        this.comboText.x = this.app.screen.width / 2;
        this.comboText.y = this.app.screen.height / 3;
        this.comboText.alpha = 0.7; // Semi-transparent
        this.comboText.visible = false;
        this.comboAnimPhase = 0; // For diagonal animation
        this.uiLayer.addChild(this.comboText);
    }

    handleInput(event, data) {
        if (!this.gameState.isPlaying() && !this.gameState.isBossBattle()) return;

        if (event === 'start') {
            // Record player's current position when touch starts
            this.playerStartPosition.x = this.player.position.x;
            this.playerStartPosition.y = this.player.position.y;
        }

        if (event === 'start' || event === 'move') {
            // Calculate new position based on movement delta
            const targetX = this.playerStartPosition.x + data.delta.x;
            const targetY = this.playerStartPosition.y + data.delta.y;

            // Clamp position to screen boundaries
            const clampedX = Math.max(
                this.boundaries.margin,
                Math.min(targetX, this.app.screen.width - this.boundaries.margin)
            );
            const clampedY = Math.max(
                this.boundaries.margin,
                Math.min(targetY, this.app.screen.height - this.boundaries.margin)
            );

            this.player.setTarget(clampedX, clampedY);
        }
    }

    handleStateChange(oldState, newState) {
        console.log(`Handling state change: ${oldState} -> ${newState}`);

        if (newState === GameStates.GAME_OVER) {
            this.showGameOver();
        } else if (newState === GameStates.VICTORY) {
            this.showVictory();
        }
    }

    handleResize() {
        const width = Math.min(window.innerWidth, 600);
        const height = window.innerHeight;

        this.app.renderer.resize(width, height);
    }

    start() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.app.ticker.add(() => this.gameLoop());

        console.log('Game started! Screen size:', this.app.screen.width, 'x', this.app.screen.height);

        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('debug') === 'boss') {
            this.startBossBattle();
        }
    }

    gameLoop() {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
        this.lastTime = currentTime;

        this.update(deltaTime);
    }

    update(deltaTime) {
        if (!this.gameState.isPlaying() && !this.gameState.isBossBattle()) return;

        if (this.gameState.getScore() >= 5000 && !this.boss) {
            this.startBossBattle();
        }

        if (this.gameState.isBossBattle() && this.boss && !this.boss.isAlive) {
            this.gameState.setState(GameStates.VICTORY);
        }

        // Update scrolling background
        this.updateBackground(deltaTime);

        // Update player
        if (this.player) {
            this.player.update(deltaTime, this.particleSystem);

            // Auto-shoot with muzzle flash
            this.player.shoot(this.bulletPool, this.particleSystem);
        }

        // Update bullets with trails
        this.bulletPool.updateAll(deltaTime, this.particleSystem);

        // Update enemies (they shoot bullets and leave trails when dying!)
        this.enemyPool.updateAll(deltaTime, this.bulletPool, this.particleSystem, this.player.getBounds());

        // Update power-ups
        this.powerUpPool.updateAll(deltaTime, this.particleSystem);

        // Spawn enemies (pass player position for dive bombers)
        this.enemySpawner.update(deltaTime, this.player.getBounds());

        // Update particles
        this.particleSystem.update(deltaTime);

        // Update screen shake
        this.screenShake.update(deltaTime);

        // Update combo timer with diagonal animation
        if (this.comboCount > 0) {
            this.comboTimer -= deltaTime;

            // Animate combo text diagonally
            if (this.comboText && this.comboText.visible) {
                this.comboAnimPhase += deltaTime * 3;
                const offsetX = Math.sin(this.comboAnimPhase) * 15;
                const offsetY = Math.cos(this.comboAnimPhase * 1.2) * 10;
                this.comboText.x = this.app.screen.width / 2 + offsetX;
                this.comboText.y = this.app.screen.height / 3 + offsetY;
            }

            if (this.comboTimer <= 0) {
                this.comboCount = 0;
                if (this.comboText) {
                    this.comboText.visible = false;
                }
            }
        }

        // Check collisions
        this.checkCollisions();

        if (this.gameState.isBossBattle() && this.boss) {
            this.boss.update(deltaTime);
        }

        // Clean up off-screen entities
        this.cleanupEntities();

        // Update UI
        this.updateUI();
    }

    startBossBattle() {
        this.gameState.setState(GameStates.BOSS_BATTLE);
        this.boss = new Boss(this.app, this.enemyPool, this.bulletPool, this.particleSystem);
        this.gameLayer.addChild(this.boss.getSprite());
        this.enemySpawner.stop();
        this.createBossUI();
    }

    createBossUI() {
        this.bossHealthBar = new PIXI.Graphics();
        this.bossShieldBar = new PIXI.Graphics();
        this.uiLayer.addChild(this.bossHealthBar);
        this.uiLayer.addChild(this.bossShieldBar);
    }

    checkCollisions() {
        const activeBullets = this.bulletPool.getActiveBullets();
        const activeEnemies = this.enemyPool.getActiveEnemies();

        // Filter bullets by type
        const playerBullets = activeBullets.filter(b => b.isPlayerBullet);
        const enemyBullets = activeBullets.filter(b => !b.isPlayerBullet);

        // Filter out dying enemies for collisions
        const aliveEnemies = activeEnemies.filter(e => !e.isDying());

        // Check PLAYER bullet-enemy collisions
        const bulletCollisions = this.collisionSystem.checkBulletCollisions(
            playerBullets,
            aliveEnemies
        );

        bulletCollisions.forEach(collision => {
            // Damage enemy
            const destroyed = collision.target.takeDamage(1);
            const enemyPos = collision.target.getBounds();

            if (destroyed) {
                // Get enemy color for debris
                let enemyColor = 0xff4444; // Default red
                if (collision.target.type === 'fast') enemyColor = 0xff8800;
                else if (collision.target.type === 'tank') enemyColor = 0x884444;

                // Create ship debris explosion (death animation handles the spinning now)
                this.particleSystem.createShipDebrisExplosion(enemyPos.x, enemyPos.y, enemyColor, 15);

                // Screen shake on enemy death
                this.screenShake.shake(5, 0.15);

                // Don't deactivate immediately - death animation handles it
                // collision.target.deactivate();
                this.gameState.addScore(collision.target.getScoreValue());

                // Chance to drop power-up (15%)
                if (Math.random() < 0.15) {
                    this.spawnPowerUp(enemyPos.x, enemyPos.y);
                }

                // Combo system!
                this.comboCount++;
                this.comboTimer = this.comboTimeout;

                if (this.comboCount >= 3) {
                    this.comboText.text = `${this.comboCount}X COMBO!`;
                    this.comboText.visible = true;
                    this.comboText.scale.set(1 + (this.comboCount * 0.1)); // Grow with combo

                    // Rainbow particle burst on combo!
                    const colors = [0xff00ff, 0x00ffff, 0xffff00, 0xff0000, 0x00ff00];
                    for (let i = 0; i < 20; i++) {
                        const angle = (Math.PI * 2 * i) / 20;
                        this.particleSystem.emit(
                            enemyPos.x,
                            enemyPos.y,
                            Math.cos(angle) * 200,
                            Math.sin(angle) * 200,
                            0.5,
                            4,
                            colors[Math.floor(Math.random() * colors.length)]
                        );
                    }
                }
            } else {
                // Hit but not destroyed - small spark effect
                this.particleSystem.createBurst(enemyPos.x, enemyPos.y, 5, 0xffaa00);
            }

            // Small burst on bullet impact
            const bulletPos = collision.bullet.getBounds();
            this.particleSystem.createBurst(bulletPos.x, bulletPos.y, 3, 0x00ffff);

            // Deactivate bullet
            collision.bullet.deactivate();
        });

        // Check ENEMY bullet-player collisions
        enemyBullets.forEach(bullet => {
            const bulletBounds = bullet.getBounds();
            const playerBounds = this.player.getBounds();

            if (this.collisionSystem.checkCircleCollision(bulletBounds, playerBounds)) {
                // Damage player
                const playerPos = this.player.getBounds();
                this.particleSystem.createDamageSparks(playerPos.x, playerPos.y, 20);
                this.screenShake.shake(10, 0.2);

                const dead = this.player.takeDamage(1, this.particleSystem);
                if (dead) {
                    this.handlePlayerDeath();
                }

                // Deactivate enemy bullet
                bullet.deactivate();

                // Small explosion
                this.particleSystem.createBurst(bulletBounds.x, bulletBounds.y, 10, 0xff0000);
            }
        });

        // Check player-enemy collisions (only with alive enemies)
        const playerCollisions = this.collisionSystem.checkPlayerEnemyCollisions(
            this.player,
            aliveEnemies
        );

        playerCollisions.forEach(collision => {
            const playerPos = this.player.getBounds();

            // Damage particles and shake
            this.particleSystem.createDamageSparks(playerPos.x, playerPos.y, 20);
            this.screenShake.shake(15, 0.3);

            // Damage player (pass particleSystem for shield break effect)
            const dead = this.player.takeDamage(1, this.particleSystem);
            if (dead) {
                this.handlePlayerDeath();
            }

            // Destroy enemy with explosion (start death animation)
            const enemyPos = collision.enemy.getBounds();
            let enemyColor = 0xff4444;
            if (collision.enemy.type === 'fast') enemyColor = 0xff8800;
            else if (collision.enemy.type === 'tank') enemyColor = 0x884444;

            this.particleSystem.createShipDebrisExplosion(enemyPos.x, enemyPos.y, enemyColor, 12);

            // Start death animation instead of instant deactivation
            collision.enemy.takeDamage(collision.enemy.health); // Kill it
        });

        // Check DYING enemy-alive enemy collisions (chain reactions!)
        const dyingEnemies = activeEnemies.filter(e => e.isDying());
        dyingEnemies.forEach(dyingEnemy => {
            const dyingBounds = dyingEnemy.getBounds();

            aliveEnemies.forEach(aliveEnemy => {
                const aliveBounds = aliveEnemy.getBounds();

                if (this.collisionSystem.checkCircleCollision(dyingBounds, aliveBounds)) {
                    // Damage the alive enemy!
                    const destroyed = aliveEnemy.takeDamage(1);

                    // Impact effects
                    this.particleSystem.createBurst(aliveBounds.x, aliveBounds.y, 15, 0xffaa00);
                    this.screenShake.shake(3, 0.1);

                    if (destroyed) {
                        // Get enemy color for debris
                        let enemyColor = 0xff4444;
                        if (aliveEnemy.type === 'fast') enemyColor = 0xff8800;
                        else if (aliveEnemy.type === 'tank') enemyColor = 0x884444;

                        // Create debris explosion
                        this.particleSystem.createShipDebrisExplosion(aliveBounds.x, aliveBounds.y, enemyColor, 10);

                        // Score for chain kill!
                        this.gameState.addScore(aliveEnemy.getScoreValue());

                        // Chance to drop power-up
                        if (Math.random() < 0.15) {
                            this.spawnPowerUp(aliveBounds.x, aliveBounds.y);
                        }

                        // Combo!
                        this.comboCount++;
                        this.comboTimer = this.comboTimeout;

                        if (this.comboCount >= 3) {
                            this.comboText.text = `${this.comboCount}X COMBO!`;
                            this.comboText.visible = true;
                            this.comboText.scale.set(1 + (this.comboCount * 0.1));

                            // Rainbow particle burst on combo!
                            const colors = [0xff00ff, 0x00ffff, 0xffff00, 0xff0000, 0x00ff00];
                            for (let i = 0; i < 20; i++) {
                                const angle = (Math.PI * 2 * i) / 20;
                                this.particleSystem.emit(
                                    aliveBounds.x,
                                    aliveBounds.y,
                                    Math.cos(angle) * 200,
                                    Math.sin(angle) * 200,
                                    0.5,
                                    4,
                                    colors[Math.floor(Math.random() * colors.length)]
                                );
                            }
                        }
                    }
                }
            });
        });

        if (this.gameState.isBossBattle() && this.boss && this.boss.isAlive) {
            playerBullets.forEach(bullet => {
                const bulletBounds = bullet.getBounds();

                // Check shield collision first
                if (this.boss.shieldActive) {
                    const shieldBounds = {
                        x: this.boss.container.x,
                        y: this.boss.container.y,
                        radius: 200
                    };
                    if (this.collisionSystem.checkCircleCollision(bulletBounds, shieldBounds)) {
                        this.boss.takeDamage(10); // Damage the shield
                        bullet.deactivate();
                        return; // Bullet is destroyed, no further checks
                    }
                }

                // Check collision with weak spots (only if shield is down)
                if (!this.boss.shieldActive) {
                    this.boss.weakSpots.forEach(ws => {
                        if (ws.health > 0) {
                            const globalWsPos = ws.getGlobalPosition();
                            const wsBounds = {
                                x: globalWsPos.x,
                                y: globalWsPos.y,
                                radius: 25 // Assuming a radius of 25 for weak spots
                            };

                            if (this.collisionSystem.checkCircleCollision(bulletBounds, wsBounds)) {
                                this.boss.takeDamage(10, ws); // Damage specific weak spot
                                bullet.deactivate();
                            }
                        }
                    });
                }
            });

            // Check player-boss collision
            const bossBounds = {
                x: this.boss.container.x,
                y: this.boss.container.y,
                radius: 180 // Boss main body radius
            };
            if (this.collisionSystem.checkCircleCollision(this.player.getBounds(), bossBounds)) {
                this.player.takeDamage(1, this.particleSystem);
            }
        }
        // Check player-powerup collisions
        const activePowerUps = this.powerUpPool.getActivePowerUps();
        activePowerUps.forEach(powerup => {
            if (this.collisionSystem.checkCircleCollision(
                this.player.getBounds(),
                powerup.getBounds()
            )) {
                // Collect power-up
                const result = this.player.collectPowerUp(powerup.type, this.particleSystem);

                // Handle smart bomb
                if (result === 'bomb') {
                    this.activateSmartBomb();
                }

                // Power-up collection particles
                const powerupPos = powerup.getBounds();
                const config = powerup.getConfig();
                this.particleSystem.createBurst(powerupPos.x, powerupPos.y, 30, config.color);

                // Deactivate power-up
                powerup.deactivate();
            }
        });
    }

    spawnPowerUp(x, y) {
        // Choose random power-up type
        const types = Object.values(PowerUpTypes);
        const type = types[Math.floor(Math.random() * types.length)];

        const powerup = this.powerUpPool.getPowerUp(type);
        if (powerup) {
            powerup.spawn(x, y, type);
        }
    }

    activateSmartBomb() {
        // Destroy all active enemies with explosions!
        const activeEnemies = this.enemyPool.getActiveEnemies();

        activeEnemies.forEach(enemy => {
            const enemyPos = enemy.getBounds();

            // Get enemy color
            let enemyColor = 0xff4444;
            if (enemy.type === 'fast') enemyColor = 0xff8800;
            else if (enemy.type === 'tank') enemyColor = 0x884444;

            // Create explosion
            this.particleSystem.createShipDebrisExplosion(enemyPos.x, enemyPos.y, enemyColor, 20);

            // Add score
            this.gameState.addScore(enemy.getScoreValue());

            // Deactivate enemy
            enemy.deactivate();
        });

        // Massive screen shake!
        this.screenShake.shake(25, 0.5);

        // Central explosion burst
        const centerX = this.app.screen.width / 2;
        const centerY = this.app.screen.height / 2;
        this.particleSystem.createMegaExplosion(centerX, centerY);
    }

    cleanupEntities() {
        const screenWidth = this.app.screen.width;
        const screenHeight = this.app.screen.height;

        // Clean up bullets
        const activeBullets = this.bulletPool.getActiveBullets();
        activeBullets.forEach(bullet => {
            if (this.collisionSystem.isOutOfBounds(
                bullet.getBounds(),
                screenWidth,
                screenHeight
            )) {
                bullet.deactivate();
            }
        });

        // Clean up enemies
        const activeEnemies = this.enemyPool.getActiveEnemies();
        activeEnemies.forEach(enemy => {
            if (this.collisionSystem.isOutOfBounds(
                enemy.getBounds(),
                screenWidth,
                screenHeight
            )) {
                enemy.deactivate();
            }
        });

        // Clean up power-ups
        const activePowerUps = this.powerUpPool.getActivePowerUps();
        activePowerUps.forEach(powerup => {
            if (this.collisionSystem.isOutOfBounds(
                powerup.getBounds(),
                screenWidth,
                screenHeight
            )) {
                powerup.deactivate();
            }
        });
    }

    updateUI() {
        this.scoreText.text = `Score: ${this.gameState.getScore()}`;
        this.healthText.text = `Health: ${this.player.health}`;

        // Update weapon display
        const weaponTime = this.player.getWeaponTimeRemaining();
        if (weaponTime > 0) {
            const weaponName = this.player.weaponType === 'spread' ? 'SPREAD SHOT' :
                             this.player.weaponType === 'rapid' ? 'RAPID FIRE' : 'Normal';
            this.weaponText.text = `Weapon: ${weaponName} (${Math.ceil(weaponTime)}s)`;
        } else {
            this.weaponText.text = 'Weapon: Normal';
        }

        if (this.gameState.isBossBattle() && this.boss) {
            // Boss health bar
            const healthPercent = this.boss.health / this.boss.maxHealth;
            this.bossHealthBar.clear();
            this.bossHealthBar.beginFill(0x888888);
            this.bossHealthBar.drawRect(10, this.app.screen.height - 30, this.app.screen.width - 20, 20);
            this.bossHealthBar.endFill();
            this.bossHealthBar.beginFill(0xff0000);
            this.bossHealthBar.drawRect(10, this.app.screen.height - 30, (this.app.screen.width - 20) * healthPercent, 20);
            this.bossHealthBar.endFill();

            // Boss shield bar
            const shieldPercent = this.boss.shieldHealth / this.boss.maxShieldHealth;
            this.bossShieldBar.clear();
            this.bossShieldBar.beginFill(0x888888);
            this.bossShieldBar.drawRect(10, this.app.screen.height - 60, this.app.screen.width - 20, 20);
            this.bossShieldBar.endFill();
            this.bossShieldBar.beginFill(0x00ffff);
            this.bossShieldBar.drawRect(10, this.app.screen.height - 60, (this.app.screen.width - 20) * shieldPercent, 20);
            this.bossShieldBar.endFill();
        }
    }

    handlePlayerDeath() {
        const playerPos = this.player.getBounds();

        // Massive explosion at player position
        this.particleSystem.createMegaExplosion(playerPos.x, playerPos.y);

        // Create cyan ship debris (player color)
        this.particleSystem.createShipDebrisExplosion(playerPos.x, playerPos.y, 0x00ff88, 25);

        // Huge screen shake
        this.screenShake.shake(30, 0.6);

        // Hide player
        this.player.getSprite().visible = false;

        // Create dramatic fade overlay
        const fadeOverlay = new PIXI.Graphics();
        fadeOverlay.beginFill(0x000000, 0);
        fadeOverlay.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
        fadeOverlay.endFill();
        this.uiLayer.addChild(fadeOverlay);

        // Slow motion and fade effect
        let fadeAlpha = 0;
        const fadeSpeed = 0.3;
        const slowMotionDuration = 1.5;
        let slowMotionTimer = 0;
        let gameOverShown = false;

        const deathSequence = () => {
            if (gameOverShown) return;

            slowMotionTimer += this.app.ticker.deltaMS / 1000;

            // Fade to black
            fadeAlpha += fadeSpeed * (this.app.ticker.deltaMS / 1000);
            if (fadeAlpha > 1) fadeAlpha = 1;
            fadeOverlay.alpha = fadeAlpha;

            // After slow motion duration, show game over
            if (slowMotionTimer >= slowMotionDuration) {
                gameOverShown = true;
                this.app.ticker.remove(deathSequence);
                this.gameState.setState(GameStates.GAME_OVER);
                this.showGameOver();
            }
        };

        this.app.ticker.add(deathSequence);
    }

    showGameOver() {
        const style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 48,
            fill: 0xff0000,
            align: 'center',
            stroke: 0x000000,
            strokeThickness: 4
        });

        const gameOverText = new PIXI.Text('GAME OVER', style);
        gameOverText.anchor.set(0.5);
        gameOverText.x = this.app.screen.width / 2;
        gameOverText.y = this.app.screen.height / 2 - 50;

        const finalScoreStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 32,
            fill: 0xffffff,
            align: 'center'
        });

        const finalScoreText = new PIXI.Text(
            `Final Score: ${this.gameState.getScore()}`,
            finalScoreStyle
        );
        finalScoreText.anchor.set(0.5);
        finalScoreText.x = this.app.screen.width / 2;
        finalScoreText.y = this.app.screen.height / 2 + 20;

        const restartStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 24,
            fill: 0x00ff00,
            align: 'center'
        });

        const restartText = new PIXI.Text('Tap to Restart', restartStyle);
        restartText.anchor.set(0.5);
        restartText.x = this.app.screen.width / 2;
        restartText.y = this.app.screen.height / 2 + 80;

        this.uiLayer.addChild(gameOverText);
        this.uiLayer.addChild(finalScoreText);
        this.uiLayer.addChild(restartText);

        // Add restart functionality
        const restartHandler = () => {
            this.restart();
            this.inputManager.removeListener(restartHandler);
        };
        this.inputManager.addListener(restartHandler);
    }

    showVictory() {
        const style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 48,
            fill: 0x00ff00,
            align: 'center',
            stroke: 0x000000,
            strokeThickness: 4
        });

        const victoryText = new PIXI.Text('VICTORY!', style);
        victoryText.anchor.set(0.5);
        victoryText.x = this.app.screen.width / 2;
        victoryText.y = this.app.screen.height / 2 - 50;

        const finalScoreStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 32,
            fill: 0xffffff,
            align: 'center'
        });

        const finalScoreText = new PIXI.Text(
            `Final Score: ${this.gameState.getScore()}`,
            finalScoreStyle
        );
        finalScoreText.anchor.set(0.5);
        finalScoreText.x = this.app.screen.width / 2;
        finalScoreText.y = this.app.screen.height / 2 + 20;

        this.uiLayer.addChild(victoryText);
        this.uiLayer.addChild(finalScoreText);
    }

    restart() {
        console.log('Restarting game...');

        // Reset boss state
        if (this.boss) {
            this.boss.destroy();
            this.boss = null;
        }

        // Clear UI layer
        this.uiLayer.removeChildren();

        // Clear game layer (but keep bullets and enemies - just deactivate them)
        this.gameLayer.removeChildren();

        // Clear and reset pools
        this.bulletPool.clear();
        this.enemyPool.clear();
        this.powerUpPool.clear();
        this.particleSystem.clear();

        // Reset spawner
        this.enemySpawner.reset();

        // Re-add background
        this.gameLayer.addChild(this.backgroundLayer);

        // Re-add bullets, enemies, power-ups, and particles to game layer
        this.bulletPool.addToContainer(this.gameLayer);
        this.enemyPool.addToContainer(this.gameLayer);
        this.powerUpPool.addToContainer(this.gameLayer);
        this.particleSystem.addToContainer(this.gameLayer);

        // Reset game state
        this.gameState.reset();

        // Recreate player
        this.createPlayer();

        // Recreate UI
        this.createUI();

        console.log('Game restarted');
    }

    stop() {
        this.isRunning = false;
    }
}
