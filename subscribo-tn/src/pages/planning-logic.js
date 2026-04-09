// Planning Logic for Subscribo TN
let currentWeekStart = new Date();
// Adjust to current Monday
const day = currentWeekStart.getDay();
const diff = currentWeekStart.getDate() - day + (day === 0 ? -6 : 1);
currentWeekStart.setDate(diff);
currentWeekStart.setHours(0, 0, 0, 0);

document.addEventListener('DOMContentLoaded', () => {
  renderWeek();
  fetchSessions();

  const prevBtn = document.querySelector('button:contains("Semaine précédente")') || document.querySelectorAll('.btn-ghost')[0];
  const nextBtn = document.querySelector('button:contains("Semaine suivante")') || document.querySelectorAll('.btn-ghost')[1];

  if(prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentWeekStart.setDate(currentWeekStart.getDate() - 7);
      renderWeek();
      fetchSessions();
    });
  }

  if(nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
      renderWeek();
      fetchSessions();
    });
  }

  // Modal logic
  const addBtn = document.querySelector('.btn-primary');
  if(addBtn && addBtn.textContent.includes('Ajouter')) {
    addBtn.onclick = () => alert('Ouvrir le formulaire d\'ajout de séance');
  }
});

function renderWeek() {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  
  const rangeText = `${currentWeekStart.toLocaleDateString('fr-FR', {day:'numeric', month:'long'})} — ${weekEnd.toLocaleDateString('fr-FR', options)}`;
  const titleEl = document.querySelector('h3');
  if(titleEl) titleEl.textContent = rangeText;

  // Update column headers
  const headers = document.querySelectorAll('[style*="background:var(--clr-surface-2)"]');
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  
  for(let i=0; i<7; i++) {
    const d = new Date(currentWeekStart);
    d.setDate(d.getDate() + i);
    if(headers[i+1]) {
      headers[i+1].textContent = `${dayNames[i]} ${d.getDate().toString().padStart(2, '0')}`;
    }
  }
}

async function fetchSessions() {
  try {
    const res = await fetch('http://localhost:3000/api/sessions');
    const sessions = await res.json();
    renderSessions(sessions);
  } catch (err) {
    console.error('Failed to fetch sessions:', err);
  }
}

function renderSessions(sessions) {
  // Clear existing sessions (dummy implementation)
  const slots = document.querySelectorAll('[style*="background:var(--clr-surface)"]');
  // ... clear logic ...
  console.log('Rendering sessions:', sessions);
}
