// Subscriptions Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchSubscriptions();
  setupModal();
  
  const subForm = document.querySelector('form');
  if(subForm) {
    subForm.onsubmit = handleCreateSub;
  }
});

let allSubs = [];
let allPlans = [];
let allMembers = [];

async function fetchSubscriptions() {
  try {
    const res = await fetch('http://localhost:3000/api/subscriptions');
    allSubs = await res.json();
    renderSubs(allSubs);
  } catch (err) {
    console.error('Failed to fetch subscriptions:', err);
  }
}

async function setupModal() {
  try {
    const [plansRes, membersRes] = await Promise.all([
      fetch('http://localhost:3000/api/plans'),
      fetch('http://localhost:3000/api/members')
    ]);
    
    allPlans = await plansRes.json();
    allMembers = await membersRes.json();

    const planSelect = document.getElementById('sub-plan-id');
    const memberSelect = document.getElementById('sub-member-id');

    if(planSelect) {
      planSelect.innerHTML = '<option value="">Choisir un pack...</option>' + 
        allPlans.map(p => `<option value="${p.id}">${p.name} (${p.price} TND)</option>`).join('');
    }

    if(memberSelect) {
      memberSelect.innerHTML = '<option value="">Choisir un membre...</option>' + 
        allMembers.map(m => `<option value="${m.id}">${m.first_name} ${m.last_name}</option>`).join('');
    }

    // Set today as default date
    const dateInput = document.getElementById('sub-start-date');
    if(dateInput) dateInput.value = new Date().toISOString().split('T')[0];

  } catch (err) {
    console.error('Failed to setup modal:', err);
  }
}

function renderSubs(data) {
  const tbody = document.getElementById('subs-tbody');
  if(!tbody) return;

  tbody.innerHTML = data.map(s => {
    const initials = (s.first_name[0] + (s.last_name ? s.last_name[0] : '')).toUpperCase();
    
    // Status Logic
    const endDate = new Date(s.end_date);
    const now = new Date();
    const diffDays = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
    
    let status = 'active';
    let sCls = 'status-active';
    let sLabel = '● Actif';

    if (diffDays < 0) {
      status = 'expired';
      sCls = 'status-expired';
      sLabel = '● Expiré';
    } else if (diffDays <= 7) {
      status = 'expiring';
      sCls = 'status-expiring';
      sLabel = '● Expire bientôt';
    }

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
        <td style="font-size:13px;font-weight:600;${status==='expired'?'color:var(--clr-red);':status==='expiring'?'color:var(--clr-gold);':''}">${new Date(s.end_date).toLocaleDateString('fr-FR')}</td>
        <td style="font-size:14px;font-weight:700;">${s.price || '-'} TND</td>
        <td><span class="status-pill ${sCls}">${sLabel}</span></td>
        <td style="padding-right:24px;">
          <div style="display:flex;gap:6px;">
            ${status !== 'active' ? `<button class="btn btn-accent btn-sm" style="padding:6px 10px;font-size:12px;" onclick="renewSub('${s.member_id}')">🔄 Renouveler</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterSubs(status) {
  if (status === 'all') {
    renderSubs(allSubs);
    return;
  }
  
  const filtered = allSubs.filter(s => {
     const endDate = new Date(s.end_date);
     const diffDays = Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24));
     if (status === 'expired') return diffDays < 0;
     if (status === 'expiring') return diffDays >= 0 && diffDays <= 7;
     if (status === 'active') return diffDays > 7;
     return true;
  });
  renderSubs(filtered);
}

async function handleCreateSub(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn-sub');
  const errorEl = document.getElementById('sub-error');
  
  const data = {
    member_id: document.getElementById('sub-member-id').value,
    plan_id: document.getElementById('sub-plan-id').value,
    start_date: document.getElementById('sub-start-date').value,
    method: 'Cash' // Default
  };

  btn.textContent = 'Création...';
  btn.disabled = true;

  try {
    const res = await fetch('http://localhost:3000/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if(res.ok) {
       btn.textContent = '✅ Succès!';
       setTimeout(() => {
         closeModal();
         location.reload();
       }, 1000);
    } else {
       const err = await res.json();
       errorEl.textContent = err.error || 'Erreur lors de la création';
       errorEl.style.display = 'block';
       btn.textContent = '✅ Créer';
       btn.disabled = false;
    }
  } catch (err) {
    console.error('Failed to create sub:', err);
    errorEl.textContent = 'Serveur inaccessible';
    errorEl.style.display = 'block';
    btn.textContent = '✅ Créer';
    btn.disabled = false;
  }
}

function renewSub(memberId) {
  openModal();
  document.getElementById('sub-member-id').value = memberId;
}

function openModal() { document.getElementById('modal-overlay').style.display = 'flex'; }
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
