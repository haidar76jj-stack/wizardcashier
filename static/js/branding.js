const wizardStart = performance.now();
function renderStoreBrand(){
 const name=shopProfile.name.trim() || 'Nama toko belum diatur';
 document.getElementById('header-store-name').textContent=name;
 document.getElementById('header-shop-subtitle').textContent='Update Hari Ini';
}
function finishWizardSplash(){
 const splash=document.getElementById('wizard-splash'); if(!splash)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 setTimeout(()=>{splash.classList.add('wizard-exit');setTimeout(()=>splash.remove(),reduced?0:350);},reduced?0:Math.max(0,1200-(performance.now()-wizardStart)));
}
if(document.currentScript.dataset.login==='true')finishWizardSplash();
