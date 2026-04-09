// Planning Logic for Subscribo TN
let currentWeekStart = new Date();
const day = currentWeekStart.getDay();
const diff = currentWeekStart.getDate() - day + (day === 0 ? -6 : 1);
currentWeekStart.setDate(diff);
currentWeekStart.setHours(0, 0, 0, 0);

document.addEventListener('DOMContentLoaded', () => {
  renderWeek();
  fetchCoaches();
  fetchSessions();

  document.getElementById('prev-week').onclick = () => {
    currentWeekStart.setDate(currentWeekStart.getDate() - 7);
    renderWeek();
    fetchSessions();
  };

  document.getElementById('next-week').onclick = () => {
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    renderWeek();
    fetchSessions();
  };

  const form = document.getElementById('session-form');
  if(form) form.onsubmit = handleAddSession;
});

async function fetchCoaches() {
  try {
    const res = await fetch('http://localhost:3000/api/coaches');
    const coaches = await res.json();
    const select = document.getElementById('s-coach');
    if(select) {
      select.innerHTML = '<option value="">Choisir un coach...</option>' + 
        coaches.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  } catch (err) { console.error(err); }
}

function renderWeek() {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  
  const rangeText = `${currentWeekStart.toLocaleDateString('fr-FR', {day:'numeric', month:'long'})} — ${weekEnd.toLocaleDateString('fr-FR', options)}`;
  const titleEl = document.getElementById('week-range');
  if(titleEl) titleEl.textContent = rangeText;

  const grid = document.getElementById('calendar-grid');
  if(!grid) return;

  const dayNames = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  let html = `<div style="background:var(--clr-surface-2);padding:12px;text-align:center;font-size:12px;font-weight:700;color:var(--clr-muted);">Heure</div>`;
  
  for(let i=0; i<7; i++) {
    const d = new Date(currentWeekStart);
    d.setDate(d.getDate() + i);
    html += `<div style="background:var(--clr-surface-2);padding:12px;text-align:center;font-size:12px;font-weight:700;">${dayNames[i]} ${d.getDate()}</div>`;
  }

  // Time slots from 06:00 to 22:00
  for(let hour=6; hour<=22; hour++) {
    const timeStr = `${hour.toString().padStart(2, '0')}:00`;
    html += `<div style="background:var(--clr-surface);padding:12px;text-align:center;font-size:11px;color:var(--clr-muted);border-top:1px solid var(--clr-border);">${timeStr}</div>`;
    for(let dayIdx=1; dayIdx<=7; dayIdx++) {
      const dIdx = dayIdx % 7; // Convert to 0-6 (Sun-Sat) but our grid starts with Monday (1)
      const adjustedDay = dayIdx === 7 ? 0 : dayIdx;
      html += `<div id="slot-${adjustedDay}-${hour}" style="background:var(--clr-surface);padding:4px;border-top:1px solid var(--clr-border);min-height:60px;position:relative;"></div>`;
    }
  }
  grid.innerHTML = html;
}

async function fetchSessions() {
  try {
    const res = await fetch('http://localhost:3000/api/sessions');
    const sessions = await res.json();
    renderSessions(sessions);
  } catch (err) { console.error(err); }
}

function renderSessions(sessions) {
  sessions.forEach(s => {
    // Check if session is in current week would be better, but for now just render on day/hour
    const startHour = parseInt(s.start_time.split(' ')[1] || s.start_time.split('T')[1] || '08');
    const slot = document.getElementById(`slot-${s.day_of_week}-${startHour}`);
    if(slot) {
      slot.innerHTML = `
        <div style="background:${s.color}22;border-left:3px solid ${s.color};padding:6px;border-radius:4px;font-size:11px;position:absolute;inset:4px;z-index:2;overflow:hidden;">
          <div style="font-weight:700;">${s.title}</div>
          <div style="opacity:0.8;font-size:10px;">${s.coach_name || 'Coach'}</div>
          <div style="opacity:0.6;font-size:9px;">${s.start_time.split(' ')[1] || ''}</div>
        </div>
      `;
    }
  });
}

async function handleAddSession(e) {
  e.preventDefault();
  const data = {
    title: document.getElementById('s-title').value,
    coach_id: document.getElementById('s-coach').value,
    day_of_week: parseInt(document.getElementById('s-day').value),
    start_time: `2026-04-09 ${document.getElementById('s-start').value}`, // Simplified
    end_time: `2026-04-09 ${document.getElementById('s-end').value}`,
    color: document.getElementById('s-color').value
  };

  const btn = document.getElementById('submit-btn');
  btn.textContent = 'Enregistrement...';

  try {
    const res = await fetch('http://localhost:3000/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if(res.ok) {
      btn.textContent = '✅ Planifié!';
      setTimeout(() => { closeModal(); location.reload(); }, 1000);
    }
  } catch (err) { console.error(err); btn.textContent = '❌ Erreur'; }
}

function openModal() { document.getElementById('modal-overlay').style.display = 'flex'; }
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
