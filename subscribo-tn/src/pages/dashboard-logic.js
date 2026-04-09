// Dashboard Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchDashboardData();
});

async function fetchDashboardData() {
  try {
    const res = await fetch('http://localhost:3000/api/stats');
    const data = await res.json();
    updateDashboardUI(data);
  } catch (err) {
    console.error('Failed to fetch dashboard data:', err);
  }
}

function updateDashboardUI(data) {
  // Update stat cards
  const stats = document.querySelectorAll('.stat-card .value');
  if(stats.length >= 3) {
    stats[0].textContent = data.activeMembers || data.totalMembers;
    stats[1].textContent = data.monthlyRevenue.toLocaleString('fr-FR');
    stats[2].textContent = data.expiringCount;
    
    // Update delta for revenue
    const revDelta = document.querySelectorAll('.stat-card .delta')[1];
    if(revDelta) {
      const icon = data.revenueDelta >= 0 ? '▲' : '▼';
      revDelta.textContent = `${icon} ${Math.abs(data.revenueDelta)}% vs mois dernier`;
      revDelta.className = `delta ${data.revenueDelta >= 0 ? 'delta-up' : 'delta-down'}`;
    }
  }

  // Update Recent Members Table
  const tbody = document.querySelector('.data-table tbody');
  if(tbody && data.recentMembers) {
    if(data.recentMembers.length === 0) {
       tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--clr-muted);">Aucun membre récent.</td></tr>';
    } else {
      tbody.innerHTML = data.recentMembers.map(m => {
        const initials = (m.first_name[0] + m.last_name[0]).toUpperCase();
        const subStatus = m.sub_status || 'Aucun';
        const formattedDate = m.end_date ? new Date(m.end_date).toLocaleDateString('fr-FR', {day:'numeric', month:'short'}) : '-';
        
        return `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="avatar" style="background:var(--clr-primary);">${initials}</div>
                <div>
                  <div style="font-weight:600;font-size:14px;">${m.first_name} ${m.last_name}</div>
                  <div style="font-size:12px;color:var(--clr-muted);">${m.phone || ''}</div>
                </div>
              </div>
            </td>
            <td><span class="tag tag-purple">${m.plan_name || '-'}</span></td>
            <td style="color:var(--clr-muted);font-size:13px;">${formattedDate}</td>
            <td><span class="status-pill status-active">● ${subStatus}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  // Update Charts (if any logic for height mapping exists)
  if(data.chartData && data.chartData.length > 0) {
     const chart = document.getElementById('revenue-chart');
     if(chart) {
       // Simple map to bars if count matches
       const bars = chart.querySelectorAll('.chart-bar-fill');
       const labels = chart.querySelectorAll('.chart-bar-label');
       const values = chart.querySelectorAll('[style*="font-size:10px"]');
       
       data.chartData.forEach((d, i) => {
         if(bars[i]) {
            const height = Math.max(20, (d.total / Math.max(...data.chartData.map(c => c.total))) * 100);
            bars[i].style.height = `${height}%`;
         }
         if(values[i]) values[i].textContent = d.total.toLocaleString();
         if(labels[i]) labels[i].textContent = getMonthName(d.month);
       });
     }
  }
}

function getMonthName(num) {
  const months = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'];
  return months[parseInt(num)-1] || num;
}
