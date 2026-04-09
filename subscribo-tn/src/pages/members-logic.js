// Members Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchMembers();
  
  const addForm = document.querySelector('form');
  if(addForm) {
    addForm.onsubmit = handleCreateMember;
  }

  // Export CSV
  const exportBtn = document.querySelector('button:contains("Exporter CSV")') || document.querySelectorAll('.btn-ghost')[1];
  if(exportBtn) {
    exportBtn.onclick = exportToCSV;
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

  const statusMap = { active:['status-active','● Actif'], expiring:['status-expiring','● Expire'], expired:['status-expired','● Expiré'] };

  tbody.innerHTML = data.map(m => {
    const initials = (m.first_name[0] + (m.last_name ? m.last_name[0] : '')).toUpperCase();
    const [sCls, sLabel] = statusMap[m.status] || ['status-active', '● Actif'];
    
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
        <td><span class="tag tag-purple">-</span></td>
        <td style="color:var(--clr-muted);font-size:13px;">${new Date(m.join_date).toLocaleDateString('fr-FR')}</td>
        <td style="font-size:13px;color:var(--clr-muted);">-</td>
        <td style="color:var(--clr-muted);font-size:13px;">-</td>
        <td><span class="status-pill ${sCls}">${sLabel}</span></td>
        <td style="padding-right:24px;">
           <button class="btn btn-ghost btn-sm">👁️</button>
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
    email: '', // Not in form but in API
  };

  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Enregistrement...';

  try {
    const res = await fetch('http://localhost:3000/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if(res.ok) {
       btn.textContent = '✅ Membre créé!';
       setTimeout(() => {
         location.reload();
       }, 1000);
    }
  } catch (err) {
    console.error('Failed to create member:', err);
    btn.textContent = '❌ Erreur';
  }
}

function exportToCSV() {
  if(allMembers.length === 0) return alert('Aucun membre à exporter');
  
  const headers = ['Nom', 'Prénom', 'Téléphone', 'Date Inscription', 'Statut'];
  const rows = allMembers.map(m => [
    m.last_name, 
    m.first_name, 
    m.phone, 
    m.join_date, 
    m.status
  ]);

  let csvContent = "data:text/csv;charset=utf-8," 
    + headers.join(",") + "\n"
    + rows.map(e => e.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "subscribo_members.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
