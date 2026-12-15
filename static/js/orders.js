  // ================= ANTREAN & RIWAYAT HARIAN =================
  function switchOrderMainTab(tab) {
    currentOrderMainTab = tab;
    const btnActive = document.getElementById('main-tab-active');
    const btnHistory = document.getElementById('main-tab-history');

    if (tab === 'active') {
      btnActive.className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-[#15192c] text-white transition';
      btnHistory.className = 'flex-1 py-2 rounded-xl text-xs font-bold text-slate-500 transition';
      document.getElementById('active-order-filters').classList.remove('hidden');
      document.getElementById('history-date-filter').classList.add('hidden');
      renderOrders('all');
    } else {
      btnHistory.className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-[#15192c] text-white transition';
      btnActive.className = 'flex-1 py-2 rounded-xl text-xs font-bold text-slate-500 transition';
      document.getElementById('active-order-filters').classList.add('hidden');
      document.getElementById('history-date-filter').classList.remove('hidden');
      populateHistoryDates();
      renderHistoryByDate();
    }
  }

  function populateHistoryDates() {
    const select = document.getElementById('history-date-select');
    const uniqueDates = [...new Set(orders.map(o => o.date))].sort().reverse();
    select.innerHTML = '';
    uniqueDates.forEach(d => {
      select.innerHTML += `<option value="${d}">${formatIndoDate(d)}</option>`;
    });
  }

  function renderHistoryByDate() {
    const selectedDate = document.getElementById('history-date-select').value;
    const container = document.getElementById('orders-list');
    container.innerHTML = '';

    const dailyOrders = orders.filter(o => o.date === selectedDate);
    const totalDaily = dailyOrders.reduce((sum, item) => sum + item.total, 0);
    document.getElementById('history-daily-total').innerText = 'Rp ' + totalDaily.toLocaleString();

    if (dailyOrders.length === 0) {
      container.innerHTML = `<p class="text-center text-xs text-slate-400 py-6 col-span-full">Tidak ada data pesanan di tanggal ini.</p>`;
      return;
    }

    dailyOrders.forEach(o => {
      const isDone = o.status === 'completed';
      container.innerHTML += `
        <div class="menu-card p-3.5 space-y-2 border-l-4 ${isDone ? 'border-emerald-500' : 'border-amber-400'}">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-[10px] text-slate-400 font-bold">${o.id} • Pukul ${o.time}</p>
              <h4 class="font-extrabold text-xs text-slate-800">${o.customer}</h4>
              <p class="text-[10px] text-slate-500 mt-0.5">${o.itemsText}</p>
            </div>
            <div class="text-right">
              <span class="font-extrabold text-xs text-[#15192c]">Rp ${o.total.toLocaleString()}</span>
              <p class="text-[9px] font-bold ${isDone ? 'text-emerald-600' : 'text-amber-600'}">${isDone ? 'Lunas / Selesai' : 'Dalam Antrean'}</p>
            </div>
          </div>
          <div class="flex justify-between items-center pt-1.5 border-t text-[10px]">
            <button onclick="previewCustomerLink('${o.token}')" class="text-[#15192c] font-bold">Lihat Nota & Link</button>
            <button onclick="deleteOrder('${o.token}')" class="bg-rose-50 text-rose-600 px-2.5 py-1 rounded-lg font-bold">Hapus Data</button>
          </div>
        </div>`;
    });
  }

  function renderOrders(filter) {
    const container = document.getElementById('orders-list');
    container.innerHTML = '';
    const activeOrders = orders.filter(o => o.status !== 'completed');
    const list = filter === 'all' ? activeOrders : activeOrders.filter(o => o.status === filter);

    const badge = {
      queue: { t: 'Antrean', c: 'bg-rose-100 text-rose-600' },
      processing: { t: 'Proses', c: 'bg-amber-100 text-amber-600' },
      ready: { t: 'Siap Ambil', c: 'bg-emerald-100 text-emerald-600' }
    };

    if (list.length === 0) {
      container.innerHTML = `<p class="text-center text-xs text-slate-400 py-6 col-span-full">Tidak ada antrean aktif saat ini.</p>`;
      return;
    }

    list.forEach(o => {
      const st = badge[o.status] || badge.queue;
      container.innerHTML += `
        <div class="menu-card p-3.5 space-y-2.5">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-[10px] text-slate-400 font-bold">${o.id} • ${o.date} (${o.time})</p>
              <h4 class="font-extrabold text-xs text-slate-800">${o.customer}</h4>
              <p class="text-[10px] text-slate-500">${o.itemsText}</p>
            </div>
            <div class="flex flex-col items-end gap-1">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.c}">${st.t}</span>
              <button onclick="deleteOrder('${o.token}')" class="text-[10px] text-rose-500 font-bold hover:underline">Hapus</button>
            </div>
          </div>

          <div class="bg-blue-50 p-2 rounded-xl flex justify-between items-center text-[10px]">
            <span class="font-mono text-[#15192c] truncate pr-2">tokokamu.com/order/${o.token}</span>
            <button onclick="previewCustomerLink('${o.token}')" class="bg-[#15192c] text-white px-2 py-1 rounded-lg font-bold whitespace-nowrap">Cek Link</button>
          </div>

          <div class="flex justify-between items-center pt-1 border-t">
            <select onchange="changeOrderStatus('${o.token}', this.value)" class="border rounded-lg p-1 text-[11px] font-bold bg-slate-50">
              <option value="queue" ${o.status==='queue'?'selected':''}>Antrean</option>
              <option value="processing" ${o.status==='processing'?'selected':''}>Dikerjakan</option>
              <option value="ready" ${o.status==='ready'?'selected':''}>Siap Diambil</option>
              <option value="completed">Sudah Diambil (Masuk Riwayat)</option>
            </select>
            <button onclick="shareWhatsApp('${o.token}')" class="bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold">Share WA</button>
          </div>
        </div>`;
    });
  }

  function deleteOrder(token) {
    const target = orders.find(o => o.token === token);
    if (!target) return;
    if (confirm(`Yakin ingin menghapus pesanan "${target.customer}" (${target.id})?`)) {
      orders = orders.filter(o => o.token !== token);
      updateStats();
      if (currentOrderMainTab === 'active') renderOrders('all');
      else { populateHistoryDates(); renderHistoryByDate(); }
    }
  }

  function changeOrderStatus(token, st) {
    const o = orders.find(i => i.token === token);
    if (o) {
      if (st === 'completed' && o.dp < o.total) {
        const sisa = o.total - o.dp;
        const todayRep = getTodayReportObj();
        todayRep.omzet += sisa;
        todayRep.profit += Math.round(o.total * 0.55);
        o.dp = o.total;
        alert(`Pesanan selesai & dilunasi (Sisa Rp ${sisa.toLocaleString()} masuk omzet). Tersimpan di Riwayat Harian!`);
      }
      o.status = st;
      updateStats();
      renderOrders('all');
    }
  }

  function previewCustomerLink(token) {
    const o = orders.find(i => i.token === token);
    const map = {
      queue: { t: 'MENUNGGU ANTREAN', c: 'bg-rose-100 text-rose-600' },
      processing: { t: 'SEDANG DIKERJAKAN', c: 'bg-amber-100 text-amber-600' },
      ready: { t: 'SELESAI & SIAP DIAMBIL', c: 'bg-emerald-100 text-emerald-600' },
      completed: { t: 'SUDAH DIAMBIL / LUNAS', c: 'bg-slate-200 text-slate-700' }
    };
    document.getElementById('track-shop-name').innerText = shopProfile.name;
    document.getElementById('track-link-url').innerText = `tokokamu.com/order/${o.token}`;
    document.getElementById('track-cust-name').innerText = o.customer;
    const b = document.getElementById('track-status-badge');
    b.innerText = map[o.status].t;
    b.className = `mt-1.5 inline-block px-3.5 py-1 rounded-full text-[10px] font-extrabold ${map[o.status].c}`;
    document.getElementById('track-notes').innerText = 'Catatan: ' + o.notes;
    document.getElementById('track-items').innerText = o.itemsText;
    document.getElementById('track-total').innerText = 'Rp ' + o.total.toLocaleString();
    document.getElementById('track-dp').innerText = 'Rp ' + o.dp.toLocaleString();
    document.getElementById('track-remain').innerText = 'Rp ' + (o.total - o.dp).toLocaleString();
    document.getElementById('modal-tracking-preview').classList.remove('hidden');
  }

  function shareWhatsApp(token) {
    const o = orders.find(i => i.token === token);
    alert(`Kirim ke WA ${o.phone}:\n"Halo Kak ${o.customer}, pantau progres pesananmu di ${shopProfile.name} lewat link: https://tokokamu.com/order/${o.token}"`);
  }

