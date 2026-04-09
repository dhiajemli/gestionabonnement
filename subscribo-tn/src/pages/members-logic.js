// Members Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchMembers();
  
  const addForm = document.getElementById('add-member-form');
  if(addForm) {
    addForm.onsubmit = handleCreateMember;
  }
});

let allMembers = [];

async function fetchMembers() {
  try {
    const res = await fetch('http://localhost:3000/api/members');
    allMembers = await res.json();
    renderMembers(allMembers);
  } catch (err) {
    console.error('Failed to fetch members:', err);
  }
}

function renderMembers(data) {
  const tbody = document.getElementById('members-tbody');
  if(!tbody) return;

  tbody.innerHTML = data.map(m => {
    const initials = (m.first_name[0] + (m.last_name ? m.last_name[0] : '')).toUpperCase();
    
    // Sub Status Logic
    let sCls = 'status-active';
    let sLabel = '● Aucun';
    
    if (m.sub_status) {
      if (m.sub_status === 'active') { sCls = 'status-active'; sLabel = '● Actif'; }
      if (m.sub_status === 'expiring') { sCls = 'status-expiring'; sLabel = '● Expire'; }
      if (m.sub_status === 'expired') { sCls = 'status-expired'; sLabel = '● Expiré'; }
    } else {
       sCls = 'status-expired';
       sLabel = '● Aucun';
    }
    
    return `
      <tr>
        <td style="padding-left:24px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="avatar" style="background:var(--clr-primary);">${initials}</div>
            <div>
              <div style="font-weight:600;font-size:14px;">${m.first_name} ${m.last_name || ''}</div>
              <div style="font-size:12px;color:var(--clr-muted);">${m.phone || '-'}</div>
            </div>
          </div>
        </td>
        <td><span class="tag tag-purple">${m.plan_name || '-'}</span></td>
        <td style="color:var(--clr-muted);font-size:13px;">${new Date(m.join_date).toLocaleDateString('fr-FR')}</td>
        <td style="font-size:13px;color:var(--clr-muted);">${m.end_date ? new Date(m.end_date).toLocaleDateString('fr-FR') : '-'}</td>
        <td style="color:var(--clr-muted);font-size:13px;">-</td>
        <td><span class="status-pill ${sCls}">${sLabel}</span></td>
        <td style="padding-right:24px;">
           <button class="btn btn-ghost btn-sm" onclick="viewMemberDetail('${m.id}')">👁️</button>
        </td>
      </tr>
    `;
  }).join('');
  
  const countEl = document.getElementById('table-count');
  if(countEl) countEl.textContent = `Affichage de ${data.length} membres`;
}

async function handleCreateMember(e) {
  e.preventDefault();
  const formData = {
    first_name: document.getElementById('f-prenom').value,
    last_name: document.getElementById('f-nom').value,
    phone: document.getElementById('f-tel').value,
    email: document.getElementById('f-email') ? document.getElementById('f-email').value : '',
  };

  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Enregistrement...';
  btn.disabled = true;

  try {
    const res = await fetch('http://localhost:3000/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if(res.ok) {
       btn.textContent = '✅ Succès!';
       setTimeout(() => {
         closeModal();
         location.reload();
       }, 1000);
    }
  } catch (err) {
    console.error('Failed to create member:', err);
    btn.textContent = '❌ Erreur';
    btn.disabled = false;
  }
}

function viewMemberDetail(id) {
  alert('Détails du membre ' + id + ' (bientôt disponible)');
}

function openModal() { document.getElementById('modal-overlay').style.display = 'flex'; }
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
