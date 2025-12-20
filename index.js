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
    for (let i = 0;i < 50; i++) {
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
    for (let i = fireworks.length - 1;i >= 0; i--) {
      const fw = fireworks[i];
      if (fw) {
        fw.update();
        fw.draw(ctx);
        if (fw.exploded) {
          fireworks.splice(i, 1);
        }
      }
    }
    for (let i = particles.length - 1;i >= 0; i--) {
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
console.log("Mars Crackers Script Initialized");
var products = [];
var categories = [];
var cart = JSON.parse(localStorage.getItem("mars_cart") || "{}");
var currentCategory = "All";
async function loadProductData() {
  try {
    console.log("Fetching products.csv...");
    const response = await fetch("./data/products.csv");
    if (!response.ok)
      throw new Error("Failed to fetch products.csv");
    const csvText = await response.text();
    const lines = csvText.split(`
`).filter((line) => line.trim() !== "");
    const headerLine = lines[0];
    if (!headerLine)
      throw new Error("CSV is empty or invalid");
    const headers = headerLine.split(",").map((h) => h.trim());
    products = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      const p = {};
      headers.forEach((h, i) => {
        if (!h)
          return;
        let v = values[i] || "";
        if (h === "price" || h === "originalPrice")
          v = parseFloat(v) || 0;
        p[h] = v;
      });
      return p;
    });
    categories = [...new Set(products.map((p) => p.category))];
    console.log(`Loaded ${products.length} products in ${categories.length} categories`);
    window.products = products;
    window.categories = categories;
    updateStats();
    handleRoute();
  } catch (error) {
    console.error("Error loading product data:", error);
  }
}
var sections = ["home", "categories", "products", "cart", "enquiry"];
var navLinks = document.querySelectorAll(".nav-link");
var cartCountDesktop = document.getElementById("cart-count-desktop");
var cartCountMobile = document.getElementById("cart-count-mobile");
function handleRoute() {
  const hash = window.location.hash.substring(1) || "home";
  const segments = hash.split("/");
  const page = segments[0] || "home";
  const data = segments[1];
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el)
      el.classList.add("hidden");
  });
  const homeSection = document.getElementById("home");
  const categoriesSection = document.getElementById("categories");
  const enquirySection = document.getElementById("enquiry");
  if (page === "home" || page === "categories" || page === "enquiry" || page === "") {
    homeSection?.classList.remove("hidden");
    categoriesSection?.classList.remove("hidden");
    enquirySection?.classList.remove("hidden");
    renderCategories();
    navLinks.forEach((link) => {
      link.classList.remove("active");
      const href = link.getAttribute("href");
      if (href === "#home" || href === "#categories" || href === "#enquiry") {
        if (href === `#${page}` || page === "" && href === "#home") {
          link.classList.add("active");
        }
      }
    });
    const searchInput = document.getElementById("search-input");
    if (searchInput)
      searchInput.value = "";
  } else {
    homeSection?.classList.add("hidden");
    categoriesSection?.classList.add("hidden");
    enquirySection?.classList.add("hidden");
    const target = document.getElementById(page === "category" ? "products" : page);
    if (target) {
      target.classList.remove("hidden");
    }
    navLinks.forEach((link) => {
      link.classList.remove("active");
      const isCategoryPage = page === "category";
      const href = link.getAttribute("href");
      if (href === `#${page}` || isCategoryPage && href === "#categories") {
        link.classList.add("active");
      }
    });
  }
  if (page === "categories") {
    renderCategories();
  } else if (page === "category" && data) {
    renderProducts(decodeURIComponent(data));
  } else if (page === "products") {
    renderProducts("All");
  } else if (page === "cart") {
    renderCart();
  }
  if (page === "enquiry" || page === "categories") {
    const target = document.getElementById(page);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  } else {
    window.scrollTo(0, 0);
  }
}
var downloadPriceList = () => {
  if (!products || products.length === 0) {
    alert("Product data is not loaded yet. Please wait a moment.");
    return;
  }
  const headers = ["Category", "Product Name", "Unit", "Price", "Original Price"];
  const rows = products.map((p) => {
    const safeName = `"${(p.name || "").replace(/"/g, '""')}"`;
    const safeCategory = `"${(p.category || "").replace(/"/g, '""')}"`;
    const safeUnit = `"${(p.unit || "").replace(/"/g, '""')}"`;
    return [safeCategory, safeName, safeUnit, p.price, p.originalPrice].join(",");
  });
  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join(`
`);
  console.log(`Generating CSV with ${rows.length} rows`);
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "Mars_Crackers_Price_List.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
};
window.downloadPriceList = downloadPriceList;
window.addEventListener("hashchange", handleRoute);
var searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    const query = e.target.value;
    renderProducts(currentCategory, query);
  });
}
function renderCategories() {
  const list = document.getElementById("category-list");
  if (!list)
    return;
  list.innerHTML = categories.map((cat) => {
    const product = products.find((p) => p.category === cat);
    const categoryImg = product?.categoryImage || "./images/sound_crackers_premium.png";
    return `
        <a href="#category/${encodeURIComponent(cat)}" class="group relative overflow-hidden rounded-2xl bg-white shadow-xl hover:shadow-2xl transition duration-300 border border-gray-100 flex flex-col">
            <div class="aspect-[4/3] bg-gradient-to-br from-yellow-100 to-orange-50 flex items-center justify-center relative overflow-hidden">
                <img src="${categoryImg}" alt="${cat}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-500 z-0">
                <div class="absolute inset-0 bg-orange-900/10 group-hover:bg-orange-900/0 transition duration-300 z-10"></div>
            </div>
            <div class="p-6 bg-white flex-grow flex flex-col relative z-20">
                <h3 class="font-black text-gray-900 group-hover:text-orange-600 transition truncate uppercase text-sm tracking-widest">${cat}</h3>
                <p class="text-xs text-gray-500 mt-0.5 font-bold">${products.filter((p) => p.category === cat).length} Products Available</p>
                <div class="mt-4 pt-4 border-t border-gray-50 flex items-center text-orange-600 font-bold text-xs uppercase tracking-tighter">
                    Browse Now
                    <svg class="w-4 h-4 ml-2 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                    </svg>
                </div>
            </div>
            <div class="absolute bottom-0 left-0 h-1.5 w-full md:w-0 md:group-hover:w-full animated-gradient-border transition-all duration-500 z-30"></div>
        </a>
    `;
  }).join("");
}
function renderProducts(categoryName, searchQuery = "") {
  currentCategory = categoryName;
  const tableBody = document.getElementById("product-table-body");
  const categoryTitle = document.getElementById("current-category-name");
  if (!tableBody || !categoryTitle)
    return;
  categoryTitle.innerText = categoryName === "All" ? "Full Price List" : categoryName;
  let filtered = categoryName === "All" ? products : products.filter((p) => p.category === categoryName);
  if (searchQuery) {
    const lowerQ = searchQuery.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(lowerQ));
  }
  tableBody.innerHTML = filtered.map((product) => {
    const qty = cart[product.id] || 0;
    return `
        <tr class="product-row border-b border-gray-100 md:border-gray-200 hover:bg-orange-50/30 transition duration-200 group grid grid-cols-2 md:table-row m-2 xs:m-4 md:m-0 rounded-xl xs:rounded-2xl md:rounded-none bg-white md:bg-transparent shadow-lg md:shadow-none overflow-hidden" data-id="${product.id}">
          <!-- IMG COLUMN: Explicit Split for Mobile/Desktop -->
          <td class="p-3 xs:p-4 md:p-3 col-span-2 md:col-auto md:table-cell align-middle">
            <!-- Mobile Block (Image + Details) -->
            <div class="flex items-center md:hidden">
                <div class="relative w-14 h-14 xs:w-16 xs:h-16 flex-shrink-0">
                    <div class="absolute inset-0 bg-gray-100 rounded-lg transform rotate-3 group-hover:rotate-6 transition"></div>
                    <img src="${product.image}" alt="img" class="relative w-14 h-14 xs:w-16 xs:h-16 object-cover rounded-lg border border-gray-300 shadow-sm">
                </div>
                <div class="ml-3 xs:ml-4 flex-grow">
                    <div class="font-bold text-gray-900 text-sm xs:text-base tracking-wide group-hover:text-yellow-600 transition truncate max-w-[150px] xs:max-w-none">${product.name}</div>
                    <div class="flex items-baseline gap-2 mt-0.5">
                        <span class="text-[10px] xs:text-xs text-gray-500 font-medium">Unit: ${product.unit}</span>
                        <span class="font-black text-gray-900 text-sm">₹${product.price}</span>
                        <span class="text-[10px] text-red-500 line-through">₹${product.originalPrice}</span>
                    </div>
                </div>
            </div>
            <!-- Desktop Block (Image Only, Centered) -->
            <div class="hidden md:flex justify-center">
                <div class="relative w-12 h-12 flex-shrink-0">
                    <div class="absolute inset-0 bg-gray-100 rounded-lg transform rotate-3 group-hover:rotate-6 transition"></div>
                    <img src="${product.image}" alt="img" class="relative w-12 h-12 object-cover rounded-lg border border-gray-300 shadow-sm">
                </div>
            </div>
          </td>

          <!-- Desktop Only Columns -->
          <td class="p-3 hidden md:table-cell">
            <div class="font-bold text-gray-900 tracking-wide group-hover:text-yellow-600 transition truncate">${product.name}</div>
          </td>
          <td class="p-3 text-center text-sm hidden md:table-cell text-gray-600 font-mono border-l border-r border-gray-100 bg-gray-50/50">${product.unit}</td>
          
          <!-- Desktop Only Price -->
          <td class="p-4 md:p-3 text-right hidden md:table-cell">
            <div class="text-xs text-red-500 line-through decoration-red-500/50">₹${product.originalPrice}</div>
            <div class="font-black text-gray-900 text-xl drop-shadow-sm">₹${product.price}</div>
          </td>

          <!-- ROW 2: Quantity and Subtotal -->
          <td class="p-3 xs:p-4 md:p-3 text-center flex items-center justify-center md:table-cell border-t border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent">
            <div class="flex items-center justify-center w-full">
                <div class="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden shrink-0">
                    <button onclick="changeQty('${product.id}', -1)" class="w-10 h-10 xs:w-11 xs:h-11 md:w-9 md:h-9 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 transition-colors text-gray-900 font-black border-r border-gray-200 flex items-center justify-center text-lg">-</button>
                    <input type="number" 
                          id="qty-${product.id}" 
                          value="${qty || ""}" 
                          placeholder="0"
                          class="w-12 xs:w-14 p-1 text-center text-gray-900 font-bold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-white text-sm xs:text-base h-10 xs:h-11 md:h-9"
                          oninput="updateManual('${product.id}')">
                    <button onclick="changeQty('${product.id}', 1)" class="w-10 h-10 xs:w-11 xs:h-11 md:w-9 md:h-9 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 transition-colors text-gray-900 font-black border-l border-gray-200 flex items-center justify-center text-lg">+</button>
                </div>
            </div>
          </td>
          <td class="p-3 xs:p-4 md:p-3 text-right font-black text-green-600 flex flex-col justify-center items-end md:table-cell border-t border-l border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent" id="total-${product.id}">
            <span class="md:hidden text-[10px] text-gray-400 uppercase font-bold block mb-0.5">Subtotal</span>
            <span class="total-value text-lg xs:text-xl md:text-lg">${qty ? "₹" + qty * product.price : "-"}</span>
          </td>
        </tr>
    `;
  }).join("");
  updateStats();
}
function renderCart() {
  const list = document.getElementById("cart-items-list");
  const empty = document.getElementById("cart-empty");
  const content = document.getElementById("cart-content");
  if (!list || !empty || !content)
    return;
  const cartEntries = Object.entries(cart);
  if (cartEntries.length === 0) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
    updateStats();
    return;
  }
  empty.classList.add("hidden");
  content.classList.remove("hidden");
  list.innerHTML = cartEntries.map(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    if (!product)
      return "";
    return `
            <div class="bg-white p-3 xs:p-4 rounded-xl xs:rounded-2xl shadow-lg border border-gray-100 flex flex-col gap-3 group">
                <!-- ROW 1: Image, Details, Subtotal -->
                <div class="flex items-center gap-3 xs:gap-4">
                    <img src="${product.image}" class="w-16 h-16 xs:w-20 xs:h-20 object-cover rounded-lg border shadow-sm">
                    <div class="flex-grow min-w-0">
                        <h4 class="font-bold text-gray-900 truncate text-sm xs:text-base">${product.name}</h4>
                        <div class="flex items-center gap-2 mt-0.5">
                            <span class="text-[10px] xs:text-xs text-gray-500 truncate font-medium">${product.unit}</span>
                            <span class="text-[10px] xs:text-xs font-bold text-gray-700">₹${product.price} each</span>
                        </div>
                    </div>
                    <div class="text-right flex-shrink-0">
                        <div class="text-[10px] text-gray-400 uppercase font-bold block mb-0.5">Total</div>
                        <div class="text-base xs:text-lg font-black text-gray-900">₹${qty * product.price}</div>
                    </div>
                </div>

                <!-- ROW 2: Interaction Controls -->
                <div class="flex items-center justify-between pt-3 border-t border-gray-50">
                    <div class="flex items-center border border-gray-300 rounded-lg overflow-hidden shadow-sm shrink-0">
                        <button onclick="changeQty('${id}', -1)" class="w-10 h-10 xs:w-11 xs:h-11 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 transition-colors text-gray-900 font-black border-r border-gray-200 flex items-center justify-center text-lg">-</button>
                        <span class="px-3 xs:px-5 font-black text-sm xs:text-base bg-white text-gray-900 min-w-[2.5rem] xs:min-w-[3rem] text-center h-10 xs:h-11 flex items-center justify-center">${qty}</span>
                        <button onclick="changeQty('${id}', 1)" class="w-10 h-10 xs:w-11 xs:h-11 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 transition-colors text-gray-900 font-black border-l border-gray-200 flex items-center justify-center text-lg">+</button>
                    </div>
                    <button onclick="updateCart('${id}', 0)" class="text-red-400 hover:text-red-600 text-[10px] xs:text-sm transition font-bold px-3 py-2 bg-red-50/50 rounded-lg border border-red-100/50">Remove</button>
                </div>
            </div>
        `;
  }).join("");
  updateStats();
}
window.updateManual = (id) => {
  const input = document.getElementById(`qty-${id}`);
  if (!input)
    return;
  let val = parseInt(input.value);
  if (isNaN(val) || val < 0)
    val = 0;
  updateCart(id, val);
};
window.changeQty = (id, delta) => {
  const current = cart[id] || 0;
  updateCart(id, Math.max(0, current + delta));
};
window.clearCart = () => {
  if (confirm("Are you sure you want to clear your cart?")) {
    Object.keys(cart).forEach((key) => delete cart[key]);
    saveCart();
    updateStats();
    handleRoute();
  }
};
function updateCart(id, quantity) {
  if (quantity > 0) {
    cart[id] = quantity;
  } else {
    delete cart[id];
  }
  saveCart();
  if (window.location.hash === "#cart") {
    renderCart();
  } else {
    const input = document.getElementById(`qty-${id}`);
    if (input) {
      input.value = quantity > 0 ? quantity.toString() : "";
    }
    const totalEl = document.getElementById(`total-${id}`);
    if (totalEl) {
      const product = products.find((p) => p.id === id);
      const valueSpan = totalEl.querySelector(".total-value");
      if (valueSpan) {
        valueSpan.innerText = quantity > 0 ? `₹${quantity * (product?.price || 0)}` : "-";
      }
    }
  }
  updateStats();
}
function saveCart() {
  localStorage.setItem("mars_cart", JSON.stringify(cart));
}
function updateStats() {
  let totalItems = 0;
  let grandTotal = 0;
  Object.entries(cart).forEach(([id, qty]) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      totalItems += qty;
      grandTotal += qty * product.price;
    }
  });
  [cartCountDesktop, cartCountMobile].forEach((el) => {
    if (el) {
      el.innerText = totalItems.toString();
      el.classList.toggle("hidden", totalItems === 0);
    }
  });
  document.querySelectorAll("#grand-total-display, #cart-grand-total, #form-total-display").forEach((el) => {
    if (el)
      el.innerText = `₹${grandTotal.toLocaleString("en-IN")}`;
  });
  const itemsDisplay = document.getElementById("cart-total-items");
  if (itemsDisplay)
    itemsDisplay.innerText = totalItems.toString();
}
var orderForm = document.getElementById("order-form");
if (orderForm) {
  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cartEntries = Object.entries(cart);
    if (cartEntries.length === 0) {
      alert("Your cart is empty! Please add some items first.");
      window.location.hash = "#categories";
      return;
    }
    let msg = `*ORDER ENQUIRY - MARS CRACKERS*

`;
    let total = 0;
    cartEntries.forEach(([id, qty]) => {
      const p = products.find((x) => x.id === id);
      if (p) {
        const line = p.price * qty;
        total += line;
        msg += `• ${p.name}
  Qty: ${qty} x ₹${p.price} = *₹${line}*
`;
      }
    });
    msg += `
 *GRAND TOTAL: ₹${total}*
`;
    const name = document.getElementById("customer-name")?.value;
    const mobile = document.getElementById("customer-mobile")?.value;
    const address = document.getElementById("customer-address")?.value;
    msg += `
 *Customer Details:*
Name: ${name}
Mobile: ${mobile}
Address: ${address}`;
    const phone = "919566182865";
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
  });
}
loadProductData();
window.addEventListener("storage", (e) => {
  if (e.key === "mars_cart") {
    cart = JSON.parse(e.newValue || "{}");
    updateStats();
    const hash = window.location.hash.substring(1) || "home";
    const segments = hash.split("/");
    const page = segments[0];
    const data = segments[1];
    if (page === "cart") {
      renderCart();
    } else if (page === "category" || page === "products") {
      const searchInput2 = document.getElementById("search-input");
      const query = searchInput2 ? searchInput2.value : "";
      if (page === "products") {
        renderProducts("All", query);
      } else {
        renderProducts(decodeURIComponent(data || ""), query);
      }
    }
  }
});
