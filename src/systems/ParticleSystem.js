import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.2/dist/pixi.min.mjs';

class Particle {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.velocity = { x: 0, y: 0 };
        this.life = 1.0;
        this.maxLife = 1.0;
        this.size = 3;
        this.color = 0xffffff;
        this.alpha = 1.0;
        this.active = false;
        this.gravity = 0;
        this.drag = 0.98;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.shape = 'circle'; // circle, square, triangle

        this.graphics = new PIXI.Graphics();
        this.graphics.visible = false;
    }

    spawn(x, y, vx, vy, life, size, color, shape = 'circle', rotationSpeed = 0) {
        this.position.x = x;
        this.position.y = y;
        this.velocity.x = vx;
        this.velocity.y = vy;
        this.life = life;
        this.maxLife = life;
        this.size = size;
        this.color = color;
        this.alpha = 1.0;
        this.active = true;
        this.shape = shape;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = rotationSpeed;
        this.graphics.visible = true;

        this.updateGraphics();
    }

    update(deltaTime) {
        if (!this.active) return;

        // Update position
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;

        // Apply gravity
        this.velocity.y += this.gravity * deltaTime;

        // Apply drag
        this.velocity.x *= this.drag;
        this.velocity.y *= this.drag;

        // Update rotation
        this.rotation += this.rotationSpeed * deltaTime;

        // Update life
        this.life -= deltaTime;
        if (this.life <= 0) {
            this.deactivate();
            return;
        }

        // Update alpha based on life
        this.alpha = this.life / this.maxLife;

        this.updateGraphics();
    }

    updateGraphics() {
        const g = this.graphics;
        g.clear();
        g.position.set(this.position.x, this.position.y);
        g.rotation = this.rotation;

        if (this.shape === 'circle') {
            // Draw particle
            g.beginFill(this.color, this.alpha);
            g.drawCircle(0, 0, this.size);
            g.endFill();

            // Glow effect
            g.beginFill(this.color, this.alpha * 0.3);
            g.drawCircle(0, 0, this.size * 2);
            g.endFill();
        } else if (this.shape === 'square') {
            // Debris square
            g.beginFill(this.color, this.alpha);
            g.drawRect(-this.size / 2, -this.size / 2, this.size, this.size);
            g.endFill();

            // Edge highlight
            g.lineStyle(1, 0xffffff, this.alpha * 0.5);
            g.drawRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else if (this.shape === 'triangle') {
            // Debris triangle
            g.beginFill(this.color, this.alpha);
            g.drawPolygon([
                0, -this.size,
                -this.size * 0.8, this.size * 0.5,
                this.size * 0.8, this.size * 0.5
            ]);
            g.endFill();

            // Edge highlight
            g.lineStyle(1, 0xffffff, this.alpha * 0.5);
            g.drawPolygon([
                0, -this.size,
                -this.size * 0.8, this.size * 0.5,
                this.size * 0.8, this.size * 0.5,
                0, -this.size
            ]);
        }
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

export class ParticleSystem {
    constructor(maxParticles = 500) {
        this.particles = [];
        this.maxParticles = maxParticles;

        // Pre-create particle pool
        for (let i = 0; i < maxParticles; i++) {
            this.particles.push(new Particle());
        }

        console.log(`ParticleSystem created with ${maxParticles} particles`);
    }

    getInactiveParticle() {
        for (let particle of this.particles) {
            if (!particle.isActive()) {
                return particle;
            }
        }
        return null;
    }

    emit(x, y, vx, vy, life = 1.0, size = 3, color = 0xffffff, shape = 'circle', rotationSpeed = 0) {
        const particle = this.getInactiveParticle();
        if (!particle) return null;

        particle.spawn(x, y, vx, vy, life, size, color, shape, rotationSpeed);
        return particle;
    }

    // Preset effect: explosion (LUDICROUS MODE - 5x particles!)
    createExplosion(x, y, particleCount = 150, colors = [0xff4400, 0xff8800, 0xffaa00, 0xffff00, 0xff00ff, 0x00ffff]) {
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
            const speed = 100 + Math.random() * 200;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 0.5 + Math.random() * 0.5;
            const size = 2 + Math.random() * 4;
            const color = colors[Math.floor(Math.random() * colors.length)];

            const particle = this.emit(x, y, vx, vy, life, size, color);
            if (particle) {
                particle.gravity = 50;
                particle.drag = 0.95;
            }
        }
    }

    // Preset effect: small burst (LUDICROUS MODE - 5x!)
    createBurst(x, y, particleCount = 50, color = 0xffffff) {
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 100;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 0.3 + Math.random() * 0.3;
            const size = 1 + Math.random() * 2;

            this.emit(x, y, vx, vy, life, size, color);
        }
    }

    // Preset effect: damage spark (LUDICROUS MODE - 5x!)
    createDamageSparks(x, y, particleCount = 75) {
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 100 + Math.random() * 150;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 0.2 + Math.random() * 0.3;
            const size = 2 + Math.random() * 2;
            const color = Math.random() > 0.5 ? 0xff0000 : 0xffaa00;

            const particle = this.emit(x, y, vx, vy, life, size, color);
            if (particle) {
                particle.gravity = 100;
            }
        }
    }

    // Preset effect: massive explosion (LUDICROUS MODE WITH RAINBOW!)
    createMegaExplosion(x, y) {
        // Multiple layers of particles (5x count!)
        const layers = [
            { count: 250, colors: [0xff0000, 0xff4400, 0xff00ff], speed: 300, size: 5 },
            { count: 200, colors: [0xff8800, 0xffaa00, 0x00ffff], speed: 200, size: 4 },
            { count: 150, colors: [0xffff00, 0xffffff, 0x00ff00], speed: 250, size: 3 }
        ];

        layers.forEach(layer => {
            for (let i = 0; i < layer.count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = layer.speed + Math.random() * 100;
                const vx = Math.cos(angle) * speed;
                const vy = Math.sin(angle) * speed;
                const life = 0.8 + Math.random() * 0.7;
                const size = layer.size + Math.random() * 2;
                const color = layer.colors[Math.floor(Math.random() * layer.colors.length)];

                const particle = this.emit(x, y, vx, vy, life, size, color);
                if (particle) {
                    particle.gravity = 80;
                    particle.drag = 0.93;
                }
            }
        });
    }

    // Preset effect: ship debris explosion (LUDICROUS MODE - 5x!)
    createShipDebrisExplosion(x, y, shipColor = 0xff4444, debrisCount = 100) {
        const shapes = ['square', 'triangle'];

        // Create debris pieces
        for (let i = 0; i < debrisCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 100 + Math.random() * 200;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 0.8 + Math.random() * 0.5;
            const size = 4 + Math.random() * 6;
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            const rotationSpeed = (Math.random() - 0.5) * 10; // Random spin

            const particle = this.emit(x, y, vx, vy, life, size, shipColor, shape, rotationSpeed);
            if (particle) {
                particle.gravity = 150;
                particle.drag = 0.96;
            }
        }

        // Also create regular explosion particles for the blast
        this.createExplosion(x, y, 25);
    }

    update(deltaTime) {
        for (let particle of this.particles) {
            if (particle.isActive()) {
                particle.update(deltaTime);
            }
        }
    }

    addToContainer(container) {
        for (let particle of this.particles) {
            container.addChild(particle.getSprite());
        }
    }

    clear() {
        for (let particle of this.particles) {
            particle.deactivate();
        }
    }
}
