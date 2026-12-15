  // ================= KATALOG & PENGATURAN =================
  function addNewService() {
    const name = document.getElementById('new-srv-name').value;
    const category = document.getElementById('new-srv-cat').value;
    const paperId = document.getElementById('new-srv-paper').value;
    const price = parseInt(document.getElementById('new-srv-price').value);
    const bulk = parseInt(document.getElementById('new-srv-bulk').value) || price;

    if(paperId !== 'none' && !stocks.some(s=>s.id===paperId)) return alert('Tambahkan stok kertas terlebih dahulu melalui menu Stok.');
    if (!name || !price) return alert('Isi nama layanan dan harga normal!');
    services.push({
      id: 'srv_' + Date.now(),
      category, name, paperId,
      tiers: [{ min: 1, max: 50, price }, { min: 51, max: 999999, price: bulk }]
    });
    document.getElementById('new-srv-name').value = '';
    document.getElementById('new-srv-price').value = '';
    document.getElementById('new-srv-bulk').value = '';
    renderCatalogEditor();
    alert(`Layanan "${name}" berhasil ditambahkan!`);
  }

  function addNewAtk() {
    const name = document.getElementById('new-atk-name').value;
    const cost = parseInt(document.getElementById('new-atk-cost').value) || 0;
    const price = parseInt(document.getElementById('new-atk-price').value);
    const qty = parseInt(document.getElementById('new-atk-stock').value) || 0;
    if (!name || !price) return alert('Isi nama barang & harga jual!');
    stocks.push({ id: 'atk_' + Date.now(), name, unit: 'pcs', qty, cost, price, isPaper: false });
    document.getElementById('new-atk-name').value = '';
    renderCatalogEditor();
    alert(`Barang ATK "${name}" berhasil ditambahkan!`);
  }

  function renderCatalogEditor() {
    const container = document.getElementById('catalog-edit-list');
    container.innerHTML = services.length ? '' : '<p class="text-xs text-slate-500 py-4">Belum ada layanan.</p>';
    services.forEach((s, idx) => {
      const bulk = s.tiers[1] ? s.tiers[1].price : s.tiers[0].price;
      container.innerHTML += `
        <div class="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-[11px]">
          <div>
            <span class="uppercase text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-100 text-[#15192c]">${s.category}</span>
            <p class="font-bold text-slate-700 mt-0.5">${s.name}</p>
            <p class="text-[10px] text-slate-400">Rp${s.tiers[0].price} • Grosir: Rp${bulk}</p>
          </div>
          <div class="flex gap-1.5">
            <button onclick="openEditService('${s.id}')" class="bg-amber-100 text-amber-700 px-2 py-1 rounded-lg font-bold">Edit</button>
            <button onclick="services.splice(${idx},1);renderCatalogEditor()" class="bg-rose-100 text-rose-600 px-2 py-1 rounded-lg font-bold">Hapus</button>
          </div>
        </div>`;
    });
  }

  function openEditService(id) {
    const s = services.find(item => item.id === id);
    if (!s) return;
    document.getElementById('edit-srv-id').value = s.id;
    document.getElementById('edit-srv-name').value = s.name;
    document.getElementById('edit-srv-price').value = s.tiers[0].price;
    document.getElementById('edit-srv-bulk').value = s.tiers[1] ? s.tiers[1].price : s.tiers[0].price;
    document.getElementById('modal-edit-srv').classList.remove('hidden');
  }

  function saveEditedService() {
    const id = document.getElementById('edit-srv-id').value;
    const s = services.find(item => item.id === id);
    if (s) {
      s.name = document.getElementById('edit-srv-name').value;
      const p1 = parseInt(document.getElementById('edit-srv-price').value) || s.tiers[0].price;
      const p2 = parseInt(document.getElementById('edit-srv-bulk').value) || p1;
      s.tiers = [{ min: 1, max: 50, price: p1 }, { min: 51, max: 999999, price: p2 }];
    }
    closeModal('modal-edit-srv');
    renderCatalogEditor();
  }

