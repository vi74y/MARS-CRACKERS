export function startFireworks(canvasId: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });

    class Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        alpha: number;
        color: string;
        decay: number;

        constructor(x: number, y: number, color: string) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 1; // Explosion force
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.alpha = 1;
            this.color = color;
            this.decay = Math.random() * 0.015 + 0.005;
        }

        update() {
            this.vx *= 0.95; // Friction
            this.vy *= 0.95;
            this.vy += 0.1; // Gravity
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.decay;
        }

        draw(ctx: CanvasRenderingContext2D) {
            if (this.alpha <= 0) return;
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    class Firework {
        x: number;
        y: number;
        targetX: number;
        targetY: number;
        vx: number;
        vy: number;
        hue: number;
        trail: { x: number; y: number }[] = [];
        exploded: boolean = false;

        constructor() {
            this.x = Math.random() * width;
            this.y = height;
            this.targetX = Math.random() * width;
            this.targetY = Math.random() * (height / 2); // Explode in upper half
            // Bias fireworks toward warm yellow hues (approx 40°–60°)
            this.hue = 45 + Math.random() * 20;

            const angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
            const speed = 12 + Math.random() * 4; // Launch speed
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
        }

        update() {
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 5) this.trail.shift();

            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.05; // Gravity on rocket

            // Check if reached target (simple distance check or if vy flips)
            if (this.vy >= 0 || this.y <= this.targetY) {
                this.exploded = true;
                createParticles(this.x, this.y, `hsl(${this.hue}, 100%, 50%)`);
            }
        }

        draw(ctx: CanvasRenderingContext2D) {
            ctx.save();
            ctx.strokeStyle = `hsl(${this.hue}, 100%, 50%)`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (this.trail.length > 0) {
                ctx.moveTo(this.trail[0].x, this.trail[0].y);
                for (let point of this.trail) {
                    ctx.lineTo(point.x, point.y);
                }
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    let fireworks: Firework[] = [];
    let particles: Particle[] = [];

    function createParticles(x: number, y: number, color: string) {
        for (let i = 0; i < 50; i++) {
            particles.push(new Particle(x, y, color));
        }
    }

    function animate() {
        if (!ctx) return;

        // Clear trail effect
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);

        // Random launch
        if (Math.random() < 0.03) {
            fireworks.push(new Firework());
        }

        // Update & Draw Fireworks
        for (let i = fireworks.length - 1; i >= 0; i--) {
            const fw = fireworks[i];
            if (fw) {
                fw.update();
                fw.draw(ctx);
                if (fw.exploded) {
                    fireworks.splice(i, 1);
                }
            }
        }

        // Update & Draw Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            if (p) {
                p.update();
                p.draw(ctx);
                if (p.alpha <= 0) {
                    particles.splice(i, 1);
                }
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
}
