let paymentId=null, paymentAmount=0;
const el=id=>document.getElementById(id);
function resetPayment(){paymentId=null;paymentAmount=0;el('payment-method').value='cash';el('payment-cash').value='';el('payment-confirm').checked=false;el('payment-qr').replaceChildren();el('payment-message').textContent='';el('payment-panel').hidden=orderMode!=='direct';paymentUI();}
function paymentUI(){const m=el('payment-method').value;el('payment-cash').hidden=m!=='cash';el('payment-confirm-wrap').hidden=m!=='transfer';el('payment-qr').hidden=m!=='qris';}
async function api(url,options){const r=await fetch(url,options);const d=await r.json();if(!r.ok)throw Error(d.error||'Operasi gagal');return d;}
async function checkout(){const b=el('payment-submit');b.disabled=true;try{
 if(orderMode==='queue'){submitOrder({paymentMethod:'cash'});return;}
 const total=cart.reduce((s,i)=>s+i.subtotal,0),m=el('payment-method').value;
 if(!Number.isSafeInteger(total)||total<=0)throw Error('Total tidak valid');
 const required={};for(const c of cart)if(c.stockId&&c.stockId!=='none')required[c.stockId]=(required[c.stockId]||0)+c.qty;
 for(const [id,q] of Object.entries(required))if((stocks.find(s=>s.id===id)?.qty??-1)<q)throw Error('Stok kurang');
 if(paymentId&&m!=='qris')throw Error('QRIS sudah dibuat. Periksa status sebelum mengganti metode.');
 let details={paymentMethod:m};
 if(m==='cash'){const cash=Number(el('payment-cash').value);if(!Number.isSafeInteger(cash)||cash<total)throw Error('Uang tunai kurang');details.cashReceived=cash;details.change=cash-total;}
 if(m==='transfer'&&!el('payment-confirm').checked)throw Error('Konfirmasi penerimaan transfer dahulu');
 if(m==='qris'){
  if(!paymentId){const d=await api('/api/payment/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:total})});paymentId=d.id;paymentAmount=total;const img=document.createElement('img');img.src=d.qr;img.alt='QRIS Sandbox';img.style.cssText='width:180px;margin:auto';el('payment-qr').replaceChildren(img);el('payment-message').textContent='Sandbox: '+paymentId+' — klik Simpan untuk cek status.';return;}
  if(total!==paymentAmount)throw Error('Total berubah');const d=await api('/api/payment/status?id='+encodeURIComponent(paymentId));if(d.status!=='settlement')throw Error('Status QRIS: '+d.status);details.paymentId=paymentId;
 }
 submitOrder(details);persist();await pending;
 }catch(e){el('payment-message').textContent=e.message;}finally{b.disabled=false;}}
async function restoreDatabase(){const f=el('restore-file').files[0];if(!f||!confirm('Ganti data toko dengan backup? Ledger QRIS tidak diubah.'))return;try{await pending;await api('/api/restore',{method:'POST',body:f});location.reload();}catch(e){alert(e.message);}}
