import secrets,time,urllib.parse,urllib.request,json,threading
from .config import get,BASE
sessions={}; flows={}; lock=threading.Lock()
def request(url,data=None,headers=None):
 req=urllib.request.Request(url,data=data,headers=headers or {})
 with urllib.request.urlopen(req,timeout=15) as r:return json.load(r)
def start():
 if not all(get(k) for k in ('GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','OWNER_EMAIL')):raise ValueError('Konfigurasi Google belum lengkap')
 state=secrets.token_urlsafe(32)
 with lock:
  for k,v in list(flows.items()):
   if v<time.time():flows.pop(k,None)
  flows[state]=time.time()+600
 return state,'https://accounts.google.com/o/oauth2/v2/auth?'+urllib.parse.urlencode(dict(client_id=get('GOOGLE_CLIENT_ID'),redirect_uri=BASE+'/auth/callback',response_type='code',scope='openid email',state=state,prompt='select_account'))
def finish(state,cookie,code):
 with lock:expiry=flows.pop(state,0)
 if not state or not secrets.compare_digest(state,cookie) or expiry<time.time():raise ValueError('Login kedaluwarsa')
 token=request('https://oauth2.googleapis.com/token',urllib.parse.urlencode(dict(code=code,client_id=get('GOOGLE_CLIENT_ID'),client_secret=get('GOOGLE_CLIENT_SECRET'),redirect_uri=BASE+'/auth/callback',grant_type='authorization_code')).encode(),{'Content-Type':'application/x-www-form-urlencoded'})
 user=request('https://openidconnect.googleapis.com/v1/userinfo',headers={'Authorization':'Bearer '+token['access_token']})
 if user.get('email_verified') is not True or user.get('email','').lower()!=get('OWNER_EMAIL').lower():raise ValueError('Akun bukan Owner')
 sid=secrets.token_urlsafe(32)
 with lock:sessions[sid]=time.time()+28800
 return sid
def valid(sid):return sessions.get(sid,0)>time.time()
