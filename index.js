// data/products.ts
var products = [
  {
    id: "sc-1",
    name: '2.75" Kuruvi',
    category: "Sound Crackers",
    price: 30,
    originalPrice: 60,
    image: "./images/sound_crackers.png",
    unit: "1 Pkt"
  },
  {
    id: "sc-2",
    name: '3.5" Lakshmi',
    category: "Sound Crackers",
    price: 45,
    originalPrice: 90,
    image: "./images/sound_crackers.png",
    unit: "1 Pkt"
  },
  {
    id: "sc-3",
    name: '4" Gold Lakshmi',
    category: "Sound Crackers",
    price: 80,
    originalPrice: 160,
    image: "./images/sound_crackers.png",
    unit: "1 Pkt"
  },
  {
    id: "sp-1",
    name: "7cm Electric Sparklers",
    category: "Sparklers",
    price: 25,
    originalPrice: 50,
    image: "./images/sparklers.png",
    unit: "1 Box"
  },
  {
    id: "sp-2",
    name: "10cm Colour Sparklers",
    category: "Sparklers",
    price: 40,
    originalPrice: 80,
    image: "./images/sparklers.png",
    unit: "1 Box"
  },
  {
    id: "sp-3",
    name: "15cm Green Sparklers",
    category: "Sparklers",
    price: 90,
    originalPrice: 180,
    image: "./images/sparklers.png",
    unit: "1 Box"
  },
  {
    id: "fp-1",
    name: "Flower Pot Small",
    category: "Flower Pots",
    price: 150,
    originalPrice: 300,
    image: "./images/flower_pots.png",
    unit: "1 Box"
  },
  {
    id: "fp-2",
    name: "Flower Pot Big",
    category: "Flower Pots",
    price: 250,
    originalPrice: 500,
    image: "./images/flower_pots.png",
    unit: "1 Box"
  },
  {
    id: "gc-1",
    name: "Ground Chakkar Big",
    category: "Ground Chakkars",
    price: 180,
    originalPrice: 360,
    image: "./images/sound_crackers.png",
    unit: "1 Box"
  },
  {
    id: "gc-2",
    name: "Spinner Special",
    category: "Ground Chakkars",
    price: 220,
    originalPrice: 440,
    image: "./images/sound_crackers.png",
    unit: "1 Box"
  },
  {
    id: "rk-1",
    name: "Rocket Bomb",
    category: "Rockets",
    price: 120,
    originalPrice: 240,
    image: "./images/rockets.png",
    unit: "1 Box"
  }
];
var categories = [...new Set(products.map((p) => p.category))];

// fireworks.ts
function startFireworks(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas)
    return;
  const ctx = canvas.getContext("2d");
  if (!ctx)
    return;
  let width = window.innerWidth;
  let height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  window.addEventListener("resize", () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  });

  class Particle {
    x;
    y;
    vx;
    vy;
    alpha;
    color;
    decay;
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 1;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.alpha = 1;
      this.color = color;
      this.decay = Math.random() * 0.015 + 0.005;
    }
    update() {
      this.vx *= 0.95;
      this.vy *= 0.95;
      this.vy += 0.1;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }
    draw(ctx2) {
      if (this.alpha <= 0)
        return;
      ctx2.save();
      ctx2.globalAlpha = this.alpha;
      ctx2.fillStyle = this.color;
      ctx2.beginPath();
      ctx2.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.restore();
    }
  }

  class Firework {
    x;
    y;
    targetX;
    targetY;
    vx;
    vy;
    hue;
    trail = [];
    exploded = false;
    constructor() {
      this.x = Math.random() * width;
      this.y = height;
      this.targetX = Math.random() * width;
      this.targetY = Math.random() * (height / 2);
      this.hue = 45 + Math.random() * 20;
      const angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
      const speed = 12 + Math.random() * 4;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 5)
        this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.05;
      if (this.vy >= 0 || this.y <= this.targetY) {
        this.exploded = true;
        createParticles(this.x, this.y, `hsl(${this.hue}, 100%, 50%)`);
      }
    }
    draw(ctx2) {
      ctx2.save();
      ctx2.strokeStyle = `hsl(${this.hue}, 100%, 50%)`;
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      if (this.trail.length > 0) {
        ctx2.moveTo(this.trail[0].x, this.trail[0].y);
        for (let point of this.trail) {
          ctx2.lineTo(point.x, point.y);
        }
        ctx2.stroke();
      }
      ctx2.restore();
    }
  }
  let fireworks = [];
  let particles = [];
  function createParticles(x, y, color) {
    for (let i = 0; i < 50; i++) {
      particles.push(new Particle(x, y, color));
    }
  }
  function animate() {
    if (!ctx)
      return;
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, width, height);
    if (Math.random() < 0.03) {
      fireworks.push(new Firework);
    }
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

// index.ts
startFireworks("fireworks-canvas");

var posterContainer = document.getElementById("hero-poster-container");
var posterRipple = document.getElementById("poster-ripple");
if (posterContainer && posterRipple) {
  posterContainer.addEventListener("click", () => {
    posterRipple.classList.remove("bg-white/0");
    posterRipple.classList.add("bg-white/50");
    startFireworks("fireworks-canvas");
    setTimeout(() => {
      posterRipple.classList.remove("bg-white/50");
      posterRipple.classList.add("bg-white/0");
    }, 200);
  });
}
var tableBody = document.getElementById("product-table-body");
var totalItemsEl = document.getElementById("total-items-count");
var grandTotalEl = document.getElementById("grand-total-display");
var searchInput = document.getElementById("search-input");
var searchInputMobile = document.getElementById("search-input-mobile");
var orderForm = document.getElementById("order-form");
var cart = {};

function renderProducts() {
  if (!tableBody) return;

  let html = "";
  categories.forEach((category) => {
    const categoryProducts = products.filter((p) => p.category === category);
    html += `
      <tr class="category-row" data-category="${category}">
        <td colspan="6" class="p-3 text-center font-black text-xl uppercase mars-category-header tracking-widest">
          <span class="bg-clip-text text-transparent bg-gradient-to-r from-yellow-500 via-orange-500 to-red-600 drop-shadow-sm">
            ${category}
          </span>
        </td>
      </tr>
    `;
    categoryProducts.forEach((product) => {
      html += `
        <tr class="product-row border-b border-gray-100 md:border-gray-200 hover:bg-gray-50 transition duration-200 group grid grid-cols-3 md:table-row m-4 md:m-0 rounded-2xl md:rounded-none bg-white md:bg-transparent shadow-lg md:shadow-none overflow-hidden" data-id="${product.id}" data-category="${category}">
          
          <td class="p-4 md:p-3 col-span-3 md:col-auto md:table-cell flex items-center">
            <div class="relative w-16 h-16 md:w-12 md:h-12 flex-shrink-0">
                <div class="absolute inset-0 bg-gray-100 rounded-lg transform rotate-3 group-hover:rotate-6 transition"></div>
                <img src="${product.image}" alt="img" class="relative w-16 h-16 md:w-12 md:h-12 object-cover rounded-lg border border-gray-300 shadow-sm">
            </div>
            <div class="ml-4 md:hidden">
                <div class="font-bold text-gray-900 text-lg tracking-wide group-hover:text-yellow-600 transition">${product.name}</div>
                <div class="text-xs text-gray-500 mt-0.5">Unit: <span class="text-gray-700 font-medium">${product.unit}</span></div>
            </div>
          </td>
          
          <td class="p-3 hidden md:table-cell items-center">
            <div class="font-bold text-gray-900 tracking-wide group-hover:text-yellow-600 transition truncate">${product.name}</div>
          </td>

          <td class="p-3 text-center text-sm hidden md:table-cell text-gray-600 font-mono border-l border-r border-gray-100 bg-gray-50/50">${product.unit}</td>

          <td class="p-4 md:p-3 text-center md:text-right md:table-cell flex flex-col justify-center items-center md:block border-t border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent">
            <div class="text-[10px] md:text-xs text-red-500 line-through decoration-red-500/50">₹${product.originalPrice}</div>
            <div class="font-black text-gray-900 text-lg md:text-xl drop-shadow-sm">₹${product.price}</div>
            <div class="text-[10px] text-gray-400 uppercase font-bold md:hidden mt-1">Price</div>
          </td>

          <td class="p-4 md:p-3 text-center md:table-cell flex flex-col justify-center items-center md:block border-t border-l border-r border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent">
            <div class="flex items-center justify-center gap-1 w-full px-1">
               <input type="number" 
                      id="qty-${product.id}" 
                      value="" 
                      placeholder="0"
                      class="w-full md:w-20 p-2 bg-white border border-gray-300 rounded-lg text-center text-gray-900 font-bold focus:ring-2 focus:ring-green-500 focus:outline-none transition hover:bg-gray-50 shadow-inner"
                      oninput="updateManual('${product.id}')">
            </div>
            <div class="text-[10px] text-gray-400 uppercase font-bold md:hidden mt-1">Quantity</div>
          </td>

          <td class="p-4 md:p-3 text-center md:text-right font-black text-green-600 md:table-cell flex flex-col justify-center items-center md:block border-t border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent" id="total-${product.id}">
            <span class="md:hidden text-[10px] text-gray-400 uppercase font-bold block mb-1">Subtotal</span>
            <span class="total-value text-xl md:text-lg">-</span>
          </td>
        </tr>
      `;
    });
  });
  tableBody.innerHTML = html;
  attachGlobalHandlers();
}
function attachGlobalHandlers() {
  window.updateManual = (id) => {
    const input = document.getElementById(`qty-${id}`);
    if (!input)
      return;
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0)
      val = 0;
    updateCart(id, val);
  };
}
function updateCart(id, quantity) {
  if (quantity > 0) {
    cart[id] = quantity;
  } else {
    delete cart[id];
  }
  updateRowTotal(id);
  calculateGrandTotals();
}
function updateRowTotal(id) {
  const product = products.find((p) => p.id === id);
  if (!product)
    return;
  const qty = cart[id] || 0;
  const totalEl = document.getElementById(`total-${id}`);
  const row = totalEl?.closest("tr");
  if (totalEl) {
    const valueSpan = totalEl.querySelector(".total-value");
    if (qty > 0) {
      if (valueSpan) {
        valueSpan.innerText = `₹${qty * product.price}`;
      } else {
        totalEl.innerText = `₹${qty * product.price}`;
      }
      totalEl.classList.add("font-bold");
      if (row)
        row.classList.add("ring-2", "ring-yellow-400", "md:ring-0");
    } else {
      if (valueSpan) {
        valueSpan.innerText = "-";
      } else {
        totalEl.innerText = "-";
      }
      totalEl.classList.remove("font-bold");
      if (row)
        row.classList.remove("ring-2", "ring-yellow-400", "md:ring-0");
    }
  }
}
function calculateGrandTotals() {
  let totalItems = 0;
  let grandTotal = 0;
  Object.entries(cart).forEach(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      totalItems += qty;
      grandTotal += qty * product.price;
    }
  });
  if (totalItemsEl)
    totalItemsEl.innerText = totalItems.toString();
  if (grandTotalEl)
    grandTotalEl.innerText = `₹${grandTotal.toLocaleString("en-IN")}`;
  const formTotalEl = document.getElementById("form-total-display");
  if (formTotalEl)
    formTotalEl.innerText = `₹${grandTotal.toLocaleString("en-IN")}`;
}
function handleSearch(term) {
  term = term.toLowerCase();
  const productRows = document.querySelectorAll(".product-row");
  const categoryHeaders = document.querySelectorAll(".category-row");

  // Track which categories have visible products
  const visibleCategories = new Set();

  productRows.forEach((row) => {
    const nameData = row.querySelector(".md\\:table-cell div:first-child")?.textContent ||
      row.querySelector(".md\\:hidden div:first-child")?.textContent || "";

    if (nameData.toLowerCase().includes(term)) {
      row.style.display = "";
      visibleCategories.add(row.dataset.category);
    } else {
      row.style.display = "none";
    }
  });

  // Show/hide category headers based on whether they have visible products
  categoryHeaders.forEach((header) => {
    if (visibleCategories.has(header.dataset.category)) {
      header.style.display = "";
    } else {
      header.style.display = "none";
    }
  });
}
[searchInput, searchInputMobile].forEach((input) => {
  if (input) {
    input.addEventListener("input", (e) => handleSearch(e.target.value));
  }
});
if (orderForm) {
  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (Object.keys(cart).length === 0) {
      alert("Cart is empty");
      return;
    }
    let msg = `Order Summary:
`;
    let total = 0;
    Object.entries(cart).forEach(([id, qty]) => {
      const p = products.find((x) => x.id === id);
      const line = (p?.price || 0) * qty;
      total += line;
      msg += `${p?.name}: ${qty} x ${p?.price} = ₹${line}
`;
    });
    msg += `
Total: ₹${total}`;
    const nameInput = document.getElementById("customer-name");
    const mobileInput = document.getElementById("customer-mobile");
    const addressInput = document.getElementById("customer-address");
    msg += `

Customer Details:
----------------
Name: ${nameInput?.value}
Mobile: ${mobileInput?.value}
Address: ${addressInput?.value}`;
    const phone = "919566182865";
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/${phone}?text=${encoded}`, "_blank");
  });
}
renderProducts();

