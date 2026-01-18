// Load sales data from localStorage
function loadSalesData() {
    return JSON.parse(localStorage.getItem('orders') || '[]');
}

// Populate year dropdown
function populateYears() {
    const orders = loadSalesData();
    const years = new Set();
    const currentYear = new Date().getFullYear();
    
    // Add current year and next year
    years.add(currentYear);
    years.add(currentYear + 1);
    
    // Extract years from orders
    orders.forEach(order => {
        const date = new Date(order.date);
        years.add(date.getFullYear());
    });
    
    const yearSelect = document.getElementById('year-select');
    const sortedYears = Array.from(years).sort((a, b) => b - a);
    
    yearSelect.innerHTML = sortedYears.map(year => 
        `<option value="${year}" ${year === currentYear ? 'selected' : ''}>${year}</option>`
    ).join('');
}

// Set current month as default
function setCurrentMonth() {
    const currentMonth = new Date().getMonth();
    document.getElementById('month-select').value = currentMonth;
}

// Filter sales by month and year
function filterSales() {
    const year = parseInt(document.getElementById('year-select').value);
    const month = parseInt(document.getElementById('month-select').value);
    
    const orders = loadSalesData();
    const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate.getFullYear() === year && orderDate.getMonth() === month;
    });
    
    displayReport(filteredOrders);
}

// Show all sales
function showAllSales() {
    const orders = loadSalesData();
    displayReport(orders);
}

// Calculate sales statistics
function calculateSales(orders) {
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    return {
        totalSales,
        totalOrders,
        avgOrder
    };
}

// Display sales report
function displayReport(orders) {
    const stats = calculateSales(orders);
    
    // Update statistics
    document.getElementById('total-sales').textContent = '₹' + stats.totalSales.toFixed(2);
    document.getElementById('total-orders').textContent = stats.totalOrders;
    document.getElementById('avg-order').textContent = '₹' + stats.avgOrder.toFixed(2);
    
    // Display orders
    displayOrders(orders);
    
    // Display item breakdown
    displayItemBreakdown(orders);
}

// Display orders table
function displayOrders(orders) {
    const container = document.getElementById('orders-container');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="empty-message">No orders found for the selected period.</p>';
        return;
    }
    
    // Sort orders by date (newest first)
    const sortedOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = `
        <table class="orders-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Date & Time</th>
                    <th>Items</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${sortedOrders.map(order => {
                    const date = new Date(order.date);
                    const formattedDate = date.toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                    
                    const itemsList = order.items.map(item => 
                        `${item.name} (${item.quantity}x)`
                    ).join(', ');
                    
                    return `
                        <tr>
                            <td>${order.id}</td>
                            <td>${formattedDate}</td>
                            <td>${itemsList}</td>
                            <td>₹${order.total.toFixed(2)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

// Display item-wise breakdown
function displayItemBreakdown(orders) {
    const container = document.getElementById('item-breakdown-container');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="empty-message">No sales data available.</p>';
        return;
    }
    
    // Calculate item-wise totals
    const itemStats = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!itemStats[item.name]) {
                itemStats[item.name] = {
                    name: item.name,
                    quantity: 0,
                    revenue: 0
                };
            }
            itemStats[item.name].quantity += item.quantity;
            itemStats[item.name].revenue += item.total;
        });
    });
    
    // Convert to array and sort by revenue
    const itemsArray = Object.values(itemStats).sort((a, b) => b.revenue - a.revenue);
    
    if (itemsArray.length === 0) {
        container.innerHTML = '<p class="empty-message">No item sales data available.</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="item-breakdown">
            ${itemsArray.map(item => `
                <div class="item-breakdown-item">
                    <span><strong>${item.name}</strong></span>
                    <span>Quantity: ${item.quantity}</span>
                    <span>Revenue: ₹${item.revenue.toFixed(2)}</span>
                </div>
            `).join('')}
        </div>
    `;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    populateYears();
    setCurrentMonth();
    
    // Load and display all sales initially
    const orders = loadSalesData();
    displayReport(orders);
    
    // Auto-filter on month/year change
    document.getElementById('year-select').addEventListener('change', filterSales);
    document.getElementById('month-select').addEventListener('change', filterSales);
});
