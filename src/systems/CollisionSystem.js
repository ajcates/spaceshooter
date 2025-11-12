export class CollisionSystem {
    constructor() {
        this.collisionCallbacks = [];
    }

    /**
     * Check circle-to-circle collision
     */
    checkCircleCollision(obj1, obj2) {
        const dx = obj1.x - obj2.x;
        const dy = obj1.y - obj2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = obj1.radius + obj2.radius;

        return distance < minDistance;
    }

    /**
     * Check collision between player and enemies
     */
    checkPlayerEnemyCollisions(player, enemies) {
        const playerBounds = player.getBounds();
        const collisions = [];

        enemies.forEach(enemy => {
            const enemyBounds = enemy.getBounds();
            if (this.checkCircleCollision(playerBounds, enemyBounds)) {
                collisions.push({
                    type: 'player-enemy',
                    player,
                    enemy
                });
            }
        });

        return collisions;
    }

    /**
     * Check collision between bullets and targets
     */
    checkBulletCollisions(bullets, targets) {
        const collisions = [];

        bullets.forEach(bullet => {
            const bulletBounds = bullet.getBounds();

            targets.forEach(target => {
                const targetBounds = target.getBounds();
                if (this.checkCircleCollision(bulletBounds, targetBounds)) {
                    collisions.push({
                        type: 'bullet-target',
                        bullet,
                        target
                    });
                }
            });
        });

        return collisions;
    }

    /**
     * Check if an object is outside the screen bounds
     */
    isOutOfBounds(obj, screenWidth, screenHeight, margin = 50) {
        return (
            obj.x < -margin ||
            obj.x > screenWidth + margin ||
            obj.y < -margin ||
            obj.y > screenHeight + margin
        );
    }

    /**
     * Register a collision callback
     */
    onCollision(callback) {
        this.collisionCallbacks.push(callback);
    }

    /**
     * Notify all collision callbacks
     */
    notifyCollision(collision) {
        this.collisionCallbacks.forEach(callback => {
            callback(collision);
        });
    }
}
