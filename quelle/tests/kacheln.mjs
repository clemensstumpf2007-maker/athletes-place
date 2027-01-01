// Kartendienst zum Testen: liefert Kacheln wie der echte (PNG, HTTP/2, CORS) mit einstellbarer Laufzeit und zählt mit
// node kacheln.mjs <Ordner mit PNG> <Port> <Laufzeit in ms>
import http2 from 'node:http2';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
const [, , D, P, L = 120] = process.argv,
  B = fs.readdirSync(D).filter(f => f.endsWith('.png')).map(f => fs.readFileSync(D + '/' + f)),
  Z = { an: 0, ab: 0, fertig: 0, gleich: 0, max: 0, l: [] };
let lat = +L,
  weg = 0;
if (!fs.existsSync('/tmp/ap-k.pem'))
  execSync(
    `openssl req -x509 -newkey rsa:2048 -nodes -keyout /tmp/ap-k.pem -out /tmp/ap-c.pem -days 365 -subj /CN=localhost -addext "subjectAltName=DNS:localhost"`,
    { stdio: 'ignore' },
  );
http2
  .createSecureServer({ key: fs.readFileSync('/tmp/ap-k.pem'), cert: fs.readFileSync('/tmp/ap-c.pem'), allowHTTP1: true }, (q, r) => {
    const h = { 'access-control-allow-origin': '*' };
    if (q.url.startsWith('/stand')) {
      r.writeHead(200, h);
      r.end(JSON.stringify(Z));
      if (q.url.includes('null')) Object.assign(Z, { an: 0, ab: 0, fertig: 0, max: 0, l: [] });
      const m = q.url.match(/lat=(\d+)/),
        w = q.url.match(/weg=(\d)/);
      if (m) lat = +m[1];
      if (w) weg = +w[1];
      return;
    }
    const m = q.url.match(/(\d+)\/(\d+)\/(\d+)\.png/);
    if (!m || weg) {
      r.writeHead(weg ? 503 : 404, h);
      return r.end();
    }
    Z.an++;
    Z.gleich++;
    Z.max = Math.max(Z.max, Z.gleich);
    Z.l.push(m.slice(1, 4).join('/'));
    let zu = 0;
    const t = setTimeout(() => {
      r.writeHead(200, { ...h, 'content-type': 'image/png', 'cache-control': 'max-age=600' });
      r.end(B[(+m[1] * 7 + +m[2] * 31 + +m[3] * 17) % B.length]);
    }, lat);
    r.on('finish', () => {
      zu = 1;
      Z.fertig++;
    });
    r.on('close', () => {
      Z.gleich--;
      if (!zu) {
        Z.ab++;
        clearTimeout(t);
      }
    });
  })
  .listen(+P, '127.0.0.1', () => console.log('bereit'));
