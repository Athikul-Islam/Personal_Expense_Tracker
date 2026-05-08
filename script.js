const form = document.getElementById('transaction-form');
const nameInput = document.getElementById('name');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const transactionList = document.getElementById('transaction-list');
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');
const ctx = document.getElementById('expense-chart').getContext('2d');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let expenseChart;

function generateID() {
    return Math.floor(Math.random() * 100000000);
}

function addTransaction(e) {
    e.preventDefault();

    const name = nameInput.value.trim();
    const amount = +amountInput.value;
    const type = typeInput.value;
    const category = categoryInput.value;

    if (name === '' || isNaN(amount) || amount <= 0) {
        alert('Please enter a valid name and positive amount');
        return;
    }

    const transaction = {
        id: generateID(),
        name,
        amount,
        type,
        category
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();

    nameInput.value = '';
    amountInput.value = '';
}

function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init();
}

function addTransactionDOM(transaction) {
    const li = document.createElement('li');
    li.classList.add('transaction-item');
    li.classList.add(transaction.type);

    const sign = transaction.type === 'income' ? '+' : '-';
    
    li.innerHTML = `
        <div class="transaction-info">
            <span class="transaction-name">${transaction.name}</span>
            <span class="transaction-category">${transaction.category}</span>
        </div>
        <div class="transaction-amount-action">
            <span class="transaction-amount">${sign}$${transaction.amount.toFixed(2)}</span>
            <button class="delete-btn" data-id="${transaction.id}">X</button>
        </div>
    `;

    transactionList.appendChild(li);
}

transactionList.addEventListener('click', function(e) {
    if (e.target.classList.contains('delete-btn')) {
        const id = parseInt(e.target.getAttribute('data-id'));
        deleteTransaction(id);
    }
});

function updateSummary() {
    const amounts = transactions.map(t => t.type === 'income' ? t.amount : -t.amount);

    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    const expense = (amounts
        .filter(item => item < 0)
        .reduce((acc, item) => (acc += item), 0) * -1)
        .toFixed(2);

    // Format display for negative total balance
    const sign = total < 0 ? '-' : '';
    balanceEl.innerText = `${sign}$${Math.abs(total).toFixed(2)}`;
    incomeEl.innerText = `+$${income}`;
    expenseEl.innerText = `-$${expense}`;
}

function updateChart() {
    const expenses = transactions.filter(t => t.type === 'expense');
    
    const expensesByCategory = expenses.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
    }, {});

    const labels = Object.keys(expensesByCategory);
    const data = Object.values(expensesByCategory);

    const chartConfig = {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#ef4444', // Red
                    '#3b82f6', // Blue
                    '#10b981', // Green
                    '#f59e0b', // Yellow
                    '#8b5cf6'  // Purple
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    };

    if (expenseChart) {
        expenseChart.destroy();
    }
    
    // Only render chart if there are expenses to display
    if (data.length > 0) {
        expenseChart = new Chart(ctx, chartConfig);
        ctx.canvas.style.display = 'block';
    } else {
        // Clear canvas if no expenses
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.canvas.style.display = 'none';
        
        // Add "no data" text
        ctx.canvas.parentElement.style.display = 'flex';
        ctx.canvas.parentElement.style.alignItems = 'center';
        ctx.canvas.parentElement.style.justifyContent = 'center';
        ctx.canvas.parentElement.style.color = '#64748b';
        ctx.canvas.parentElement.setAttribute('data-empty', 'No expenses to display yet');
    }
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function init() {
    transactionList.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateSummary();
    updateChart();
    
    // Handle empty state text
    const canvasContainer = document.querySelector('.canvas-container');
    if (transactions.filter(t => t.type === 'expense').length === 0) {
        if (!document.getElementById('no-data-msg')) {
            const msg = document.createElement('div');
            msg.id = 'no-data-msg';
            msg.innerText = 'No expenses to display yet';
            msg.style.color = 'var(--text-muted)';
            msg.style.position = 'absolute';
            canvasContainer.appendChild(msg);
        }
    } else {
        const msg = document.getElementById('no-data-msg');
        if (msg) msg.remove();
    }
}

form.addEventListener('submit', addTransaction);

init();
