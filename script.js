// Initialize default menu items if not exists
function initializeMenu() {
    if (!localStorage.getItem('menuItems')) {
        const defaultMenu = [
            { id: 1, name: "Idly", price: 30, image: "images/idly.jpg" },
            { id: 2, name: "Puttu", price: 40, image: "images/puttu.jpg" },
            { id: 3, name: "Poori", price: 35, image: "images/poori.jpg" },
            { id: 4, name: "Coffee", price: 20, image: "images/coffee.jpg" },
            { id: 5, name: "Dosai", price: 50, image: "images/dosai.jpg" },
            { id: 6, name: "Vada", price: 25, image: "images/vada.jpg" },
            { id: 7, name: "Pazhampori", price: 30, image: "images/pazhampori.jpg" }
        ];
        localStorage.setItem('menuItems', JSON.stringify(defaultMenu));
    }
}

// Load menu items from localStorage
function loadMenu() {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const menuGrid = document.getElementById('menu-grid');
    
    if (menuItems.length === 0) {
        menuGrid.innerHTML = '<p>No menu items available. Please add items in Manage Menu.</p>';
        return;
    }
    
    menuGrid.innerHTML = menuItems.map(item => `
        <div class="menu-item" onclick="addToCart(${item.id})">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM2YjcyODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZTwvdGV4dD48L3N2Zz4='">
            <h3>${item.name}</h3>
            <p class="price">₹${item.price}</p>
        </div>
    `).join('');
}

// Add item to cart
function addToCart(itemId) {
    const menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) return;
    
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(c => c.itemId === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        existingItem.total = existingItem.price * existingItem.quantity;
    } else {
        cart.push({
            itemId: item.id,
            name: item.name,
            price: item.price,
            quantity: 1,
            total: item.price
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
}

// Update cart display
function updateCart() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price} each</div>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.itemId}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.itemId}, 1)">+</button>
                <button class="remove-item" onclick="removeFromCart(${item.itemId})">Remove</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + item.total, 0);
    cartTotal.textContent = total;
}

// Update item quantity in cart
function updateQuantity(itemId, change) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find(c => c.itemId === itemId);
    
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        cart = cart.filter(c => c.itemId !== itemId);
    } else {
        item.total = item.price * item.quantity;
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
}

// Remove item from cart
function removeFromCart(itemId) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart = cart.filter(c => c.itemId !== itemId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
}

// Calculate cart total
function calculateTotal() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((sum, item) => sum + item.total, 0);
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        localStorage.setItem('cart', JSON.stringify([]));
        updateCart();
    }
}

// Show QR code modal
function showQRCode() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
        alert('Your cart is empty. Please add items to cart first.');
        return;
    }
    
    const total = calculateTotal();
    document.getElementById('payment-amount').textContent = total;
    
    const modal = document.getElementById('qr-modal');
    modal.style.display = 'block';
}

// Close QR modal
function closeQRModal() {
    const modal = document.getElementById('qr-modal');
    modal.style.display = 'none';
}

// Process payment
function processPayment() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
        alert('Cart is empty!');
        return;
    }
    
    const total = calculateTotal();
    const order = {
        id: 'order_' + Date.now(),
        items: [...cart],
        total: total,
        date: new Date().toISOString(),
        status: 'completed'
    };
    
    // Save order to localStorage
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    localStorage.setItem('cart', JSON.stringify([]));
    updateCart();
    
    // Close modal
    closeQRModal();
    
    // Show success message
    alert('Payment completed successfully! Order ID: ' + order.id);
    
    // Generate bill for printing
    generateBill(order);
}

// Generate bill HTML
function generateBill(order) {
    const billContainer = document.getElementById('print-bill-container');
    const date = new Date(order.date);
    const formattedDate = date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    billContainer.innerHTML = `
        <div class="bill-content">
            <div class="bill-header">
                <h1>Restaurant Bill</h1>
                <p>Order ID: ${order.id}</p>
            </div>
            <div class="bill-info">
                <p><strong>Date:</strong> ${formattedDate}</p>
            </div>
            <div class="bill-items">
                <h3>Items:</h3>
                ${order.items.map(item => `
                    <div class="bill-item">
                        <span>${item.name} x ${item.quantity} @ ₹${item.price}</span>
                        <span>₹${item.total}</span>
                    </div>
                `).join('')}
            </div>
            <div class="bill-total">
                <p>Total: ₹${order.total}</p>
            </div>
            <div class="bill-footer">
                <p>Thank you for your visit!</p>
            </div>
        </div>
    `;
}

// Print bill
function printBill() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
        alert('Your cart is empty. Please add items to cart first.');
        return;
    }
    
    // Create temporary order for printing
    const tempOrder = {
        id: 'temp_' + Date.now(),
        items: [...cart],
        total: calculateTotal(),
        date: new Date().toISOString(),
        status: 'pending'
    };
    
    generateBill(tempOrder);
    
    // Trigger print
    setTimeout(() => {
        window.print();
    }, 100);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeMenu();
    loadMenu();
    updateCart();
    
    // Clear cart button
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    
    // Pay now button
    document.getElementById('pay-now-btn').addEventListener('click', showQRCode);
    
    // Print bill button
    document.getElementById('print-bill-btn').addEventListener('click', printBill);
    
    // Complete payment button
    document.getElementById('complete-payment-btn').addEventListener('click', processPayment);
    
    // Close modal when clicking X
    document.querySelector('.close').addEventListener('click', closeQRModal);
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('qr-modal');
        if (event.target === modal) {
            closeQRModal();
        }
    }
});
