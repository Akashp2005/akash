// --- State Management ---
let products = [
    { id: 1, name: "Milk", stock: 20, price: 50, sales: 0 },
    { id: 2, name: "Bread", stock: 15, price: 40, sales: 0 },
    { id: 3, name: "Maggi", stock: 30, price: 20, sales: 0 },
    { id: 4, name: "Eggs", stock: 50, price: 6, sales: 0 }
];

let salesChartInstance = null;
let notificationCount = 0;

// --- DOM Elements ---
const productList = document.getElementById('product-list');
const totalSoldEl = document.getElementById('total-sold');
const mostSellingEl = document.getElementById('most-selling');
const leastSellingEl = document.getElementById('least-selling');
const checkUnsoldBtn = document.getElementById('check-unsold-btn');
const refreshAiBtn = document.getElementById('refresh-ai-btn');
const aiInsightsContainer = document.getElementById('ai-insights');
const notificationsList = document.getElementById('notifications-list');
const notificationCountEl = document.getElementById('notification-count');
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menu-toggle');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    renderProducts();
    updateStats();
    generateAIInsights();
    
    // Toggle sidebar for mobile
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebar.classList.toggle('closed');
    });

    // Check Unsold Products Button
    checkUnsoldBtn.addEventListener('click', checkUnsoldProducts);
    
    // Refresh AI Insights Button
    refreshAiBtn.addEventListener('click', () => {
        addNotification('AI Insights refreshed manually.', 'info');
        generateAIInsights();
    });
});

// --- Core Functions ---

function renderProducts() {
    productList.innerHTML = '';
    
    products.forEach(product => {
        const tr = document.createElement('tr');
        
        // Stock Badge Styling
        let stockClass = product.stock > 10 ? 'high' : (product.stock < 5 ? 'low' : '');
        let stockBadge = `<span class="stock-badge ${stockClass}">${product.stock}</span>`;

        tr.innerHTML = `
            <td><strong>${product.name}</strong></td>
            <td>${stockBadge}</td>
            <td>₹${product.price}</td>
            <td>${product.sales}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="sellProduct(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Sell
                    </button>
                    <button class="btn btn-success" onclick="restockProduct(${product.id})">
                        <i class="fas fa-plus"></i> Restock
                    </button>
                </div>
            </td>
        `;
        productList.appendChild(tr);
    });
}

function sellProduct(productId) {
    const product = products.find(p => p.id === productId);
    
    if (product.stock > 0) {
        product.stock -= 1;
        product.sales += 1;
        
        addNotification(`Product sold successfully: ${product.name}`, 'success');
        
        // Check for low stock immediately after selling
        if (product.stock < 5) {
            addNotification(`Low stock warning. Please restock ${product.name}.`, 'danger');
        }

        updateDashboard();
    } else {
        addNotification(`Cannot sell ${product.name}. Out of stock!`, 'danger');
    }
}

function restockProduct(productId) {
    const product = products.find(p => p.id === productId);
    product.stock += 5;
    
    addNotification(`Restocked ${product.name} (+5 units)`, 'info');
    updateDashboard();
}

function updateDashboard() {
    renderProducts();
    updateStats();
    updateChart();
    generateAIInsights();
}

// --- Sales Tracking System ---
function updateStats() {
    let totalSold = 0;
    let maxSales = -1;
    let minSales = Infinity;
    let mostSelling = "-";
    let leastSelling = "-";

    products.forEach(p => {
        totalSold += p.sales;
        
        if (p.sales > maxSales && p.sales > 0) {
            maxSales = p.sales;
            mostSelling = p.name;
        }
        
        // For least selling, consider products with sales > 0 OR if all have 0, it remains "-"
        if (p.sales < minSales && p.sales > 0) {
            minSales = p.sales;
            leastSelling = p.name;
        }
    });

    // If no sales yet
    if (totalSold === 0) {
        leastSelling = "-";
        mostSelling = "-";
    }

    totalSoldEl.textContent = totalSold;
    mostSellingEl.textContent = mostSelling;
    leastSellingEl.textContent = leastSelling;
}

// --- AI Demand Insights ---
function generateAIInsights() {
    aiInsightsContainer.innerHTML = '';
    let insightsGenerated = 0;

    products.forEach(p => {
        // High Demand logic
        if (p.sales >= 5) {
            addAIInsight(`${p.name} demand is high today. Consider increasing stock.`, 'fa-arrow-trend-up');
            insightsGenerated++;
        }
        // Low Sales Logic (Only after some total sales have occurred globally, to avoid spamming at start)
        let totalSystemSales = products.reduce((sum, curr) => sum + curr.sales, 0);
        if (totalSystemSales > 10 && p.sales === 0) {
            addAIInsight(`${p.name} sales are low today. Consider a promotional discount.`, 'fa-arrow-trend-down');
            insightsGenerated++;
        }
        // Low Stock Logic
        if (p.stock < 5) {
            addAIInsight(`${p.name} stock is running low. Reorder soon to meet demand.`, 'fa-exclamation-triangle');
            insightsGenerated++;
        }
    });

    if (insightsGenerated === 0) {
        aiInsightsContainer.innerHTML = '<p class="text-muted"><i class="fas fa-check-circle" style="color:var(--success-color)"></i> Stock levels and sales are stable. No critical insights at the moment.</p>';
    }
}

function addAIInsight(message, iconClass) {
    const div = document.createElement('div');
    div.className = 'ai-item';
    div.innerHTML = `
        <i class="fas ${iconClass}"></i>
        <div>
            <p style="font-size: 0.875rem; color: var(--text-main); line-height: 1.4;">${message}</p>
        </div>
    `;
    aiInsightsContainer.appendChild(div);
}

// --- Unsold Product Detection ---
function checkUnsoldProducts() {
    let unsoldFound = false;
    products.forEach(p => {
        if (p.sales === 0) {
            addNotification(`${p.name} has not sold today.`, 'warning');
            unsoldFound = true;
        }
    });
    
    if (!unsoldFound) {
        addNotification(`Great job! All products have sales today.`, 'success');
    }
}

// --- Chart.js Integration ---
function initChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = "#6B7280";

    salesChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: products.map(p => p.name),
            datasets: [{
                label: 'Sales Count',
                data: products.map(p => p.sales),
                backgroundColor: 'rgba(79, 70, 229, 0.8)',
                borderColor: 'rgba(79, 70, 229, 1)',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.9)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 }
                }
            }
        }
    });
}

function updateChart() {
    if (salesChartInstance) {
        salesChartInstance.data.datasets[0].data = products.map(p => p.sales);
        salesChartInstance.update();
    }
}

// --- Notification System ---
function addNotification(message, type = 'info') {
    notificationCount++;
    notificationCountEl.textContent = notificationCount;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const div = document.createElement('div');
    div.className = `notification-item ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'warning') icon = 'fa-exclamation-circle';
    if (type === 'danger') icon = 'fa-exclamation-triangle';

    div.innerHTML = `
        <div class="notification-icon" style="color: var(--${type}-color); font-size: 1.25rem;">
            <i class="fas ${icon}"></i>
        </div>
        <div class="notification-content">
            <p>${message}</p>
            <span class="notification-time">${timeString}</span>
        </div>
    `;
    
    // Add to top of list
    notificationsList.insertBefore(div, notificationsList.firstChild);
    
    // Keep only last 10 notifications
    if (notificationsList.children.length > 20) {
        notificationsList.removeChild(notificationsList.lastChild);
    }
}