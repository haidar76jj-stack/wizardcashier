let dbStatusTimer;
function showDbStatus(message, error = false) {
  const el = document.getElementById('db-status');
  clearTimeout(dbStatusTimer);
  el.textContent = message;
  el.dataset.error = String(error);
  el.hidden = false;
  if (!error) dbStatusTimer = setTimeout(() => { el.hidden = true; }, 3000);
}
function snapshot(){return {shopProfile,employees,stocks,services,orders,dailyReports};}
let saved='', pending=Promise.resolve(), revision=0;
function persist(){const body=JSON.stringify(snapshot());if(body===saved)return;saved=body;pending=pending.then(async()=>{const r=await fetch('/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,state:JSON.parse(body)})});if(!r.ok)throw Error('Gagal menyimpan / konflik database');revision=(await r.json()).revision;showDbStatus('Data tersimpan');}).catch(e=>{saved='';showDbStatus(e.message, true);});}
async function init(){const r=await fetch('/api/state');if(!r.ok)throw Error('Database gagal dibuka');const d=await r.json();revision=d.revision;if(d.state){({shopProfile,employees,stocks,services,orders,dailyReports}=d.state);saved=JSON.stringify(snapshot());}for(const k of ['name','address','phone'])document.getElementById('set-shop-'+k).value=shopProfile[k];renderStoreBrand();if(shopProfile.photoUrl)for(const prefix of ['header','settings']){const img=document.getElementById(prefix+'-profile-img');img.src=shopProfile.photoUrl;img.classList.remove('hidden');document.getElementById(prefix+'-profile-default').classList.add('hidden');}updateStats();navigate('dashboard');persist();document.addEventListener('click',persist);document.addEventListener('change',persist);document.getElementById('app-root').inert=false;showDbStatus('Database terhubung');finishWizardSplash();}init().catch(e=>{showDbStatus(e.message, true);finishWizardSplash();});
