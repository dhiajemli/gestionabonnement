// Reports Logic for Subscribo TN
document.addEventListener('DOMContentLoaded', () => {
  const exportBtn = document.getElementById('export-report-btn');
  if(exportBtn) {
    exportBtn.onclick = () => {
      // Logic for PDF export (using browser print)
      const sidebar = document.querySelector('.sidebar');
      const topbar = document.querySelector('.topbar');
      
      sidebar.style.display = 'none';
      topbar.style.display = 'none';
      window.print();
      sidebar.style.display = 'flex';
      topbar.style.display = 'flex';
    };
  }

  const periodSelect = document.getElementById('period-select');
  if(periodSelect) {
    periodSelect.onchange = () => {
       alert('Filtrage des données pour : ' + periodSelect.value + '\n(Simulé - Mise à jour des calculs en cours)');
    };
  }
});
