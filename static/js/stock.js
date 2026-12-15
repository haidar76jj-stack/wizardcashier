  // ================= STOK =================
  function renderStocks() {
    const container = document.getElementById('stock-list');
    container.innerHTML = stocks.length ? '' : '<p class="text-xs text-slate-500 py-4">Belum ada stok. Tambahkan kertas atau barang ATK.</p>';
    stocks.forEach(s => {
      const rimInfo = s.isPaper ? `(${Math.floor(s.qty / s.rimSize)} Rim + ${s.qty % s.rimSize} lbr)` : '';
      container.innerHTML += `
        <div class="menu-card p-3.5 flex justify-between items-center">
          <div>
            <p class="font-bold text-xs text-slate-700">${s.name}</p>
            <p class="text-xs font-extrabold text-[#15192c] mt-0.5">${s.qty.toLocaleString()} ${s.unit} <span class="text-[10px] font-normal text-slate-400">${rimInfo}</span></p>
          </div>
          <button onclick="restockItem('${s.id}')" class="bg-emerald-50 text-emerald-600 px-2.5 py-1.5 rounded-xl text-[11px] font-bold">
            ${s.isPaper ? '+1 Rim' : '+12 Pcs'}
          </button>
        </div>`;
    });
  }

  function restockItem(id) {
    const s = stocks.find(i => i.id === id);
    s.qty += s.isPaper ? s.rimSize : 12;
    renderStocks();
  }

function addPaper(){
 const type=prompt('Jenis kertas: A4 atau F4'); if(type===null)return;
 const key=type.trim().toLowerCase(); if(!['a4','f4'].includes(key))return alert('Pilih A4 atau F4.');
 if(stocks.some(s=>s.id==='kertas_'+key))return alert('Kertas sudah tersedia. Gunakan tambah rim.');
 const raw=prompt('Jumlah lembar awal:', '0'); if(raw===null)return; const qty=Number(raw);
 if(!Number.isSafeInteger(qty)||qty<0)return alert('Jumlah tidak valid.');
 stocks.push({id:'kertas_'+key,name:'Kertas '+key.toUpperCase(),unit:'lembar',qty,isPaper:true,rimSize:500});renderStocks();persist();
}
function openSpoilageModal(){const papers=stocks.filter(s=>s.isPaper);if(!papers.length)return alert('Belum ada stok kertas.');const type=prompt('Jenis kertas (A4/F4)');if(type===null)return;const k=papers.find(s=>s.id==='kertas_'+type.trim().toLowerCase());if(!k)return alert('Kertas tidak ditemukan.');const raw=prompt('Jumlah lembar rusak:');if(raw===null)return;const n=Number(raw);if(!Number.isSafeInteger(n)||n<=0||n>k.qty)return alert('Jumlah tidak valid.');k.qty-=n;renderStocks();persist();}
