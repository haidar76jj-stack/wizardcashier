  // ================= FOTO PROFIL =================
  function handleProfilePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      shopProfile.photoUrl = e.target.result; persist();
      ['header-profile-img', 'settings-profile-img'].forEach(id => {
        const img = document.getElementById(id);
        img.src = shopProfile.photoUrl;
        img.classList.remove('hidden');
      });
      ['header-profile-default', 'settings-profile-default'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
      });
    };
    reader.readAsDataURL(file);
  }

  function saveStoreProfile() {
    shopProfile.address = document.getElementById("set-shop-address").value; shopProfile.phone = document.getElementById("set-shop-phone").value; shopProfile.name = document.getElementById('set-shop-name').value;
    renderStoreBrand(); persist();
    alert('Profil toko & foto berhasil disimpan!');
  }

  function renderEmployees() {
    const container = document.getElementById('employee-list');
    container.innerHTML = employees.length ? '' : '<p class="text-xs text-slate-500 py-4">Belum ada karyawan.</p>';
    employees.forEach((emp, i) => {
      container.innerHTML += `
        <div class="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-[11px]">
          <div><p class="font-bold text-slate-700">${emp.name}</p><p class="text-[10px] text-slate-400">${emp.role}</p></div>
          ${i > 0 ? `<button onclick="employees.splice(${i},1);renderEmployees()" class="text-rose-500 font-bold">Hapus</button>` : '<span class="text-emerald-600 font-bold text-[10px]">Utama</span>'}
        </div>`;
    });
  }

  function addEmployee() {
    const name = prompt("Nama Karyawan Baru:");
    if (name) { employees.push({ id: Date.now(), name, role: "Kasir & Operator" }); renderEmployees(); }
  }
