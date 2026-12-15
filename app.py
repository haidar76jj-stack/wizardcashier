from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from http.cookies import SimpleCookie
import json,re,mimetypes,threading,time,datetime
import database
from backend import auth,backup,payments
ROOT=Path(__file__).parent
LOCK=threading.RLock()
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def send(self,data,kind='application/json',status=200,headers=()):
  self.send_response(status);self.send_header('Content-Type',kind);self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');self.send_header('X-Frame-Options','DENY')
  for k,v in headers:self.send_header(k,v)
  self.end_headers();self.wfile.write(data)
 def js(self,data,status=200):self.send(json.dumps(data).encode(),status=status)
 def cookie(self,k):
  c=SimpleCookie();c.load(self.headers.get('Cookie',''));return c[k].value if k in c else ''
 def redirect(self,url,cookie=''):self.send(b'',status=303,headers=[('Location',url)]+([('Set-Cookie',cookie)] if cookie else []))
 def allowed(self):return auth.valid(self.cookie('session'))
 def body(self):
  n=int(self.headers.get('Content-Length',0));
  if not 0<n<=50000000:raise ValueError('Ukuran file tidak valid')
  return self.rfile.read(n)
 def do_GET(self):
  p=urlsplit(self.path);path=p.path
  try:
   if path=='/auth/login':
    state,url=auth.start();return self.redirect(url,'oauth='+state+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=600')
   if path=='/auth/callback':
    q=parse_qs(p.query);sid=auth.finish(q.get('state',[''])[0],self.cookie('oauth'),q.get('code',[''])[0]);return self.redirect('/','session='+sid+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800')
   if path.startswith('/static/'):
    f=(ROOT/path.lstrip('/')).resolve()
    if (ROOT/'static').resolve() in f.parents and f.is_file():return self.send(f.read_bytes(),mimetypes.guess_type(f)[0] or 'application/octet-stream')
   if path=='/':
    if not self.allowed():return self.send((ROOT/'views/login.html').read_bytes(),'text/html; charset=utf-8')
    html=(ROOT/'index.html').read_text();html=re.sub(r'\{\{([a-z-]+)\}\}',lambda m:(ROOT/'views'/(m[1]+'.html')).read_text(),html);return self.send(html.encode(),'text/html; charset=utf-8')
   if not self.allowed():return self.js({'error':'Login diperlukan'},401)
   with LOCK:
    if path=='/api/state':return self.js(database.read())
    if path=='/api/backup':
     f=backup.create();return self.send(f.read_bytes(),'application/octet-stream',headers=[('Content-Disposition',f'attachment; filename="{f.name}"')])
    if path=='/api/payment/status':return self.js(payments.status(parse_qs(p.query)['id'][0]))
   self.send_error(404)
  except Exception:self.js({'error':'Operasi gagal. Periksa konfigurasi atau status layanan.'},400)
 def guard(self):return self.allowed() and self.headers.get('Origin')=='http://localhost:8000'
 def do_POST(self):
  if not self.guard():return self.js({'error':'Akses ditolak'},403)
  try:
   with LOCK:
    if self.path=='/auth/logout':auth.sessions.pop(self.cookie('session'),None);return self.redirect('/','session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax')
    if self.path=='/api/restore':backup.restore(self.body());return self.js({'ok':True})
    if self.path=='/api/payment/create':return self.js(payments.create(json.loads(self.body())['amount']))
   self.send_error(404)
  except Exception:self.js({'error':'Operasi gagal. Periksa konfigurasi atau file.'},400)
 def do_PUT(self):
  if not self.guard():return self.js({'error':'Akses ditolak'},403)
  if self.path!='/api/state':return self.send_error(404)
  try:
   with LOCK:
    data=json.loads(self.body());old=database.read();previous={o['id'] for o in (old['state'] or {}).get('orders',[])}
    with payments.db() as c:
     ids=[]
     for o in data['state']['orders']:
      if o['id'] not in previous and o.get('paymentMethod')=='qris':
       pid=o.get('paymentId');row=c.execute('SELECT amount,status FROM payments WHERE id=?',(pid,)).fetchone()
       if not row or row!=(o['total'],'settlement') or pid in ids:raise ValueError('QRIS belum lunas atau sudah digunakan')
       ids.append(pid)
     result=database.save(data)
     if result:
      for pid in ids:c.execute('UPDATE payments SET status=? WHERE id=?',('used',pid))
    return self.js(result or {'error':'conflict'},200 if result else 409)
  except Exception:self.js({'error':'Penyimpanan gagal'},400)
def auto():
 while True:
  try:
   with LOCK:
    if not list(backup.DIR.glob('smartcopy-'+datetime.date.today().strftime('%Y%m%d')+'-*.db')):backup.create()
  except Exception:print('Automatic backup failed')
  time.sleep(300)
if __name__=='__main__':
 threading.Thread(target=auto,daemon=True).start();print('SmartCopy: http://localhost:8000');ThreadingHTTPServer(('127.0.0.1',8000),Handler).serve_forever()
