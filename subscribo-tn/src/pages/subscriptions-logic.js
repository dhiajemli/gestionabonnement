// Subscriptions Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchSubscriptions();
  
  const subForm = document.querySelector('form');
  if(subForm) {
    subForm.onsubmit = handleCreateSub;
  }
});

let allSubs = [];

async function fetchSubscriptions() {
  try {
    const res = await fetch('http://localhost:3000/api/subscriptions');
    allSubs = await res.json();
    renderSubs(allSubs);
  } catch (err) {
    console.error('Failed to fetch subscriptions:', err);
  }
}

function renderSubs(data) {
  const tbody = document.getElementById('subs-tbody');
  if(!tbody) return;

  const statusMap = { active:['status-active','● Actif'], expiring:['status-expiring','● Expire'], expired:['status-expired','● Expiré'] };

  tbody.innerHTML = data.map(s => {
    const initials = (s.first_name[0] + (s.last_name ? s.last_name[0] : '')).toUpperCase();
    const [sCls, sLabel] = statusMap[s.status] || ['status-active', '● Actif'];
    
    return `
      <tr>
        <td style="padding-left:24px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="avatar" style="background:var(--clr-primary);">${initials}</div>
            <span style="font-weight:600;font-size:14px;">${s.first_name} ${s.last_name || ''}</span>
          </div>
        </td>
        <td><span class="tag tag-purple">${s.plan_name}</span></td>
        <td style="font-size:13px;color:var(--clr-muted);">${new Date(s.start_date).toLocaleDateString('fr-FR')}</td>
        <td style="font-size:13px;font-weight:600;${s.status==='expired'?'color:var(--clr-red);':''}">${new Date(s.end_date).toLocaleDateString('fr-FR')}</td>
        <td style="font-size:14px;font-weight:700;">${s.price || '-'}</td>
        <td><span class="status-pill ${sCls}">${sLabel}</span></td>
        <td style="padding-right:24px;">
          <div style="display:flex;gap:6px;">
            ${s.status !== 'active' ? `<button class="btn btn-accent btn-sm" style="padding:6px 10px;font-size:12px;" onclick="renewSub('${s.id}')">🔄 Renouveler</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

async function handleCreateSub(e) {
  e.preventDefault();
  // Simplified for demo
  alert('Fonctionnalité: Création d\'abonnement via API');
}

async function renewSub(id) {
  alert('Fonctionnalité: Renouvellement d\'abonnement ID ' + id);
}

function openModal() { document.getElementById('modal-overlay').style.display = 'flex'; }
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
