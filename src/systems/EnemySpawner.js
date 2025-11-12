export class EnemySpawner {
    constructor(screenWidth, screenHeight, enemyPool, spawnCallback = null) {
        this.screenWidth = screenWidth;
        this.screenHeight = screenHeight;
        this.enemyPool = enemyPool;
        this.spawnCallback = spawnCallback; // Callback when enemy spawns

        // Spawn settings
        this.spawnInterval = 2.0; // Seconds between spawns
        this.spawnTimer = 0;
        this.minSpawnInterval = 0.5;
        this.spawnIntervalDecrease = 0.05; // How much faster spawns get over time

        // Spawn positions
        this.spawnMargin = 50; // Distance from screen edges

        // Wave management
        this.enemiesSpawned = 0;
        this.difficultyMultiplier = 1.0;

        console.log('EnemySpawner initialized');
    }

    update(deltaTime, playerPosition = null) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnEnemy(playerPosition);
            this.spawnTimer = 0;

            // Gradually increase difficulty
            this.increaseDifficulty();
        }
    }

    spawnEnemy(playerPosition = null) {
        // Choose spawn position (top of screen, random X)
        const x = this.spawnMargin + Math.random() * (this.screenWidth - this.spawnMargin * 2);
        const y = -30; // Just above screen

        // Choose enemy type based on difficulty
        const type = this.chooseEnemyType();

        // Get enemy from pool
        const enemy = this.enemyPool.getEnemy(type);
        if (!enemy) return;

        // Choose movement pattern
        const movementType = this.chooseMovementType();

        // Spawn enemy (pass player position for dive bombers)
        enemy.spawn(x, y, movementType, playerPosition);

        // Notify spawn callback
        if (this.spawnCallback) {
            this.spawnCallback(enemy, x, y);
        }

        this.enemiesSpawned++;
    }

    chooseEnemyType() {
        const rand = Math.random();

        // As difficulty increases, spawn more variety
        if (rand < 0.4) {
            return 'basic';
        } else if (rand < 0.6) {
            return 'fast';
        } else if (rand < 0.75) {
            return 'tank';
        } else if (rand < 0.9) {
            return 'divebomber';
        } else {
            return 'sniper';
        }
    }

    chooseMovementType() {
        const rand = Math.random();

        if (rand < 0.4) {
            return 'straight';
        } else if (rand < 0.6) {
            return 'sine';
        } else if (rand < 0.75) {
            return 'zigzag';
        } else if (rand < 0.875) {
            return 'diagonal-left';
        } else {
            return 'diagonal-right';
        }
    }

    increaseDifficulty() {
        // Spawn enemies faster over time
        if (this.spawnInterval > this.minSpawnInterval) {
            this.spawnInterval -= this.spawnIntervalDecrease;
            if (this.spawnInterval < this.minSpawnInterval) {
                this.spawnInterval = this.minSpawnInterval;
            }
        }

        this.difficultyMultiplier += 0.01;
    }

    reset() {
        this.spawnTimer = 0;
        this.spawnInterval = 2.0;
        this.enemiesSpawned = 0;
        this.difficultyMultiplier = 1.0;
        console.log('EnemySpawner reset');
    }

    stop() {
        this.spawnTimer = 0;
        this.spawnInterval = 9999; // Effectively stops spawning
        console.log('EnemySpawner stopped');
    }

    setScreenSize(width, height) {
        this.screenWidth = width;
        this.screenHeight = height;
    }
}
