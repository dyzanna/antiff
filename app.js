// ==========================================================================
// AURA - Automated Restaurant Service Application Logic
// ==========================================================================

// 1. Menu Database
const MENU_DATABASE = [
    {
        id: 'ent-01',
        name: 'Tequeños de Queso Andino',
        category: 'entradas',
        price: 18.00,
        description: 'Tequeños crocantes rellenos de queso paria derretido, acompañados de salsa guacamole especial.',
        image: 'images/burger_gourmet.png', // Fallback, we will use general if needed
        prepTime: '8 min',
        tags: ['Vegetariano']
    },
    {
        id: 'ent-02',
        name: 'Ceviche Clásico Carretillero',
        category: 'entradas',
        price: 26.00,
        description: 'Dados de pesca del día marinados en lima pura, cebolla morada, ají limo, camote glaseado y choclo tierno.',
        image: 'images/hero_restaurant.png',
        prepTime: '10 min',
        tags: ['Gluten-Free']
    },
    {
        id: 'fuerte-01',
        name: 'Hamburguesa AURA Gourmet',
        category: 'fuertes',
        price: 38.00,
        description: 'Carne angus seleccionada, pan brioche artesanal tostado con mantequilla, queso cheddar fundido y tocino crujiente caramelizado.',
        image: 'images/burger_gourmet.png',
        prepTime: '12 min',
        tags: []
    },
    {
        id: 'fuerte-02',
        name: 'Lomo Saltado AURA',
        category: 'fuertes',
        price: 45.00,
        description: 'Jugosos trozos de lomo fino salteados al wok con cebolla, tomate, ají amarillo, servido con papas nativas crujientes y arroz con choclo.',
        image: 'images/hero_restaurant.png',
        prepTime: '15 min',
        tags: []
    },
    {
        id: 'fuerte-03',
        name: 'Risotto de Hongos Silvestres',
        category: 'fuertes',
        price: 39.00,
        description: 'Arroz arborio cremoso con selección de hongos andinos y queso parmesano premium.',
        image: 'images/hero_restaurant.png',
        prepTime: '14 min',
        tags: ['Vegetariano', 'Gluten-Free']
    },
    {
        id: 'postre-01',
        name: 'Volcán de Chocolate Belga',
        category: 'postres',
        price: 22.00,
        description: 'Bizcocho tibio de chocolate amargo con centro líquido fundido, acompañado de helado artesanal de vainilla de Papantla.',
        image: 'images/dessert_chocolate.png',
        prepTime: '10 min',
        tags: ['Vegetariano']
    },
    {
        id: 'postre-02',
        name: 'Cheesecake de Maracuyá',
        category: 'postres',
        price: 19.00,
        description: 'Base crocante de galleta con crema suave de queso y cobertura brillante de coulis de maracuyá ácido.',
        image: 'images/dessert_chocolate.png',
        prepTime: '7 min',
        tags: ['Vegetariano']
    },
    {
        id: 'bebida-01',
        name: 'Chicha Morada de la Casa (1L)',
        category: 'bebidas',
        price: 15.00,
        description: 'Refrescante bebida tradicional elaborada con maíz morado hervido con piña, manzana y un toque de canela.',
        image: 'images/hero_restaurant.png',
        prepTime: '3 min',
        tags: ['Vegan', 'Gluten-Free']
    },
    {
        id: 'bebida-02',
        name: 'Limonada de Hierbabuena',
        category: 'bebidas',
        price: 12.00,
        description: 'Zumo de limón fresco batido con hojas de hierbabuena seleccionada y hielo picado.',
        image: 'images/hero_restaurant.png',
        prepTime: '3 min',
        tags: ['Vegan', 'Gluten-Free']
    }
];

// 2. Application State
let cart = [];
let orders = [];
let currentOrder = null;
let currentCategory = 'todos';
let searchQuery = '';

// Helper function to format currency
const formatCurrency = (amount) => {
    return `S/ ${amount.toFixed(2)}`;
};

// 3. Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Initial UI Elements setup
    renderMenu();
    updateCartUI();
    
    // Lucide Icons Render
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Set up category filters
    document.querySelectorAll('.cat-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            const btn = e.currentTarget;
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderMenu();
        });
    });

    // Search input handler
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderMenu();
        });
    }

    // Add to cart from Hero Special
    const heroBtn = document.getElementById('btn-hero-add');
    if (heroBtn) {
        heroBtn.addEventListener('click', () => {
            addToCart('fuerte-01');
        });
    }

    // Checkout Modal open/close handlers
    const checkoutTrigger = document.getElementById('btn-checkout-trigger');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckout = document.getElementById('btn-close-checkout');
    const cancelCheckout = document.getElementById('btn-cancel-checkout');
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutTrigger) {
        checkoutTrigger.addEventListener('click', () => {
            if (cart.length > 0) {
                checkoutModal.classList.add('active');
            }
        });
    }

    const hideCheckoutModal = () => {
        if (checkoutModal) checkoutModal.classList.remove('active');
    };

    if (closeCheckout) closeCheckout.addEventListener('click', hideCheckoutModal);
    if (cancelCheckout) cancelCheckout.addEventListener('click', hideCheckoutModal);

    // Confirm Order submit handler
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const selectedTableRadio = document.querySelector('input[name="table_num"]:checked');
            const selectedPaymentRadio = document.querySelector('input[name="payment_method"]:checked');
            
            const tableNum = selectedTableRadio ? selectedTableRadio.value : '1';
            const paymentMethod = selectedPaymentRadio ? selectedPaymentRadio.value : 'card';
            
            submitOrder(tableNum, paymentMethod);
        });
    }

    // Status Modal close handler
    const closeStatusBtn = document.getElementById('btn-close-status');
    const statusModal = document.getElementById('status-modal');
    if (closeStatusBtn) {
        closeStatusBtn.addEventListener('click', () => {
            if (statusModal) statusModal.classList.remove('active');
        });
    }

    // Staff dashboard modal handlers
    const staffToggleBtn = document.getElementById('btn-toggle-staff');
    const staffModal = document.getElementById('staff-modal');
    const closeStaffBtn = document.getElementById('btn-close-staff');

    if (staffToggleBtn && staffModal) {
        staffToggleBtn.addEventListener('click', () => {
            staffModal.classList.add('active');
            renderStaffDashboard();
        });
    }

    if (closeStaffBtn && staffModal) {
        closeStaffBtn.addEventListener('click', () => {
            staffModal.classList.remove('active');
        });
    }
});

// 4. Rendering the Menu
function renderMenu() {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = MENU_DATABASE.filter(item => {
        const matchesCategory = currentCategory === 'todos' || item.category === currentCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery) || 
                              item.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                <i data-lucide="search" style="width: 48px; height: 48px; margin-bottom: 1rem;"></i>
                <p>No encontramos platos que coincidan con tu búsqueda.</p>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        
        let tagsHtml = '';
        if (item.tags && item.tags.length > 0) {
            tagsHtml = `<div class="diet-tags">` + 
                item.tags.map(t => {
                    const tagClass = t.toLowerCase().includes('vega') ? 'tag-vegan' : 'tag-gf';
                    return `<span class="tag ${tagClass}">${t}</span>`;
                }).join('') + `</div>`;
        }

        card.innerHTML = `
            <div class="card-img-container">
                <img src="${item.image}" alt="${item.name}">
                ${tagsHtml}
            </div>
            <div class="card-content">
                <div class="card-header-row">
                    <h3 class="card-title">${item.name}</h3>
                    <span class="card-price">${formatCurrency(item.price)}</span>
                </div>
                <p class="card-description">${item.description}</p>
                <div class="card-footer">
                    <span class="prep-time">
                        <i data-lucide="clock"></i>
                        <span>${item.prepTime}</span>
                    </span>
                    <button class="btn-icon add-to-cart-btn" data-id="${item.id}" title="Agregar al pedido">
                        <i data-lucide="plus"></i>
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    // Add listeners to new buttons
    grid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            addToCart(id);
        });
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// 5. Cart Operations
function addToCart(itemId) {
    const item = MENU_DATABASE.find(i => i.id === itemId);
    if (!item) return;

    const existing = cart.find(c => c.item.id === itemId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            item: item,
            quantity: 1
        });
    }

    updateCartUI();
    
    // Quick micro-animation for the cart button/badge
    const badge = document.getElementById('cart-count-badge');
    if (badge) {
        badge.style.transform = 'scale(1.2)';
        setTimeout(() => badge.style.transform = 'scale(1)', 150);
    }
}

function removeFromCart(itemId) {
    cart = cart.filter(c => c.item.id !== itemId);
    updateCartUI();
}

function changeQuantity(itemId, delta) {
    const existing = cart.find(c => c.item.id === itemId);
    if (!existing) return;

    existing.quantity += delta;
    if (existing.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        updateCartUI();
    }
}

function updateCartUI() {
    const emptyState = document.getElementById('cart-empty-state');
    const itemsContainer = document.getElementById('cart-items-container');
    const footerSummary = document.getElementById('cart-footer-summary');
    const badge = document.getElementById('cart-count-badge');

    if (!emptyState || !itemsContainer || !footerSummary || !badge) return;

    if (cart.length === 0) {
        emptyState.style.display = 'flex';
        itemsContainer.style.display = 'none';
        footerSummary.style.display = 'none';
        badge.textContent = '0 items';
        return;
    }

    emptyState.style.display = 'none';
    itemsContainer.style.display = 'flex';
    footerSummary.style.display = 'flex';

    itemsContainer.innerHTML = '';
    let totalItems = 0;
    let subtotal = 0;

    cart.forEach(c => {
        totalItems += c.quantity;
        subtotal += c.item.price * c.quantity;

        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
            <img src="${c.item.image}" alt="${c.item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div>
                    <h4 class="cart-item-title">${c.item.name}</h4>
                    <span class="cart-item-price">${formatCurrency(c.item.price)}</span>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-picker">
                        <button class="q-btn btn-minus" data-id="${c.item.id}">-</button>
                        <span class="q-count">${c.quantity}</span>
                        <button class="q-btn btn-plus" data-id="${c.item.id}">+</button>
                    </div>
                    <button class="btn-remove-item" data-id="${c.item.id}" title="Eliminar">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `;
        itemsContainer.appendChild(row);
    });

    badge.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

    // Update prices
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    document.getElementById('cart-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('cart-tax').textContent = formatCurrency(tax);
    document.getElementById('cart-total').textContent = formatCurrency(total);

    // Event listeners for quantity buttons
    itemsContainer.querySelectorAll('.btn-minus').forEach(btn => {
        btn.addEventListener('click', (e) => changeQuantity(e.target.dataset.id, -1));
    });
    itemsContainer.querySelectorAll('.btn-plus').forEach(btn => {
        btn.addEventListener('click', (e) => changeQuantity(e.target.dataset.id, 1));
    });
    itemsContainer.querySelectorAll('.btn-remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => removeFromCart(e.currentTarget.dataset.id));
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// 6. Submitting the Order
function submitOrder(tableNum, paymentMethod) {
    const orderId = Math.floor(1000 + Math.random() * 9000); // 4-digit ID
    const newOrder = {
        id: orderId,
        table: tableNum,
        payment: paymentMethod,
        items: [...cart],
        subtotal: cart.reduce((sum, c) => sum + (c.item.price * c.quantity), 0),
        status: 'received', // received -> cooking -> ready -> delivered
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        eta: 15 // minutes estimation
    };

    orders.push(newOrder);
    currentOrder = newOrder;

    // Reset local state
    cart = [];
    updateCartUI();
    hideCheckoutModal();

    // Update Header Mesa badge
    const tableDisplay = document.getElementById('table-display');
    if (tableDisplay) {
        tableDisplay.innerHTML = `<i data-lucide="map-pin"></i><span>Mesa ${tableNum}</span>`;
        tableDisplay.style.background = 'rgba(212,175,55,0.15)';
    }

    // Open tracking window
    showOrderTracking(newOrder);

    // Start auto transition simulations
    simulateOrderProgress(newOrder.id);

    if (window.lucide) window.lucide.createIcons();
}

function hideCheckoutModal() {
    const checkoutModal = document.getElementById('checkout-modal');
    if (checkoutModal) checkoutModal.classList.remove('active');
}

// 7. Order Tracking System
function showOrderTracking(order) {
    const statusModal = document.getElementById('status-modal');
    if (!statusModal) return;

    // Populate metadata
    document.getElementById('status-order-id').textContent = `#${order.id}`;
    document.getElementById('status-table-id').textContent = order.table;
    
    updateTrackingTimeline(order);

    statusModal.classList.add('active');
}

function updateTrackingTimeline(order) {
    const steps = ['received', 'cooking', 'ready', 'delivered'];
    const currentIdx = steps.indexOf(order.status);

    steps.forEach((step, idx) => {
        const stepEl = document.getElementById(`step-${step}`);
        if (!stepEl) return;

        // Reset classes
        stepEl.classList.remove('completed', 'active');

        if (idx < currentIdx) {
            stepEl.classList.add('completed');
        } else if (idx === currentIdx) {
            stepEl.classList.add('active');
        }
    });

    // Update main text/icon in the status card
    const titleEl = document.getElementById('status-title');
    const mainIcon = document.getElementById('status-icon-main');
    const etaEl = document.getElementById('eta-timer');

    if (titleEl && mainIcon && etaEl) {
        switch (order.status) {
            case 'received':
                titleEl.textContent = 'Pedido Recibido';
                mainIcon.setAttribute('data-lucide', 'clipboard-list');
                etaEl.textContent = `${order.eta}:00 min`;
                break;
            case 'cooking':
                titleEl.textContent = 'En Cocina';
                mainIcon.setAttribute('data-lucide', 'flame');
                etaEl.textContent = '10:00 min';
                break;
            case 'ready':
                titleEl.textContent = '¡Listo para Servir!';
                mainIcon.setAttribute('data-lucide', 'bell');
                etaEl.textContent = '¡Ya va en camino!';
                break;
            case 'delivered':
                titleEl.textContent = 'Pedido Entregado';
                mainIcon.setAttribute('data-lucide', 'utensils');
                etaEl.textContent = '¡Buen provecho!';
                break;
            default:
                titleEl.textContent = 'Preparando tu pedido';
                mainIcon.setAttribute('data-lucide', 'chef-hat');
        }
    }

    if (window.lucide) window.lucide.createIcons();
}

// Simulation of automatic progression (for demo purposes)
function simulateOrderProgress(orderId) {
    const intervals = [
        { nextStatus: 'cooking', delay: 10000 },  // Cook after 10s
        { nextStatus: 'ready', delay: 22000 },    // Ready after another 12s
        { nextStatus: 'delivered', delay: 32000 } // Delivered after another 10s
    ];

    intervals.forEach(step => {
        setTimeout(() => {
            const order = orders.find(o => o.id === orderId);
            // Only update if it hasn't been changed to a newer state manually by the staff
            if (order) {
                const currentIdx = ['received', 'cooking', 'ready', 'delivered'].indexOf(order.status);
                const nextIdx = ['received', 'cooking', 'ready', 'delivered'].indexOf(step.nextStatus);
                
                if (nextIdx > currentIdx) {
                    order.status = step.nextStatus;
                    
                    // If this is the current active tracking, update UI
                    if (currentOrder && currentOrder.id === orderId) {
                        updateTrackingTimeline(order);
                    }
                    
                    // Update staff view if open
                    renderStaffDashboard();
                }
            }
        }, step.delay);
    });
}

// 8. Staff Panel Dashboard
function renderStaffDashboard() {
    const listContainer = document.getElementById('staff-orders-list');
    if (!listContainer) return;

    if (orders.length === 0) {
        listContainer.innerHTML = '<div class="no-orders-message">No hay pedidos registrados aún.</div>';
        return;
    }

    listContainer.innerHTML = '';

    // Sort: newest first
    const sortedOrders = [...orders].reverse();

    sortedOrders.forEach(order => {
        const total = order.subtotal * 1.18;
        const totalItems = order.items.reduce((sum, c) => sum + c.quantity, 0);

        const card = document.createElement('div');
        card.className = `staff-order-card ${currentOrder && currentOrder.id === order.id ? 'selected' : ''}`;
        card.dataset.id = order.id;
        
        let statusText = 'Recibido';
        if (order.status === 'cooking') statusText = 'En Cocina';
        if (order.status === 'ready') statusText = 'Listo';
        if (order.status === 'delivered') statusText = 'Entregado';

        card.innerHTML = `
            <div class="order-meta-header">
                <span class="order-number">Orden #${order.id}</span>
                <span class="status-pill ${order.status}">${statusText}</span>
            </div>
            <div class="order-card-footer">
                <span>Mesa ${order.table} • ${totalItems} platos</span>
                <span>${formatCurrency(total)}</span>
            </div>
        `;

        card.addEventListener('click', () => {
            selectOrderForStaffDetail(order.id);
        });

        listContainer.appendChild(card);
    });
}

function selectOrderForStaffDetail(orderId) {
    const pane = document.getElementById('staff-detail-pane');
    if (!pane) return;

    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Highlight card
    document.querySelectorAll('.staff-order-card').forEach(c => {
        c.classList.remove('selected');
        if (parseInt(c.dataset.id) === orderId) {
            c.classList.add('selected');
        }
    });

    const tax = order.subtotal * 0.18;
    const total = order.subtotal + tax;

    let itemsHtml = order.items.map(c => `
        <div class="detail-item-row">
            <div class="detail-qty-name">
                <span class="detail-qty">${c.quantity}x</span>
                <span>${c.item.name}</span>
            </div>
            <span>${formatCurrency(c.item.price * c.quantity)}</span>
        </div>
    `).join('');

    pane.innerHTML = `
        <div class="detail-header">
            <div>
                <h2>Detalle: Orden #${order.id}</h2>
                <p>Mesa ${order.table} • Hora: ${order.timestamp}</p>
            </div>
            <span class="status-pill ${order.status}" id="detail-status-badge">
                ${order.status === 'received' ? 'Recibido' : order.status === 'cooking' ? 'En Cocina' : order.status === 'ready' ? 'Listo' : 'Entregado'}
            </span>
        </div>

        <div class="detail-items-list">
            ${itemsHtml}
        </div>

        <div class="detail-total-row">
            <span>Total Facturado</span>
            <span>${formatCurrency(total)}</span>
        </div>

        <div class="detail-actions">
            <label>Acciones del Personal (Cambiar Estado)</label>
            <div class="actions-buttons-row">
                <button class="btn btn-secondary action-btn" data-status="cooking" ${order.status !== 'received' ? 'disabled' : ''}>
                    <i data-lucide="flame"></i> En Cocina
                </button>
                <button class="btn btn-secondary action-btn" data-status="ready" ${['ready', 'delivered'].includes(order.status) ? 'disabled' : ''}>
                    <i data-lucide="bell"></i> Listo
                </button>
                <button class="btn btn-primary action-btn" data-status="delivered" ${order.status === 'delivered' ? 'disabled' : ''} style="grid-column: span 2;">
                    <i data-lucide="utensils"></i> Entregado / Finalizado
                </button>
            </div>
        </div>
    `;

    // Listeners for action buttons
    pane.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nextStatus = e.currentTarget.dataset.status;
            updateOrderStatusFromStaff(orderId, nextStatus);
        });
    });

    if (window.lucide) window.lucide.createIcons();
}

function updateOrderStatusFromStaff(orderId, nextStatus) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    order.status = nextStatus;
    
    // Refresh UI panels
    renderStaffDashboard();
    selectOrderForStaffDetail(orderId);

    // If tracking modal is viewing this, update its timeline
    if (currentOrder && currentOrder.id === orderId) {
        updateTrackingTimeline(order);
    }
}
