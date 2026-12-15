import sqlite3,datetime, tempfile,os
from pathlib import Path
import database
DIR=database.DB.parent.parent/'backups'
def create():
 DIR.mkdir(exist_ok=True);p=DIR/('smartcopy-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.db')
 with database.connect() as src,sqlite3.connect(p) as dst:src.backup(dst)
 return p
def restore(raw):
 fd,name=tempfile.mkstemp(suffix='.db');os.close(fd);p=Path(name)
 try:
  p.write_bytes(raw)
  with sqlite3.connect(p) as c:
   if c.execute('PRAGMA integrity_check').fetchone()[0]!='ok':raise ValueError('Database rusak')
   for k in database.KEYS:
    for id,payload in c.execute(f'SELECT id,payload FROM {k}'):
     import json
     if not isinstance(json.loads(payload),dict):raise ValueError('Payload tidak valid')
   c.execute('SELECT value FROM revision WHERE id=1').fetchone()[0]
  create()
  with sqlite3.connect(p) as src,database.connect() as dst:src.backup(dst);dst.execute('UPDATE revision SET value=value+1');dst.commit()
 finally:p.unlink(missing_ok=True)
