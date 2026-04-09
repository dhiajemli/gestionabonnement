// Settings Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  loadProfile();
  
  // Tab Switching logic
  const sideTabs = document.querySelectorAll('.grid-2 .card .nav-item');
  sideTabs.forEach((tab, index) => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      sideTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderSettingsSection(tab.textContent.trim());
    });
  });

  document.getElementById('settings-form').addEventListener('submit', handleSaveSettings);
});

function loadProfile() {
  const owner = JSON.parse(localStorage.getItem('owner'));
  if (owner) {
    document.getElementById('settings-gym-name').value = owner.gym_name;
    document.getElementById('settings-owner-name').value = owner.name;
    document.getElementById('settings-gym-location').value = owner.gym_location || '';
    const avatar = document.getElementById('settings-avatar');
    if(avatar) avatar.textContent = owner.name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
}

async function handleSaveSettings(e) {
  e.preventDefault();
  const owner = JSON.parse(localStorage.getItem('owner'));
  const updatedData = {
    id: owner.id,
    name: document.getElementById('settings-owner-name').value,
    gym_name: document.getElementById('settings-gym-name').value,
    gym_location: document.getElementById('settings-gym-location').value
  };

  const btn = document.getElementById('save-btn');
  btn.textContent = 'Enregistrement...';

  try {
    const res = await fetch('http://localhost:3000/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
    
    if(res.ok) {
      localStorage.setItem('owner', JSON.stringify({...owner, ...updatedData}));
      btn.textContent = '✅ Enregistré!';
      setTimeout(() => {
        btn.textContent = 'Sauvegarder les modifications';
        location.reload();
      }, 1000);
    }
  } catch (err) {
    console.error('Save failed:', err);
    btn.textContent = '❌ Erreur';
  }
}

function renderSettingsSection(sectionName) {
  const mainCard = document.querySelector('.grid-2 .card:last-child');
  if(!mainCard) return;

  if (sectionName.includes('Formules')) {
    renderPlansSection(mainCard);
  } else if (sectionName.includes('Équipe')) {
    renderCoachesSection(mainCard);
  } else {
    // Re-render Establishment (default)
    location.reload(); 
  }
}

async function renderPlansSection(container) {
  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <h3 style="font-size:18px;font-weight:700;">Formules & Tarifs</h3>
      <button class="btn btn-primary btn-sm" onclick="alert('Ajouter formule')">➕ Ajouter</button>
    </div>
    <div id="plans-list" style="display:flex;flex-direction:column;gap:12px;">Chargement...</div>
  `;
  
  const res = await fetch('http://localhost:3000/api/plans');
  const plans = await res.json();
  
  document.getElementById('plans-list').innerHTML = plans.map(p => `
    <div style="padding:16px;border:1px solid var(--clr-border);border-radius:var(--radius-md);display:flex;justify-content:space-between;align-items:center;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:12px;height:12px;border-radius:50%;background:${p.color || 'var(--clr-primary)'};"></div>
        <div>
          <div style="font-weight:700;">${p.name}</div>
          <div style="font-size:12px;color:var(--clr-muted);">${p.type === 'duration' ? `${p.duration_days} jours` : `${p.session_count} séances`}</div>
        </div>
      </div>
      <div style="font-weight:800;">${p.price} TND</div>
    </div>
  `).join('');
}

async function renderCoachesSection(container) {
  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <h3 style="font-size:18px;font-weight:700;">Équipe & Coachs</h3>
      <button class="btn btn-primary btn-sm" onclick="alert('Ajouter coach')">➕ Ajouter</button>
    </div>
    <div id="coaches-list" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">Chargement...</div>
  `;

  const res = await fetch('http://localhost:3000/api/coaches');
  const coaches = await res.json();

  document.getElementById('coaches-list').innerHTML = coaches.map(c => `
    <div style="padding:16px;border:1px solid var(--clr-border);border-radius:var(--radius-md);display:flex;align-items:center;gap:12px;">
      <div class="avatar" style="width:40px;height:40px;background:var(--clr-surface-2);font-size:14px;">${c.name[0]}</div>
      <div>
        <div style="font-weight:700;">${c.name}</div>
        <div style="font-size:12px;color:var(--clr-muted);">${c.specialty || 'Coach'}</div>
      </div>
    </div>
  `).join('');
}
