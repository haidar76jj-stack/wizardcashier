import sqlite3,json
from pathlib import Path
DB=Path(__file__).parent/'data'/'smartcopy.db'
KEYS=['shopProfile','employees','stocks','services','orders','dailyReports']
def connect():
 DB.parent.mkdir(exist_ok=True)
 c=sqlite3.connect(DB)
 c.execute('CREATE TABLE IF NOT EXISTS revision (id INTEGER PRIMARY KEY, value INTEGER)')
 c.execute('INSERT OR IGNORE INTO revision VALUES (1,0)')
 for k in KEYS:c.execute(f'CREATE TABLE IF NOT EXISTS {k} (id TEXT PRIMARY KEY, payload TEXT NOT NULL)')
 c.commit();return c
def read():
 with connect() as c:
  rev=c.execute('SELECT value FROM revision').fetchone()[0]
  state={k:[json.loads(r[0]) for r in c.execute(f'SELECT payload FROM {k} ORDER BY rowid')] for k in KEYS}
  state['shopProfile']=next(iter(state['shopProfile']),{})
  return {'revision':rev,'state':state if rev else None}
def save(data):
 state=data['state']
 with connect() as c:
  c.execute('BEGIN IMMEDIATE')
  rev=c.execute('SELECT value FROM revision').fetchone()[0]
  if rev!=data['revision']:return None
  for k in KEYS:
   rows=[state[k]] if k=='shopProfile' else state[k]
   c.execute(f'DELETE FROM {k}')
   c.executemany(f'INSERT INTO {k} VALUES (?,?)',[(str(row.get('id','profile')),json.dumps(row,ensure_ascii=False)) for row in rows])
  c.execute('UPDATE revision SET value=?',(rev+1,))
  return {'revision':rev+1}
