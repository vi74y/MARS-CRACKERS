window.addEventListener('load', () => {
  // p5-crackers.js — Aggressive Colorful Bursts
  new p5((sk) => {
    const particles = [];
    // Vibrant Festival Palette
    const palette = [
      [255, 0, 0],     // Red
      [0, 255, 0],     // Green
      [0, 0, 255],     // Blue
      [255, 255, 0],   // Yellow
      [255, 0, 255],   // Magenta
      [0, 255, 255],   // Cyan
      [255, 128, 0]    // Orange
    ];

    class Particle {
      constructor(x, y, color) {
        this.x = x; this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 3; // Fast expansion
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = Math.random() * 5 + 3; // Large particles
        this.life = 100 + Math.random() * 50;
        this.color = color || palette[Math.floor(Math.random() * palette.length)];
        this.drag = 0.96;
        this.gravity = 0.15;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.vy += this.gravity;
        this.life -= 1.5;
        this.size *= 0.99; // Shrink slightly
      }
      draw() {
        sk.noStroke();
        const alpha = sk.map(this.life, 0, 150, 0, 255);
        sk.fill(this.color[0], this.color[1], this.color[2], alpha);
        sk.ellipse(this.x, this.y, this.size);
      }
      dead() { return this.life <= 0; }
    }

    sk.setup = () => {
      const container = document.getElementById('p5-crackers');
      // Use container dimensions to restrict to Hero Section
      const w = container.clientWidth;
      const h = container.clientHeight;
      sk.createCanvas(w, h).parent('p5-crackers');
      sk.clear();
    };

    sk.windowResized = () => {
      const container = document.getElementById('p5-crackers');
      sk.resizeCanvas(container.clientWidth, container.clientHeight);
    };

    function spawnExplosion(x, y) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      // Multi-colored burst?
      const isMulti = Math.random() > 0.5;

      const count = 100; // Lots of particles
      for (let i = 0; i < count; i++) {
        const c = isMulti ? palette[Math.floor(Math.random() * palette.length)] : color;
        particles.push(new Particle(x, y, c));
      }
    }

    let lastBurst = 0;
    sk.draw = () => {
      sk.clear();

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.dead()) particles.splice(i, 1);
      }

      // Frequent random bursts
      if (sk.millis() - lastBurst > 600) { // Every 0.6 seconds
        const x = Math.random() * sk.width;
        const y = Math.random() * (sk.height * 0.7); // Top 70% of screen
        spawnExplosion(x, y);
        lastBurst = sk.millis();
      }
    };

    sk.mousePressed = () => {
      spawnExplosion(sk.mouseX, sk.mouseY);
    };
  }, 'p5-crackers');
});
