// Notifications Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  fetchNotifications();

  const markReadBtn = document.querySelector('.btn-ghost');
  if(markReadBtn && markReadBtn.textContent.includes('Tout marquer')) {
    markReadBtn.addEventListener('click', markAllAsRead);
  }

  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.textContent.toLowerCase();
      renderFilteredNotifications(filter);
    });
  });
});

let allNotifs = [];

async function fetchNotifications() {
  try {
    const res = await fetch('http://localhost:3000/api/notifications');
    allNotifs = await res.json();
    renderNotifications(allNotifs);
  } catch (err) {
    console.error('Failed to fetch notifications:', err);
  }
}

function renderNotifications(notifs) {
  const container = document.querySelector('main .card [style*="display:flex;flex-direction:column"]');
  if(!container) return;

  if(notifs.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--clr-muted);">Aucune notification.</div>';
    return;
  }

  container.innerHTML = notifs.map(n => {
    const icon = n.type === 'warning' ? '⚠️' : n.type === 'success' ? '✅' : '👤';
    const bg = n.type === 'warning' ? 'rgba(245,158,11,0.1)' : n.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(109,40,217,0.1)';
    const readBg = n.is_read ? '' : 'background:rgba(109,40,217,0.03);';
    
    return `
      <div style="padding:20px 24px;border-bottom:1px solid var(--clr-border);display:flex;gap:16px;${readBg}">
        <div style="width:40px;height:40px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">${icon}</div>
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span style="font-weight:700;font-size:14px;">${n.title}</span>
            <span style="font-size:11px;color:var(--clr-muted);">${formatTime(n.created_at)}</span>
          </div>
          <p style="font-size:13px;color:var(--clr-muted);line-height:1.5;">${n.message}</p>
        </div>
      </div>
    `;
  }).join('');
}

function renderFilteredNotifications(filter) {
  let filtered = allNotifs;
  if(filter === 'non lues') filtered = allNotifs.filter(n => !n.is_read);
  if(filter === 'alertes') filtered = allNotifs.filter(n => n.type === 'warning');
  renderNotifications(filtered);
}

async function markAllAsRead() {
  try {
    await fetch('http://localhost:3000/api/notifications/read-all', { method: 'POST' });
    fetchNotifications();
    const btn = document.querySelector('.btn-ghost');
    if(btn) btn.textContent = '✅ Tout est lu';
  } catch (err) {
    console.error('Failed to mark all as read:', err);
  }
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000 / 60); // minutes
  if(diff < 60) return `Il y a ${diff} min`;
  if(diff < 1440) return `Il y a ${Math.floor(diff/60)} h`;
  return date.toLocaleDateString('fr-FR');
}
