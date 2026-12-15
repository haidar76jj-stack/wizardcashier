function localDate(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  // ================= TANGGAL OTOMATIS =================
  const todayStr = localDate(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = localDate(yesterdayDate);

  function formatIndoDate(dateStr) {
    if (dateStr === todayStr) return `Hari Ini (${dateStr})`;
    if (dateStr === yesterdayStr) return `Kemarin (${dateStr})`;
    return dateStr;
  }

  let currentPosTab = 'layanan'; // 'layanan' atau 'atk'
  let currentLayananSub = 'all'; // 'all', 'fotocopy', 'print', 'finishing'
  let currentOrderMainTab = 'active';
  let cart = [];
  let orderMode = 'direct';

  const pageTitles = {
    'dashboard': 'Dashboard',
    'pos': 'Kasir (POS)',
    'stock': 'Stok & Konversi',
    'orders': 'Antrean & Riwayat',
    'reports': 'Laporan & Shift',
    'settings-catalog': 'Layanan & ATK',
    'settings-store': 'Toko & Karyawan'
  };

  function navigate(view) {
    Object.keys(pageTitles).forEach(v => document.getElementById('view-' + v).classList.add('hidden'));
    document.getElementById('view-' + view).classList.remove('hidden');
    document.getElementById('header-page-title').innerText = pageTitles[view];

    const btnBack = document.getElementById('btn-back');
    if (view === 'dashboard') btnBack.classList.add('hidden');
    else btnBack.classList.remove('hidden');

    document.querySelectorAll('.curved-nav button').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    window.scrollTo(0,0);
    if(view==='dashboard') updateStats();
    if (view === 'pos') setPosTab('layanan');
    if (view === 'stock') renderStocks();
    if (view === 'orders') switchOrderMainTab('active');
    if (view === 'reports') { updateStats(); renderDailyReports(); }
    if (view === 'settings-catalog') renderCatalogEditor();
    if (view === 'settings-store') renderEmployees();
  }

  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

