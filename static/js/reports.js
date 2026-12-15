  function getTodayReportObj(create = true) {
    let rep = dailyReports.find(r => r.date === todayStr);
    if (!rep) {
      rep = { id: 'REP-' + Date.now(), date: todayStr, omzet: 0, profit: 0, isToday: true };
      if(create) dailyReports.unshift(rep);
    }
    return rep;
  }

  function updateStats() {
    const todayRep = getTodayReportObj(false);
    document.getElementById('dash-omzet').innerText = 'Rp ' + todayRep.omzet.toLocaleString();
    document.getElementById('rep-omzet').innerText = 'Rp ' + todayRep.omzet.toLocaleString();
    document.getElementById('rep-profit').innerText = 'Rp ' + todayRep.profit.toLocaleString();
    document.getElementById('rep-expected').innerText = 'Rp ' + ((Number(shopProfile.openingCash)||0) + todayRep.omzet).toLocaleString();
    document.getElementById('badge-queue').innerText = orders.filter(o => o.status !== 'completed').length;
    document.getElementById('opening-cash').value = Number(shopProfile.openingCash)||0;
    renderDashboard();
  }

  // ================= EDIT, HAPUS & REKAP LAPORAN HARIAN =================
  function openEditTodayReport() {
    const todayRep = getTodayReportObj(false);
    if (!dailyReports.includes(todayRep)) return addDailyReportManual();
    openEditReportModal(todayRep.id);
  }

  function resetTodayReport() {
    if (confirm('Yakin ingin menghapus / mereset omzet dan laba hari ini menjadi Rp 0?')) {
      const todayRep = getTodayReportObj();
      todayRep.omzet = 0;
      todayRep.profit = 0;
      updateStats();
      renderDailyReports();
    }
  }

  function addDailyReportManual() {
    document.getElementById('modal-rep-title').innerText = 'Tambah Rekap Laporan Harian';
    document.getElementById('edit-rep-id').value = 'NEW';
    document.getElementById('edit-rep-date').value = todayStr;
    document.getElementById('edit-rep-omzet').value = '';
    document.getElementById('edit-rep-profit').value = '';
    document.getElementById('modal-edit-report').classList.remove('hidden');
  }

  function openEditReportModal(id) {
    const rep = dailyReports.find(r => r.id === id);
    if (!rep) return;
    document.getElementById('modal-rep-title').innerText = 'Edit Rekap Laporan Harian';
    document.getElementById('edit-rep-id').value = rep.id;
    document.getElementById('edit-rep-date').value = rep.date;
    document.getElementById('edit-rep-omzet').value = rep.omzet;
    document.getElementById('edit-rep-profit').value = rep.profit;
    document.getElementById('modal-edit-report').classList.remove('hidden');
  }

  function saveReportEdit() {
    const id = document.getElementById('edit-rep-id').value;
    const date = document.getElementById('edit-rep-date').value || todayStr;
    const omzet = parseInt(document.getElementById('edit-rep-omzet').value) || 0;
    const profit = parseInt(document.getElementById('edit-rep-profit').value) || 0;

    if (id === 'NEW') {
      dailyReports.unshift({ id: 'REP-' + Date.now(), date, omzet, profit, isToday: date === todayStr });
    } else {
      const rep = dailyReports.find(r => r.id === id);
      if (rep) { rep.date = date; rep.omzet = omzet; rep.profit = profit; }
    }
    closeModal('modal-edit-report');
    updateStats();
    renderDailyReports();
  }

  function deleteDailyReport(id) {
    const rep = dailyReports.find(r => r.id === id);
    if (!rep) return;
    if (confirm(`Hapus data laporan tanggal ${rep.date}?`)) {
      dailyReports = dailyReports.filter(r => r.id !== id);
      updateStats();
      renderDailyReports();
    }
  }

  function renderDailyReports() {
    const container = document.getElementById('daily-reports-list');
    container.innerHTML = '';
    if (dailyReports.length === 0) {
      container.innerHTML = '<p class="text-xs text-slate-400 text-center py-3 col-span-full">Belum ada rekap laporan harian.</p>';
      return;
    }
    dailyReports.sort((a, b) => b.date.localeCompare(a.date)).forEach(r => {
      container.innerHTML += `
        <div class="bg-slate-50 p-3 rounded-2xl flex justify-between items-center border border-slate-100">
          <div>
            <p class="text-[11px] font-extrabold text-[#15192c]">${formatIndoDate(r.date)}</p>
            <p class="text-[11px] text-slate-600 mt-0.5">Omzet: <b>Rp ${r.omzet.toLocaleString()}</b> • Laba: <span class="text-emerald-600 font-bold">Rp ${r.profit.toLocaleString()}</span></p>
          </div>
          <div class="flex gap-1">
            <button onclick="openEditReportModal('${r.id}')" class="bg-amber-100 text-amber-700 px-2 py-1 rounded-lg text-[10px] font-bold">Edit</button>
            <button onclick="deleteDailyReport('${r.id}')" class="bg-rose-100 text-rose-600 px-2 py-1 rounded-lg text-[10px] font-bold">Hapus</button>
          </div>
        </div>`;
    });
  }

  function checkShiftCash() {
    const todayRep = getTodayReportObj(false);
    const actual = parseInt(document.getElementById('actual-cash-input').value) || 0;
    const diff = actual - ((Number(shopProfile.openingCash)||0) + todayRep.omzet);
    const res = document.getElementById('shift-result');
    res.className = `text-[11px] font-bold ${diff === 0 ? 'text-emerald-600' : 'text-rose-600'}`;
    res.innerText = diff === 0 ? '✅ Uang laci COCOK (Selisih Rp 0)' : `⚠️ Selisih Rp ${diff.toLocaleString()}`;
  }


function saveOpeningCash(){const n=Number(document.getElementById('opening-cash').value);if(!Number.isSafeInteger(n)||n<0){updateStats();return alert('Modal tidak valid');}shopProfile.openingCash=n;updateStats();persist();}
