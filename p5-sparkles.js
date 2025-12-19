```javascript
// p5-sparkles.js — Colorful Floating Twinkles
new p5((sk) => {
  const particles = [];
  const MAX = 140;
  const palette = [ 
    [255, 50, 50], [50, 255, 50], [50, 50, 255], 
    [255, 215, 0], [255, 0, 255], [0, 255, 255], [255, 128, 0]
  ];

  class P {
    constructor(init=false) { this.reset(init); }
    reset(init=false) {
      this.x = Math.random() * sk.width;
      this.y = init ? Math.random() * sk.height : sk.height + 10;
      this.size = Math.random() * 4 + 2; // Bigger size 2-6px
      this.vx = (Math.random() - 0.5) * 1.5; // Faster drift
      this.vy = -(Math.random() * 1.5 + 0.5); // Faster rise
      this.alpha = Math.random() * 155 + 100; // More opaque
      this.color = palette[Math.floor(Math.random()*palette.length)];
    }
    update() {
      this.x += this.vx; 
      this.y += this.vy; 
      this.alpha -= 0.5;
      if (this.alpha <= 0 || this.y < -20) this.reset();
    }
    draw() {
      sk.noStroke();
      sk.fill(this.color[0], this.color[1], this.color[2], this.alpha);
      sk.ellipse(this.x, this.y, this.size);
    }
  }

  sk.setup = () => {
    const container = document.getElementById('p5-sparkles');
    const w = container.clientWidth;
    const h = container.clientHeight;
    sk.createCanvas(w, h).parent('p5-sparkles');
    sk.clear();
    for (let i = 0; i < MAX; i++) particles.push(new P(true));
  };

  sk.windowResized = () => {
    const container = document.getElementById('p5-sparkles');
    sk.resizeCanvas(container.clientWidth, container.clientHeight);
  };

  sk.draw = () => {
    sk.clear();
    for (let p of particles) {
      p.update();
      p.draw();
    }
  };
}, 'p5-sparkles');
```
