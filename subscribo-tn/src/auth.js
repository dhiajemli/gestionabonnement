// Subscribo TN - Authentication & Profile Management
document.addEventListener('DOMContentLoaded', () => {
  const owner = JSON.parse(localStorage.getItem('owner'));
  
  if (owner) {
    // Update sidebar profile
    const nameEl = document.getElementById('user-name');
    const gymEl = document.getElementById('user-gym');
    const avatarEl = document.getElementById('user-avatar');
    const topAvatarEl = document.getElementById('top-avatar');

    if (nameEl) nameEl.textContent = owner.name;
    if (gymEl) gymEl.textContent = `Gérant — ${owner.gym_name}`;
    if (avatarEl) {
      avatarEl.textContent = owner.name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (topAvatarEl) {
       topAvatarEl.textContent = owner.name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
  } else {
    // Optional: Redirect to login if not authenticated
    // const publicPages = ['index.html', 'login.html', 'signup.html'];
    // const currentPage = window.location.pathname.split('/').pop();
    // if (!publicPages.includes(currentPage)) {
    //   window.location.href = '../../login.html';
    // }
  }
});

function logout() {
  localStorage.removeItem('owner');
  window.location.href = '../../login.html';
}
