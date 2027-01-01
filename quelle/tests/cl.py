from ka import *
with sync_playwright() as p:
    b,g,er=run(p);g.context.add_init_script("window.claude=window.claude||{}");g.reload();g.wait_for_timeout(1500);ev=g.evaluate
    ev("A.free({dataset:{v:'Laufen'}})");g.wait_for_timeout(900);print(ev("[kLive.an,trk.auf(),$('t-m').textContent]"));g.screenshot(path=BILD+'cl.png')
    ev("L=null");g.click('#trk [data-t=pause]');g.click('#trk [data-t=ende]');g.wait_for_timeout(400);print(ev("[view,L&&L.dur,L&&L.sport]"));print(er);b.close()
