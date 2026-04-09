// Notifications Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchNotifications();
  
  const readAllBtn = document.querySelector('button[onclick*="Tout lu"]');
  if(readAllBtn) {
    readAllBtn.onclick = handleReadAll;
  }
});

async function fetchNotifications() {
  try {
    const res = await fetch('http://localhost:3000/api/notifications');
    const data = await res.json();
    renderNotifications(data);
  } catch (err) {
    console.error('Failed to fetch notifications:', err);
  }
}

function renderNotifications(data) {
  const container = document.getElementById('notif-container');
  if(!container) return;

  if (data.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--clr-muted);">Aucune notification pour le moment.</div>';
    return;
  }

  const icons = { info: '👤', warning: '⚠️', success: '✅' };
  const backgrounds = { info: 'rgba(109,40,217,0.03)', warning: 'rgba(245,158,11,0.03)', success: 'rgba(16,185,129,0.03)' };
  const iconBgs = { info: 'rgba(109,40,217,0.1)', warning: 'rgba(245,158,11,0.1)', success: 'rgba(16,185,129,0.1)' };

  container.innerHTML = data.map(n => `
    <div style="padding:20px 24px;border-bottom:1px solid var(--clr-border);display:flex;gap:16px;background:${n.is_read ? 'transparent' : (backgrounds[n.type] || backgrounds.info)};">
      <div style="width:40px;height:40px;border-radius:50%;background:${iconBgs[n.type] || iconBgs.info};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">${icons[n.type] || icons.info}</div>
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span style="font-weight:700;font-size:14px;">${n.title}</span>
          <span style="font-size:11px;color:var(--clr-muted);">${formatTime(n.created_at)}</span>
        </div>
        <p style="font-size:13px;color:var(--clr-muted);line-height:1.5;">${n.message}</p>
      </div>
    </div>
  `).join('');
}

async function handleReadAll() {
  try {
    const res = await fetch('http://localhost:3000/api/notifications/read-all', { method: 'POST' });
    if(res.ok) fetchNotifications();
  } catch (err) { console.error(err); }
}

function formatTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = (now - date) / 1000;
  if (diff < 60) return 'À l\'instant';
  if (diff < 3600) return `Il y a ${Math.floor(diff/60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff/3600)} h`;
  return date.toLocaleDateString('fr-FR');
}
