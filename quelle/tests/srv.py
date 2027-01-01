# Testserver: spricht wie Supabase, dahinter echtes Postgres mit dem echten Schema
import subprocess,json,re,uuid,os,threading,mimetypes
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from ap import AP,frei
PORT=frei();D=AP+'server/';DB=f'ap_{PORT}';M=f'/tmp/medien_{PORT}'
def sql(q,db=None,ok=True):
    r=subprocess.run(['psql','-h','/tmp','-p','5544','-U','postgres','-d',db or DB,'-qAtX','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose'],input=q,capture_output=True,text=True)
    if ok and r.returncode:raise Exception(r.stderr.strip())
    return r.stdout.strip() if ok else r
def neu():
    subprocess.run(['rm','-rf',M]);os.makedirs(M)
    sql(f"drop database if exists {DB} with (force)",'postgres');sql(f"create database {DB}",'postgres')
    sql(open(D+'test_umgebung.sql').read());sql('begin;'+open(D+os.environ.get('SCHEMA','schema.sql')).read()+';commit;')
    global T;T={}
    for l in sql("select p.proname||'|'||coalesce(array_to_string(p.proargnames,','),'')||'|'||coalesce(array_to_string(array(select format_type(x,null) from unnest(p.proargtypes) x),','),'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'").split('\n'):
        a,b,c=l.split('|');T[a]=dict(zip(b.split(','),c.split(','))) if b else {}
def lit(v,t):
    if v is None:return 'null::'+t
    if t.endswith('[]'):return 'array['+','.join(lit(x,t[:-2]) for x in v)+']::'+t
    if t=='jsonb':v=json.dumps(v)
    elif isinstance(v,bool):v=str(v).lower()
    return "'"+str(v).replace("'","''")+"'::"+t
def rpc(u,f,**a):
    if f not in T:raise Exception('ERROR:  unbekannt '+f)
    q=f"begin;set local role {'authenticated' if u else 'anon'};select set_config('request.jwt.claim.sub','{u or ''}',true) \\g /dev/null\nselect to_jsonb(public.{f}("+','.join(f'{k}:={lit(v,T[f][k])}' for k,v in a.items())+"));commit;"
    o=sql(q);return json.loads(o) if o else None
# Störungen zum Anknipsen: mail=Bestätigung per E-Mail, warte=Sekunden je Antwort, status=alles antwortet so, abgelaufen=abgelehnte Zeichen,
# widerrufen=Erneuern scheitert, verlier=Funktionen, die laufen, deren Antwort aber verloren geht, zahl=Aufrufe
X=dict(mail=False,warte=0,status=0,abgelaufen=set(),widerrufen=False,verlier=[],zahl={},bytes=0);OFFEN={};META={};POST=[]
def jwt(u,m):
    import base64
    return 'tok-'+u+'-'+uuid.uuid4().hex[:6]+'.'+base64.urlsafe_b64encode(json.dumps({'sub':u,'email':m,'user_metadata':META.get(u,{})}).encode()).decode().rstrip('=')+'.s'
class H(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def raus(s,c,b=b'',t='application/json'):
        if not isinstance(b,bytes):b=json.dumps(b).encode()
        X['bytes']+=len(b) if t=='application/json' else 0
        s.send_response(c);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.send_header('Access-Control-Allow-Origin','*');s.send_header('Access-Control-Allow-Headers','*');s.send_header('Access-Control-Allow-Methods','*');s.end_headers()
        if s.command!='HEAD':s.wfile.write(b)
    def do_OPTIONS(s):s.raus(200)
    def wer(s):
        t=(s.headers.get('Authorization') or '').replace('Bearer ','');return t[4:40] if t.startswith('tok-') else None
    def tut(s,u,m):return {'access_token':jwt(u,m),'refresh_token':'ref-'+u+'-'+uuid.uuid4().hex[:6],'expires_in':3600,'user':{'id':u,'email':m,'user_metadata':META.get(u,{})}}
    def leib(s):return s.rfile.read(int(s.headers.get('Content-Length') or 0))
    def do_POST(s):
        p,b=s.path.split('?')[0],s.leib();u=s.wer();X['zahl'][p.split('/')[-1]]=X['zahl'].get(p.split('/')[-1],0)+1
        if X['warte']:import time;time.sleep(X['warte'])
        if X['status']:return s.raus(X['status'],{'message':'x'})
        if (s.headers.get('Authorization') or '')[7:] in X['abgelaufen']:return s.raus(401,{'code':'PGRST301','message':'JWT expired'})
        try:
            if p[13:] in X['verlier'] and p.startswith('/rest'):rpc(u,p[13:],**json.loads(b));X['verlier'].remove(p[13:]);s.send_response(200);s.send_header('Access-Control-Allow-Origin','*');s.send_header('Content-Length','99');s.end_headers();s.close_connection=True;return
            if p.startswith('/rest/v1/rpc/'):return s.raus(200,rpc(u,p[13:],**json.loads(b or b'{}')))
            if p=='/auth/v1/signup':
                j=json.loads(b)
                if len(j['password'])<8:return s.raus(422,{'error_code':'weak_password','msg':'x'})
                da=sql(f"select id from auth.users where email={lit(j['email'],'text')}")
                if X['mail']:
                    if da and da not in OFFEN:return s.raus(200,{'id':str(uuid.uuid4()),'email':j['email'],'identities':[]})
                    i=da or sql(f"insert into auth.users(email,pw) values({lit(j['email'],'text')},{lit(j['password'],'text')}) returning id");META[i]=j.get('data') or {};OFFEN[i]=1;POST.append((i,j['email']))
                    return s.raus(200,{'id':i,'email':j['email'],'user_metadata':META[i],'identities':[{'id':i}]})
                if da:return s.raus(422,{'error_code':'user_already_exists','msg':'x'})
                return s.raus(200,s.tut(sql(f"insert into auth.users(email,pw) values({lit(j['email'],'text')},{lit(j['password'],'text')}) returning id"),j['email']))
            if p=='/auth/v1/token':
                j=json.loads(b)
                if 'refresh' in s.path:
                    i=j['refresh_token'][4:40];m='' if X['widerrufen'] else sql(f"select email from auth.users where id='{i}'")
                    return s.raus(200,s.tut(i,m)) if m else s.raus(400,{'error_code':'refresh_token_not_found'})
                i=sql(f"select id from auth.users where email={lit(j['email'],'text')} and pw={lit(j['password'],'text')}")
                if i in OFFEN:return s.raus(400,{'error_code':'email_not_confirmed'})
                return s.raus(200,s.tut(i,j['email'])) if i else s.raus(400,{'error_code':'invalid_credentials','msg':'x'})
            if p=='/auth/v1/resend':POST.append((POST[-1][0],json.loads(b)['email']))
            if p=='/auth/v1/recover':POST.append((sql(f"select id from auth.users where email={lit(json.loads(b)['email'],'text')}"),json.loads(b)['email']))
            if p.startswith('/auth/v1/'):return s.raus(200,{})
            if p.startswith('/storage/v1/object/list/'):
                f=json.loads(b)['prefix'].strip('/');d=M+'/'+f;return s.raus(200,[{'name':x} for x in os.listdir(d)] if f==u and os.path.isdir(d) else [])
            if p.startswith('/storage/v1/object/medien/'):
                n=p[26:]
                if not u or n.split('/')[0]!=u:return s.raus(403,{'message':'new row violates row-level security policy'})
                os.makedirs(M+'/'+u,exist_ok=True);open(M+'/'+n,'wb').write(b);return s.raus(200,{'Key':n})
        except Exception as e:
            m=re.search(r'ERROR:\s+(\w{5}): (.*)',str(e));return s.raus(400,{'message':m[2] if m else str(e),'code':m[1] if m else 'XX000'})
        s.raus(404,{})
    def do_PUT(s):
        u=s.wer();j=json.loads(s.leib());sql(f"update auth.users set pw={lit(j['password'],'text')} where id='{u}'");s.raus(200,{'id':u})
    def do_HEAD(s):s.do_GET()
    def do_DELETE(s):
        for n in json.loads(s.leib() or b'{}').get('prefixes',[]):
            if n.split('/')[0]==s.wer() and os.path.exists(M+'/'+n):os.remove(M+'/'+n)
        s.raus(200,[])
    def do_GET(s):
        p=s.path.split('?')[0].split('#')[0];f=None
        if p.startswith('/storage/v1/object/public/medien/'):f=M+'/'+p[33:]
        elif p.startswith('/athletes-place/'):f=AP+(p[16:] or 'index.html')
        if f and os.path.isfile(f):
            b=open(f,'rb').read()
            if f.endswith('.js'):b=re.sub(rb'''SB\s*=\s*\{\s*url:\s*["']https://[a-z]+\.supabase\.co["'],\s*key:\s*["'][^"']*["'],\s*mail:\s*(true|!0)''',f"SB={{url:'http://127.0.0.1:{PORT}',key:'k',mail:{str(X['mail']).lower()}".encode(),b)
            return s.raus(200,b,mimetypes.guess_type(f)[0] or 'application/octet-stream')
        s.raus(404,{})
# Der Link aus der letzten Mail
def mail(art='signup'):
    i,m=POST[-1];OFFEN.pop(i,None);return f'#access_token={jwt(i,m)}&expires_in=3600&refresh_token=ref-{i}-x&token_type=bearer&type={art}'
class Srv(ThreadingHTTPServer):
    def handle_error(s,*a):pass
def los(port=PORT):
    neu();h=Srv(('127.0.0.1',port),H);threading.Thread(target=h.serve_forever,daemon=True).start();return h
