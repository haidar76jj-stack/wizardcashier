  // ================= KASIR: TAB LAYANAN (GABUNGAN) & TAB ATK + SEARCH =================
  function setPosTab(tab) {
    currentPosTab = tab;
    const btnLayanan = document.getElementById('tab-layanan');
    const btnAtk = document.getElementById('tab-atk');
    const subFilter = document.getElementById('layanan-subfilter');
    const searchInput = document.getElementById('pos-search-input');

    if (tab === 'layanan') {
      btnLayanan.className = 'flex-1 py-2.5 px-4 rounded-full text-xs font-bold bg-[#15192c] text-white transition';
      btnAtk.className = 'flex-1 py-2.5 px-4 rounded-full text-xs font-bold text-slate-500 hover:bg-slate-50 transition';
      subFilter.classList.remove('hidden');
      searchInput.placeholder = 'Cari layanan (fotocopy, print, jilid)...';
    } else {
      btnAtk.className = 'flex-1 py-2.5 px-4 rounded-full text-xs font-bold bg-[#15192c] text-white transition';
      btnLayanan.className = 'flex-1 py-2.5 px-4 rounded-full text-xs font-bold text-slate-500 hover:bg-slate-50 transition';
      subFilter.classList.add('hidden');
      searchInput.placeholder = 'Cari nama barang ATK (pulpen, map, buku...)';
    }
    clearPosSearch();
  }

  function setLayananSubFilter(sub) {
    currentLayananSub = sub;
    ['all', 'fotocopy', 'print', 'finishing'].forEach(s => {
      const btn = document.getElementById('sub-' + s);
      btn.className = s === sub
        ? 'px-3 py-1 rounded-full text-[11px] font-bold bg-[#15192c] text-white whitespace-nowrap'
        : 'px-3 py-1 rounded-full text-[11px] font-bold bg-white text-slate-600 whitespace-nowrap';
    });
    renderPosItems();
  }

  function clearPosSearch() {
    document.getElementById('pos-search-input').value = '';
    document.getElementById('btn-clear-search').classList.add('hidden');
    renderPosItems();
  }

  function renderPosItems() {
    const container = document.getElementById('pos-items-list');
    const keyword = (document.getElementById('pos-search-input').value || '').toLowerCase().trim();
    const clearBtn = document.getElementById('btn-clear-search');
    if (keyword.length > 0) clearBtn.classList.remove('hidden');
    else clearBtn.classList.add('hidden');

    container.innerHTML = '';

    if (currentPosTab === 'atk') {
      const atkItems = stocks.filter(s => !s.isPaper && s.name.toLowerCase().includes(keyword));
      if (atkItems.length === 0) {
        container.innerHTML = `<p class="text-center text-xs text-slate-400 py-6">Barang ATK "${keyword}" tidak ditemukan.</p>`;
        return;
      }
      atkItems.forEach(item => {
        container.innerHTML += `
          <div class="menu-card p-3 flex justify-between items-center">
            <div>
              <p class="font-bold text-xs text-slate-700">${item.name}</p>
              <p class="text-[10px] text-slate-400">Stok: ${item.qty} pcs • <b class="text-[#15192c]">Rp ${item.price.toLocaleString()}</b></p>
            </div>
            <div class="flex items-center gap-1">
              <input type="number" id="qty-${item.id}" value="1" min="1" class="w-11 border rounded-lg p-1 text-center text-xs font-bold">
              <button onclick="addToCart('${item.id}', 'atk')" class="bg-[#15192c] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold">+Pilih</button>
            </div>
          </div>`;
      });
    } else {
      const catBadges = {
        fotocopy: { label: 'Fotocopy', cls: 'bg-blue-100 text-[#15192c]' },
        print: { label: 'Print', cls: 'bg-amber-100 text-amber-700' },
        finishing: { label: 'Jasa Lain', cls: 'bg-purple-100 text-purple-700' }
      };

      const filtered = services.filter(s => {
        const matchSub = currentLayananSub === 'all' || s.category === currentLayananSub;
        const matchKey = s.name.toLowerCase().includes(keyword) || s.category.toLowerCase().includes(keyword);
        return matchSub && matchKey;
      });

      if (filtered.length === 0) {
        container.innerHTML = `<p class="text-center text-xs text-slate-400 py-6">Layanan tidak ditemukan.</p>`;
        return;
      }

      filtered.forEach(srv => {
        const normal = srv.tiers[0].price;
        const bulk = srv.tiers[1] ? srv.tiers[1].price : normal;
        const b = catBadges[srv.category] || catBadges.finishing;
        container.innerHTML += `
          <div class="menu-card p-3 flex justify-between items-center">
            <div>
              <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full ${b.cls}">${b.label}</span>
              <p class="font-bold text-xs text-slate-700 mt-1">${srv.name}</p>
              <p class="text-[10px] text-blue-600 font-semibold">Rp${normal} <span class="text-slate-400 font-normal">(>50: Rp${bulk})</span></p>
            </div>
            <div class="flex items-center gap-1">
              <input type="number" id="qty-${srv.id}" value="10" min="1" class="w-12 border rounded-lg p-1 text-center text-xs font-bold">
              <button onclick="addToCart('${srv.id}', 'service')" class="bg-[#15192c] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold">+Pilih</button>
            </div>
          </div>`;
      });
    }
  }

  function addToCart(id, type) {
    const qty = Number(document.getElementById("qty-" + id).value); if(!Number.isSafeInteger(qty)||qty<1)return alert("Jumlah tidak valid");
    if (type === 'atk') {
      const item = stocks.find(s => s.id === id);
      cart.push({ id: item.id, name: item.name, qty, unitPrice: item.price, subtotal: qty * item.price, stockId: item.id });
    } else {
      const srv = services.find(s => s.id === id);
      const tier = srv.tiers.find(t => qty >= t.min && qty <= t.max) || srv.tiers[0];
      cart.push({ id: srv.id, name: srv.name, qty, unitPrice: tier.price, subtotal: qty * tier.price, stockId: srv.paperId });
    }
    renderCart();
  }

  function renderCart() {
    const list = document.getElementById('cart-list');
    if (cart.length === 0) {
      list.innerHTML = '<p class="text-slate-400 italic text-center py-3 text-[11px]">Pilih layanan atau barang</p>';
      document.getElementById('cart-total').innerText = 'Rp 0';
      return;
    }
    let total = 0;
    list.innerHTML = '';
    cart.forEach((c, idx) => {
      total += c.subtotal;
      list.innerHTML += `
        <div class="flex justify-between items-center bg-slate-50 p-2 rounded-lg text-[11px]">
          <span><b>${c.name}</b> (${c.qty}x)</span>
          <div class="flex items-center gap-1.5">
            <span class="font-bold text-[#15192c]">Rp ${c.subtotal.toLocaleString()}</span>
            <button onclick="cart.splice(${idx},1);renderCart()" class="text-rose-500 font-bold">×</button>
          </div>
        </div>`;
    });
    document.getElementById('cart-total').innerText = 'Rp ' + total.toLocaleString();
  }

  function clearCart() { cart = []; renderCart(); }

  function openOrderModal(mode) {
    if (cart.length === 0) return alert('Pilih minimal 1 item dulu!');
    orderMode = mode; resetPayment();
    document.getElementById('modal-order-title').innerText = mode === 'direct' ? 'Simpan Transaksi Lunas' : 'Buat Antrean & Link Tracking';
    document.getElementById('dp-section').style.display = mode === 'queue' ? 'block' : 'none';
    document.getElementById('cust-name').value = '';
    document.getElementById('cust-phone').value = '';
    document.getElementById('cust-notes').value = '';
    document.getElementById('cust-dp').value = '0';
    document.getElementById('modal-order').classList.remove('hidden');
  }

  function submitOrder(payment = {}) {
    const total = cart.reduce((s, i) => s + i.subtotal, 0);
    const nowTime = new Date().toTimeString().slice(0, 5);

    if (!cart.length) return;
    const dpCheck = Number(document.getElementById("cust-dp").value || 0);
    if(orderMode === "queue" && (dpCheck < 0 || dpCheck > total || !Number.isInteger(dpCheck))) return alert("DP tidak valid");
    const required = {}; for(const c of cart) if(c.stockId !== "none") required[c.stockId]=(required[c.stockId]||0)+c.qty;
    for(const [id,q] of Object.entries(required)) if((stocks.find(s=>s.id===id)?.qty ?? -1)<q) return alert("Stok kurang");
    cart.forEach(c => {
      if (c.stockId && c.stockId !== 'none') {
        const st = stocks.find(s => s.id === c.stockId);
        if (st) st.qty = Math.max(0, st.qty - c.qty);
      }
    });

    const name = document.getElementById('cust-name').value || (orderMode === 'direct' ? 'Pelanggan Langsung' : 'Pelanggan Antrean');
    const phone = document.getElementById('cust-phone').value || '-';
    const notes = document.getElementById('cust-notes').value || (orderMode === 'direct' ? 'Bayar Lunas di Kasir' : '-');
    const dp = orderMode === 'direct' ? total : (parseInt(document.getElementById('cust-dp').value) || 0);

    orders.unshift({
      id: 'ORD-' + Date.now(),
      token: 'fc-' + Math.random().toString(36).substring(2, 9),
      date: todayStr,
      time: nowTime,
      customer: name,
      phone,
      notes,
      status: orderMode === 'direct' ? 'completed' : 'queue',
      itemsText: cart.map(c => `${c.name} (${c.qty})`).join(', '),
      total,
      dp, ...payment
    });

    const todayRep = getTodayReportObj();
    todayRep.omzet += dp;
    if (orderMode === 'direct') todayRep.profit += Math.round(total * 0.55);

    updateStats();
    closeModal('modal-order');
    clearCart();

    if (orderMode === 'direct') {
      alert('Transaksi Lunas tersimpan ke Riwayat & Rekap Harian!');
      navigate('orders');
      switchOrderMainTab('history');
    } else {
      navigate('orders');
      switchOrderMainTab('active');
    }
  }

