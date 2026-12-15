import urllib.request,urllib.error,json,base64,uuid,sqlite3
from .config import get,ROOT
P=ROOT/'data'/'payments.db'
def db():
 P.parent.mkdir(exist_ok=True);c=sqlite3.connect(P);c.execute('CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY, amount INTEGER, status TEXT, qr TEXT)');return c
def api(path,body=None):
 key=get('MIDTRANS_SERVER_KEY')
 if not key:raise ValueError('Midtrans Sandbox belum dikonfigurasi')
 req=urllib.request.Request('https://api.sandbox.midtrans.com/v2/'+path,data=json.dumps(body).encode() if body else None,headers={'Authorization':'Basic '+base64.b64encode((key+':').encode()).decode(),'Content-Type':'application/json','Accept':'application/json'})
 
 try:
  with urllib.request.urlopen(req, timeout=20) as r:
   result = json.load(r)
   print("Midtrans status:", result.get("status_code"), flush=True)
   print("Midtrans message:", result.get("status_message"), flush=True)
   return result
 except urllib.error.HTTPError as e:
  print("HTTP ERROR MIDTRANS:", e.code, flush=True)
  print(e.read().decode("utf-8", errors="replace"), flush=True)
  raise
 except Exception as e:
  print("ERROR MIDTRANS:", str(e), flush=True)
  raise
def create(amount):
 if type(amount)!=int or not 1<=amount<=100000000:raise ValueError('Nominal tidak valid')
 id='SC-'+uuid.uuid4().hex
 with db() as c:c.execute('INSERT INTO payments VALUES(?,?,?,?)',(id,amount,'created',''))
 r=api('charge',{'payment_type':'qris','transaction_details':{'order_id':id,'gross_amount':amount}})
 qr=next((a['url'] for a in r.get('actions',[]) if a.get('name') in ('generate-qr-code','generate-qr-code-v2')),None)
 if not qr or not qr.startswith('https://'):raise ValueError('QRIS tidak tersedia')
 with db() as c:c.execute('UPDATE payments SET qr=?,status=? WHERE id=?',(qr,'pending',id))
 return {'id':id,'qr':qr}
def status(id):
 with db() as c:row=c.execute('SELECT amount,status FROM payments WHERE id=?',(id,)).fetchone()
 if not row:raise ValueError('Pembayaran tidak ditemukan')
 r=api(id+'/status');s=r.get('transaction_status','pending')
 if r.get('order_id')!=id or float(r.get('gross_amount',0))!=row[0]:raise ValueError('Nominal tidak cocok')
 if row[1]=='used':s='used'
 with db() as c:c.execute('UPDATE payments SET status=? WHERE id=?',(s,id))
 return {'status':s,'amount':row[0]}
