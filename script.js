// Initialize Lucide Icons
lucide.createIcons();

// Auth Logic
const loginForm = document.getElementById('loginForm');
const authScreen = document.getElementById('authScreen');
const mainDashboard = document.getElementById('mainDashboard');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');

// Usuários permitidos
const allowedUsers = [
    { cpf: '04913616960', password: 'Juce2983', name: 'Juceli' },
    { cpf: '11492829919', password: 'Juce2983', name: 'Felipe Morais' }
];

if (loginForm) {
    loginForm.onsubmit = (e) => {
        e.preventDefault();
        
        // Esconder erro anterior
        if (loginError) loginError.classList.add('hidden');
        
        const cpfInput = document.getElementById('cpf');
        const passwordInput = document.getElementById('password');
        const cpf = cpfInput.value.replace(/\D/g, ''); // Remove máscara se houver
        const password = passwordInput.value;

        const user = allowedUsers.find(u => u.cpf === cpf && u.password === password);

        if (user) {
            // Feedback visual de carregamento
            const btn = loginForm.querySelector('button');
            const originalBtnContent = btn.innerHTML;
            btn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Entrando...';
            lucide.createIcons();
            btn.disabled = true;

            setTimeout(() => {
                authScreen.classList.add('hidden');
                mainDashboard.classList.remove('hidden');
                
                // Restaurar botão de login para próxima vez
                btn.innerHTML = originalBtnContent;
                btn.disabled = false;
                lucide.createIcons();

                // Limpar campos
                cpfInput.value = '';
                passwordInput.value = '';

                // Atualizar nome no dashboard
                const welcomeMsg = document.querySelector('h2');
                if (welcomeMsg) welcomeMsg.innerText = `Olá, ${user.name}! 👋`;
                
                // Inicializar dashboard após login
                initCharts();
                updateUI();
                
                // Resetar para a página de dashboard ao entrar
                resetNavigation();
            }, 1000);
        } else {
            // Mostrar mensagem de erro estilizada em vez de alert
            if (loginError) {
                loginError.classList.remove('hidden');
                // Limpar senha para segurança
                passwordInput.value = '';
            } else {
                alert('CPF ou senha incorretos. Tente novamente.');
            }
        }
    };
}

if (logoutBtn) {
    logoutBtn.onclick = () => {
        // Feedback visual simples ou confirmação se desejar
        if (confirm('Deseja realmente sair da conta?')) {
            mainDashboard.classList.add('hidden');
            authScreen.classList.remove('hidden');
            
            // Opcional: Limpar dados voláteis ou resetar estado
            console.log('Sessão encerrada.');
        }
    };
}

function resetNavigation() {
    // Resetar navegação para o dashboard
    navLinks.forEach(l => {
        l.classList.remove('active');
        l.classList.add('text-slate-500');
        l.classList.remove('bg-indigo-50');
        if (l.getAttribute('data-page') === 'dashboard') {
            l.classList.add('active');
            l.classList.remove('text-slate-500');
        }
    });
    pages.forEach(p => p.classList.add('hidden'));
    const dashboardPage = document.getElementById('page-dashboard');
    if (dashboardPage) dashboardPage.classList.remove('hidden');
}

// Data Management
let transactions = JSON.parse(localStorage.getItem('fintrack_transactions')) || [];
let initialBalance = parseFloat(localStorage.getItem('fintrack_initialBalance')) || 0;
let goals = JSON.parse(localStorage.getItem('fintrack_goals')) || [
    { id: 1, name: 'Reserva de Emergência', percentage: 65 },
    { id: 2, name: 'Viagem de Férias', percentage: 30 }
];

function saveToLocalStorage() {
    localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
    localStorage.setItem('fintrack_initialBalance', initialBalance.toString());
    localStorage.setItem('fintrack_goals', JSON.stringify(goals));
}

// Charts
let cashFlowChart, categoryChart;

function initCharts() {
    // Garantir que os elementos existam antes de criar os gráficos
    const canvasFlow = document.getElementById('cashFlowChart');
    const canvasCat = document.getElementById('categoryChart');
    
    if (!canvasFlow || !canvasCat) return;

    const ctxFlow = canvasFlow.getContext('2d');
    if (cashFlowChart) cashFlowChart.destroy(); // Limpar se já existir

    cashFlowChart = new Chart(ctxFlow, {
        type: 'line',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
            datasets: [{
                label: 'Receitas',
                data: [0, 0, 0, 0, 0, 0],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: '#10b981'
            }, {
                label: 'Despesas',
                data: [0, 0, 0, 0, 0, 0],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: '#ef4444'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { position: 'top', align: 'end', labels: { boxWidth: 10, usePointStyle: true } },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.dataset.label}: R$ ${context.parsed.y.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
                        }
                    }
                }
            },
            scales: { 
                y: { 
                    beginAtZero: true,
                    grid: { color: '#f1f5f9' },
                    ticks: {
                        callback: function(value) {
                            return 'R$ ' + value.toLocaleString('pt-BR');
                        }
                    }
                },
                x: { grid: { display: false } }
            }
        }
    });

    const ctxCat = canvasCat.getContext('2d');
    if (categoryChart) categoryChart.destroy(); // Limpar se já existir

    categoryChart = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#94a3b8', '#8b5cf6', '#ec4899'],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { position: 'bottom', labels: { boxWidth: 10, padding: 20 } },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1) + '%';
                            return ` ${context.label}: R$ ${value.toLocaleString('pt-BR')} (${percentage})`;
                        }
                    }
                }
            },
            cutout: '75%'
        }
    });
}

function updateUI() {
    const list = document.getElementById('transactionList');
    if (!list) return;

    list.innerHTML = '';

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals = {};
    
    // Monthly aggregation for the chart
    const monthlyStats = {};
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(t => {
        const tDate = new Date(t.date + 'T00:00:00'); // Ensure local date parsing
        const monthYearKey = `${tDate.getFullYear()}-${String(tDate.getMonth()).padStart(2, '0')}`;
        
        if (!monthlyStats[monthYearKey]) {
            monthlyStats[monthYearKey] = { income: 0, expenses: 0, label: `${monthNames[tDate.getMonth()]}/${String(tDate.getFullYear()).slice(-2)}` };
        }

        if (t.type === 'income') {
            totalIncome += t.amount;
            monthlyStats[monthYearKey].income += t.amount;
        } else {
            totalExpenses += t.amount;
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
            monthlyStats[monthYearKey].expenses += t.amount;
        }

        const row = document.createElement('tr');
        row.className = 'hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0';
        row.innerHTML = `
            <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}">
                        <i data-lucide="${t.type === 'income' ? 'arrow-up-right' : 'arrow-down-left'}" class="w-4 h-4"></i>
                    </div>
                    <span class="font-medium text-slate-700">${t.description}</span>
                </div>
            </td>
            <td class="px-6 py-4">
                <span class="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full font-semibold">${t.category}</span>
            </td>
            <td class="px-6 py-4 text-sm text-slate-500">
                ${tDate.toLocaleDateString('pt-BR')}
            </td>
            <td class="px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}">
                ${t.type === 'income' ? '+' : '-'} R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </td>
        `;
        list.appendChild(row);
    });

    const savings = totalIncome - totalExpenses;
    const finalBalance = initialBalance + savings;
    const savingsRate = totalIncome > 0 ? (savings / totalIncome * 100).toFixed(1) : 0;

    const elBalance = document.getElementById('totalBalance');
    const elIncome = document.getElementById('totalIncome');
    const elExpenses = document.getElementById('totalExpenses');
    const elSavings = document.getElementById('totalSavings');
    const elRate = document.getElementById('savingsRate');

    if (elBalance) elBalance.innerText = `R$ ${finalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    if (elIncome) elIncome.innerText = `R$ ${totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    if (elExpenses) elExpenses.innerText = `R$ ${totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    if (elSavings) elSavings.innerText = `R$ ${savings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    if (elRate) elRate.innerText = `${savingsRate}% do total`;

    // Update Cash Flow Chart with real data
    if (cashFlowChart) {
        const sortedKeys = Object.keys(monthlyStats).sort();
        // Show last 6 months or all if less
        const keysToShow = sortedKeys.slice(-6);
        
        cashFlowChart.data.labels = keysToShow.map(key => monthlyStats[key].label);
        cashFlowChart.data.datasets[0].data = keysToShow.map(key => monthlyStats[key].income);
        cashFlowChart.data.datasets[1].data = keysToShow.map(key => monthlyStats[key].expenses);
        cashFlowChart.update();
    }

    // Update Category Chart
    if (categoryChart) {
        categoryChart.data.labels = Object.keys(categoryTotals);
        categoryChart.data.datasets[0].data = Object.values(categoryTotals);
        categoryChart.update();
    }

    // Update Goals UI
    updateGoalsUI();

    // Refresh icons in table
    lucide.createIcons();
}

function updateGoalsUI() {
    const goalsContainer = document.getElementById('goalsList');
    if (!goalsContainer) return;

    goalsContainer.innerHTML = '';
    goals.forEach(goal => {
        const goalEl = document.createElement('div');
        goalEl.className = 'group cursor-pointer hover:bg-slate-50 p-2 rounded-xl transition-all';
        goalEl.onclick = () => openGoalModal(goal);
        
        goalEl.innerHTML = `
            <div class="flex justify-between text-sm font-bold mb-2">
                <span class="text-slate-700">${goal.name}</span>
                <span class="text-indigo-600">${goal.percentage}%</span>
            </div>
            <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-indigo-600 transition-all duration-500" style="width: ${goal.percentage}%"></div>
            </div>
        `;
        goalsContainer.appendChild(goalEl);
    });
}

// Modal Logic
const modal = document.getElementById('transactionModal');
const addBtn = document.getElementById('addTransactionBtn');
const addBtnList = document.getElementById('addTransactionBtnList');
const closeBtn = document.getElementById('closeModal');
const form = document.getElementById('transactionForm');

const openModal = () => modal.classList.remove('hidden');

if (addBtn) {
    addBtn.onclick = () => {
        const dateInput = document.getElementById('transactionDate');
        if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
        openModal();
    };
}
if (addBtnList) {
    addBtnList.onclick = () => {
        const dateInput = document.getElementById('transactionDate');
        if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
        openModal();
    };
}
if (closeBtn) closeBtn.onclick = () => modal.classList.add('hidden');
window.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };

if (form) {
    form.onsubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const newTransaction = {
            id: Date.now(),
            description: formData.get('description'),
            amount: parseFloat(formData.get('amount')),
            type: formData.get('type'),
            category: formData.get('category'),
            date: formData.get('date') || new Date().toISOString().split('T')[0]
        };

        transactions.push(newTransaction);
        saveToLocalStorage(); // Salvar dados
        updateUI();
        form.reset();
        modal.classList.add('hidden');
    };
}

// Navigation Logic
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page-content');

navLinks.forEach(link => {
    link.onclick = (e) => {
        e.preventDefault();
        const targetPage = link.getAttribute('data-page');
        
        // Update Nav
        navLinks.forEach(l => {
            l.classList.remove('active');
            l.classList.add('text-slate-500');
            l.classList.remove('bg-indigo-50');
        });
        link.classList.add('active');
        link.classList.remove('text-slate-500');

        // Show Page
        pages.forEach(p => p.classList.add('hidden'));
        const page = document.getElementById(`page-${targetPage}`);
        if (page) page.classList.remove('hidden');
        
        // Special logic for pages
        if (targetPage === 'transactions') {
            updateFullTransactionList();
        } else if (targetPage === 'reports') {
            updateGoalsUI();
        }
    };
});

function updateFullTransactionList() {
    const list = document.getElementById('fullTransactionList');
    if (!list) return;

    list.innerHTML = '';
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(t => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0';
        row.innerHTML = `
            <td class="px-8 py-5">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}">
                        <i data-lucide="${t.type === 'income' ? 'arrow-up-right' : 'arrow-down-left'}" class="w-4 h-4"></i>
                    </div>
                    <span class="font-medium text-slate-700">${t.description}</span>
                </div>
            </td>
            <td class="px-8 py-5">
                <span class="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full font-semibold">${t.category}</span>
            </td>
            <td class="px-8 py-5 text-sm text-slate-500">
                ${new Date(t.date).toLocaleDateString('pt-BR')}
            </td>
            <td class="px-8 py-5 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}">
                ${t.type === 'income' ? '+' : '-'} R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </td>
        `;
        list.appendChild(row);
    });
    lucide.createIcons();
}

// Modal Goal Logic
const goalModal = document.getElementById('goalModal');
const addGoalBtn = document.getElementById('addGoalBtn');
const closeGoalModalBtn = document.getElementById('closeGoalModal');
const goalForm = document.getElementById('goalForm');
const deleteGoalBtn = document.getElementById('deleteGoalBtn');

function openGoalModal(goal = null) {
    if (goal) {
        document.getElementById('goalModalTitle').innerText = 'Editar Meta';
        document.getElementById('goalId').value = goal.id;
        document.getElementById('goalName').value = goal.name;
        document.getElementById('goalPercentage').value = goal.percentage;
        deleteGoalBtn.classList.remove('hidden');
    } else {
        document.getElementById('goalModalTitle').innerText = 'Nova Meta';
        document.getElementById('goalId').value = '';
        document.getElementById('goalForm').reset();
        deleteGoalBtn.classList.add('hidden');
    }
    goalModal.classList.remove('hidden');
}

if (addGoalBtn) addGoalBtn.onclick = () => openGoalModal();
if (closeGoalModalBtn) closeGoalModalBtn.onclick = () => goalModal.classList.add('hidden');

if (goalForm) {
    goalForm.onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('goalId').value;
        const name = document.getElementById('goalName').value;
        const percentageInput = document.getElementById('goalPercentage').value;
        const percentage = parseInt(percentageInput);

        if (isNaN(percentage) || percentage < 0 || percentage > 100) {
            alert('Por favor, insira uma porcentagem válida entre 0 e 100.');
            return;
        }

        if (id && id !== "") {
            const index = goals.findIndex(g => g.id == id);
            if (index !== -1) {
                goals[index] = { ...goals[index], name, percentage };
            }
        } else {
            goals.push({ id: Date.now(), name, percentage });
        }

        saveToLocalStorage(); // Salvar dados
        updateGoalsUI();
        goalModal.classList.add('hidden');
        goalForm.reset();
    };
}

if (deleteGoalBtn) {
    deleteGoalBtn.onclick = () => {
        const id = document.getElementById('goalId').value;
        goals = goals.filter(g => g.id != id);
        saveToLocalStorage(); // Salvar dados
        updateGoalsUI();
        goalModal.classList.add('hidden');
    };
}

// Modal Balance Logic
const balanceModal = document.getElementById('balanceModal');
const editBalanceBtn = document.getElementById('editInitialBalance');
const closeBalanceBtn = document.getElementById('closeBalanceModal');
const saveBalanceBtn = document.getElementById('saveInitialBalance');
const initialBalanceInput = document.getElementById('initialBalanceInput');

if (editBalanceBtn) {
    editBalanceBtn.onclick = () => {
        initialBalanceInput.value = initialBalance;
        balanceModal.classList.remove('hidden');
    };
}

if (closeBalanceBtn) closeBalanceBtn.onclick = () => balanceModal.classList.add('hidden');

if (saveBalanceBtn) {
    saveBalanceBtn.onclick = () => {
        const val = initialBalanceInput.value === '' ? 0 : parseFloat(initialBalanceInput.value);
        if (!isNaN(val)) {
            initialBalance = val;
            saveToLocalStorage(); // Salvar dados
            updateUI();
            balanceModal.classList.add('hidden');
            console.log('Saldo inicial atualizado para:', initialBalance);
        } else {
            alert('Por favor, insira um valor numérico válido.');
        }
    };
}

// Não inicializar gráficos e UI imediatamente para evitar erros antes do login
// A inicialização agora ocorre dentro da função loginForm.onsubmit
