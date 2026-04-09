let revenueChart = null;
let growthChart = null;
let distributionChart = null;
let currentPeriod = 'month';

document.addEventListener('DOMContentLoaded', () => {
    // Check auth
    const owner = JSON.parse(localStorage.getItem('owner'));
    if (!owner) {
        window.location.href = '../../login.html';
        return;
    }

    // Update Profile Info
    document.getElementById('user-name').textContent = owner.name;
    document.getElementById('user-gym').textContent = `Gérant — ${owner.gym_name}`;
    document.getElementById('user-avatar').textContent = owner.name.split(' ').map(n => n[0]).join('').toUpperCase();
    document.getElementById('top-avatar').textContent = owner.name.split(' ').map(n => n[0]).join('').toUpperCase();

    // Initial Load
    refreshDashboard();

    // Setup Period Filters
    const filterBtns = document.querySelectorAll('#period-filters .tab-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPeriod = btn.dataset.period;
            refreshDashboard();
        });
    });
});

async function refreshDashboard() {
    try {
        const response = await fetch(`http://localhost:3000/api/stats?period=${currentPeriod}`);
        const data = await response.json();
        
        updateMetrics(data.metrics);
        updateCharts(data.charts);
        updateRecentMembers(data.recentMembers);
    } catch (err) {
        console.error('Error fetching dashboard data:', err);
    }
}

function updateMetrics(metrics) {
    document.getElementById('total-members').textContent = metrics.totalMembers;
    document.getElementById('new-members-delta').textContent = `▲ +${metrics.newMembers} ce ${translatePeriod(currentPeriod)}`;
    
    document.getElementById('period-revenue').textContent = metrics.periodRevenue.toLocaleString() + ' TND';
    const revDelta = document.getElementById('revenue-delta');
    revDelta.textContent = `${metrics.revenueDelta >= 0 ? '▲' : '▼'} ${Math.abs(metrics.revenueDelta)}% vs préc.`;
    revDelta.className = `delta ${metrics.revenueDelta >= 0 ? 'delta-up' : 'delta-down'}`;

    document.getElementById('expiring-week').textContent = metrics.upcomingExpirations;
    document.getElementById('active-subs').textContent = metrics.activeSubs;
    document.getElementById('active-subs-total').textContent = `sur ${metrics.totalMembers} membres`;
    
    document.getElementById('total-revenue-value').textContent = metrics.totalRevenue.toLocaleString() + ' TND';
}

function updateCharts(chartData) {
    const ctxRevenue = document.getElementById('revenueLineChart').getContext('2d');
    const ctxGrowth = document.getElementById('growthBarChart').getContext('2d');
    const ctxDist = document.getElementById('distributionPieChart').getContext('2d');

    // Revenue Chart (Line)
    if (revenueChart) revenueChart.destroy();
    revenueChart = new Chart(ctxRevenue, {
        type: 'line',
        data: {
            labels: chartData.revenue.map(d => d.label),
            datasets: [{
                label: 'Revenus (TND)',
                data: chartData.revenue.map(d => d.value),
                borderColor: '#6d28d9',
                backgroundColor: 'rgba(109, 40, 217, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointBackgroundColor: '#6d28d9',
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, border: { display: false } },
                x: { grid: { display: false }, border: { display: false } }
            }
        }
    });

    // Growth Chart (Bar)
    if (growthChart) growthChart.destroy();
    growthChart = new Chart(ctxGrowth, {
        type: 'bar',
        data: {
            labels: chartData.growth.map(d => d.label),
            datasets: [{
                label: 'Nouveaux Inscrits',
                data: chartData.growth.map(d => d.value),
                backgroundColor: '#10b981',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, border: { display: false } },
                x: { grid: { display: false }, border: { display: false } }
            }
        }
    });

    // Distribution Chart (Pie)
    if (distributionChart) distributionChart.destroy();
    distributionChart = new Chart(ctxDist, {
        type: 'doughnut',
        data: {
            labels: chartData.distribution.map(d => d.label),
            datasets: [{
                data: chartData.distribution.map(d => d.value),
                backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
                borderWidth: 0,
                cutout: '70%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });

    // Update distribution info text
    const distStats = document.getElementById('distribution-stats');
    distStats.innerHTML = chartData.distribution.map((d, i) => `
        <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span style="font-size:13px;font-weight:500;">${d.label}</span>
                <span style="font-size:13px;font-weight:700;">${d.value}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${calculatePercent(d.value, chartData.distribution)}; background:${['#10b981', '#ef4444', '#f59e0b'][i]}"></div></div>
        </div>
    `).join('');
}

function updateRecentMembers(members) {
    const tbody = document.getElementById('recent-members-table');
    tbody.innerHTML = members.map(m => `
        <tr>
            <td>
                <div style="display:flex;align-items:center;gap:10px;">
                    <div class="avatar" style="background:var(--clr-surface-3); color:var(--clr-text); font-size:12px;">${m.first_name[0]}${m.last_name[0]}</div>
                    <div>
                        <div style="font-weight:600;font-size:14px;">${m.first_name} ${m.last_name}</div>
                        <div style="font-size:12px;color:var(--clr-muted);">${m.phone}</div>
                    </div>
                </div>
            </td>
            <td><span class="tag" style="background:${m.color}22; color:${m.color};">${m.plan_name || 'Aucun'}</span></td>
            <td style="color:var(--clr-muted);font-size:13px;">${m.end_date || '-'}</td>
            <td><span class="status-pill status-${m.sub_status || 'inactive'}">● ${m.sub_status === 'active' ? 'Actif' : m.sub_status === 'expired' ? 'Expiré' : 'Inactif'}</span></td>
        </tr>
    `).join('');
}

function translatePeriod(p) {
    if (p === 'today') return 'jour';
    if (p === 'week') return 'semaine';
    if (p === 'month') return 'mois';
    if (p === 'year') return 'an';
    return '';
}

function calculatePercent(val, all) {
    const total = all.reduce((acc, curr) => acc + curr.value, 0);
    return total > 0 ? (val / total * 100) + '%' : '0%';
}

function logout() {
    localStorage.removeItem('owner');
    window.location.href = '../../login.html';
}
