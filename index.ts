import { products, categories, type Product } from './data/products.ts';
import { startFireworks } from './fireworks.ts';

startFireworks('fireworks-canvas');
console.log('Mars Crackers Script Initialized');
console.log('Products:', products.length);
console.log('Categories:', categories.length);

// Poster Click Effect
const posterContainer = document.getElementById('hero-poster-container');
const posterRipple = document.getElementById('poster-ripple');

if (posterContainer && posterRipple) {
    posterContainer.addEventListener('click', () => {
        // Flash White
        posterRipple.classList.remove('bg-white/0');
        posterRipple.classList.add('bg-white/50');

        startFireworks('fireworks-canvas'); // Trigger extra fireworks on click!

        setTimeout(() => {
            posterRipple.classList.remove('bg-white/50');
            posterRipple.classList.add('bg-white/0');
        }, 200);
    });
}

const tableBody = document.getElementById('product-table-body');
const totalItemsEl = document.getElementById('total-items-count');
const grandTotalEl = document.getElementById('grand-total-display');
const searchInput = document.getElementById('search-input') as HTMLInputElement;
const searchInputMobile = document.getElementById('search-input-mobile') as HTMLInputElement;
const orderForm = document.getElementById('order-form') as HTMLFormElement;

// State
const cart: Record<string, number> = {};

function renderProducts() {
    console.log('renderProducts called');
    if (!tableBody) {
        console.error('tableBody not found!');
        return;
    }
    console.log('Rendering', products.length, 'products into', tableBody.id);

    let html = '';

    categories.forEach(category => {
        const categoryProducts = products.filter(p => p.category === category);

        // Category Header (Glowing Yellow-Orange-Red Gradient)
        html += `
      <tr class="category-row">
        <td colspan="6" class="p-3 text-center font-black text-xl uppercase mars-category-header tracking-widest">
          <span class="bg-clip-text text-transparent bg-gradient-to-r from-yellow-500 via-orange-500 to-red-600 drop-shadow-sm">
            ${category}
          </span>
        </td>
      </tr>
    `;

        categoryProducts.forEach(product => {
            html += `
        <tr class="product-row border-b border-gray-100 md:border-gray-200 hover:bg-gray-50 transition duration-200 group grid grid-cols-3 md:table-row m-4 md:m-0 rounded-2xl md:rounded-none bg-white md:bg-transparent shadow-lg md:shadow-none overflow-hidden" data-id="${product.id}">
          
          <!-- Column 1: Image & Name (Mobile: spans all 3 cols, Desktop: col 1) -->
          <td class="p-4 md:p-3 col-span-3 md:col-auto md:table-cell flex items-center">
            <div class="relative w-16 h-16 md:w-12 md:h-12 flex-shrink-0">
                <div class="absolute inset-0 bg-gray-100 rounded-lg transform rotate-3 group-hover:rotate-6 transition"></div>
                <img src="${product.image}" alt="img" class="relative w-16 h-16 md:w-12 md:h-12 object-cover rounded-lg border border-gray-300 shadow-sm">
            </div>
            <!-- Mobile-only name display -->
            <div class="ml-4 md:hidden">
                <div class="font-bold text-gray-900 text-lg tracking-wide group-hover:text-yellow-600 transition">${product.name}</div>
                <div class="text-xs text-gray-500 mt-0.5">Unit: <span class="text-gray-700 font-medium">${product.unit}</span></div>
            </div>
          </td>
          
          <!-- Column 2: Name (Desktop Only) -->
          <td class="p-3 hidden md:table-cell items-center">
            <div class="font-bold text-gray-900 tracking-wide group-hover:text-yellow-600 transition truncate">${product.name}</div>
          </td>

          <!-- Column 3: Unit (Desktop Only) -->
          <td class="p-3 text-center text-sm hidden md:table-cell text-gray-600 font-mono border-l border-r border-gray-100 bg-gray-50/50">${product.unit}</td>

          <!-- Column 4: Price -->
          <td class="p-4 md:p-3 text-center md:text-right md:table-cell flex flex-col justify-center items-center md:block border-t border-gray-50 md:border-none bg-gray-50/30 md:bg-transparent">
            <div class="text-[10px] md:text-xs text-red-500 line-through decoration-red-500/50">₹${product.originalPrice}</div>
            <div class="font-black text-gray-900 text-lg md:text-xl drop-shadow-sm">₹${product.price}</div>
            <div class="text-[10px] text-gray-400 uppercase font-bold md:hidden mt-1">Price</div>
          </td>

          <!-- Column 5: Qty -->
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

          <!-- Column 6: Total -->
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
    (window as any).updateManual = (id: string) => {
        const input = document.getElementById(`qty-${id}`) as HTMLInputElement;
        if (!input) return;

        // Handle empty input as 0
        let val = parseInt(input.value);
        if (isNaN(val) || val < 0) val = 0;

        updateCart(id, val);
    };
}

function updateCart(id: string, quantity: number) {
    if (quantity > 0) {
        cart[id] = quantity;
    } else {
        delete cart[id];
    }

    updateRowTotal(id);
    calculateGrandTotals();
}

function updateRowTotal(id: string) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const qty = cart[id] || 0;
    const totalEl = document.getElementById(`total-${id}`);
    const row = totalEl?.closest('tr');

    if (totalEl) {
        const valueSpan = totalEl.querySelector('.total-value') as HTMLElement;
        if (qty > 0) {
            if (valueSpan) {
                valueSpan.innerText = `₹${qty * product.price}`;
            } else {
                (totalEl as HTMLElement).innerText = `₹${qty * product.price}`;
            }
            totalEl.classList.add('font-bold');
            if (row) row.classList.add('ring-2', 'ring-yellow-400', 'md:ring-0');
        } else {
            if (valueSpan) {
                valueSpan.innerText = '-';
            } else {
                (totalEl as HTMLElement).innerText = '-';
            }
            totalEl.classList.remove('font-bold');
            if (row) row.classList.remove('ring-2', 'ring-yellow-400', 'md:ring-0');
        }
    }
}

function calculateGrandTotals() {
    let totalItems = 0;
    let grandTotal = 0;

    Object.entries(cart).forEach(([id, qty]) => {
        const product = products.find(p => p.id === id);
        if (product) {
            totalItems += qty;
            grandTotal += qty * product.price;
        }
    });

    if (totalItemsEl) (totalItemsEl as HTMLElement).innerText = totalItems.toString();
    if (grandTotalEl) (grandTotalEl as HTMLElement).innerText = `₹${grandTotal.toLocaleString('en-IN')}`;
    const formTotalEl = document.getElementById('form-total-display');
    if (formTotalEl) (formTotalEl as HTMLElement).innerText = `₹${grandTotal.toLocaleString('en-IN')}`;
}

// Search Logic
function handleSearch(term: string) {
    term = term.toLowerCase();
    const rows = document.querySelectorAll('.product-row');

    rows.forEach(row => {
        const nameData = row.querySelector('td:nth-child(2)')?.textContent || '';
        if (nameData.toLowerCase().includes(term)) {
            (row as HTMLElement).style.display = '';
        } else {
            (row as HTMLElement).style.display = 'none';
        }
    });

    // Handle empty categories visibility
    const catRows = document.querySelectorAll('.category-row');
    // Simple approach: Show all categories for now, or sophisticated logic to look ahead at next siblings until next category
    // For simplicity, let's keep headers visible or simple hide
    // We can iterate and see if any visible siblings exist
}

[searchInput, searchInputMobile].forEach(input => {
    if (input) {
        input.addEventListener('input', (e) => handleSearch((e.target as HTMLInputElement).value));
    }
});

// Form Logic
if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (Object.keys(cart).length === 0) {
            alert("Cart is empty");
            return;
        }

        let msg = "Order Summary:\n";
        let total = 0;
        Object.entries(cart).forEach(([id, qty]) => {
            const p = products.find(x => x.id === id);
            const line = (p?.price || 0) * qty;
            total += line;
            msg += `${p?.name}: ${qty} x ${p?.price} = ₹${line}\n`;
        });
        msg += `\nTotal: ₹${total}`;

        // Customer Details
        const nameInput = document.getElementById('customer-name') as HTMLInputElement;
        const mobileInput = document.getElementById('customer-mobile') as HTMLInputElement;
        const addressInput = document.getElementById('customer-address') as HTMLTextAreaElement;

        msg += `\n\nCustomer Details:\n----------------\nName: ${nameInput?.value}\nMobile: ${mobileInput?.value}\nAddress: ${addressInput?.value}`;

        // WhatsApp Redirect
        const phone = "919566182865"; // Updated per user request
        const encoded = encodeURIComponent(msg);
        window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank');
    });
}

renderProducts();