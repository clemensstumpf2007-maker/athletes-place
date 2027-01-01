# Gemeinsame Helfer: Wurzel der App, freier Port, kleiner Dateiserver. AP=/pfad zeigt auf die Fassung, die geprüft wird
import os,socket,subprocess,sys,tempfile,time
AP=os.path.abspath(os.environ.get('AP') or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
BILD=os.environ.get('BILD') or tempfile.mkdtemp(prefix='bild-')
BILD=BILD.rstrip('/')+'/'
os.makedirs(BILD,exist_ok=True)
def frei():
    s=socket.socket();s.bind(('127.0.0.1',0));p=s.getsockname()[1];s.close();return p
def dateien(port=None):
    d=tempfile.mkdtemp(prefix='www-');os.symlink(AP.rstrip('/'),d+'/athletes-place');port=port or frei()
    p=subprocess.Popen([sys.executable,'-m','http.server',str(port),'-d',d],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.8);return p,f'http://127.0.0.1:{port}/athletes-place/',port
