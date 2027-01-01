// Athletes Place: Bilder direkt aus der Galerie. Profilbild und Titelbild werden danach nur noch zurechtgeschoben
P.watch ??= 'M8 7V3h8v4M8 17v4h8v-4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 10v2l1.500 1';
const klein = (c, w, h, mx) => {
  const o = mkC(w, h),
    k = Math.max(w / c.width, h / c.height),
    x = o.getContext('2d');
  x.drawImage(c, (w - c.width * k) / 2, (h - c.height * k) / 2, c.width * k, c.height * k);
  let q = 0.84,
    d = o.toDataURL('image/jpeg', q);
  while (d.length > mx && q > 0.35) d = o.toDataURL('image/jpeg', (q -= 0.1));
  return d;
};
document.addEventListener('change', async e => {
  const t = e.target,
    f = t.files?.[0];
  if (!f) return;
  if (t.id == 'g-pic' || t.id == 'g-cov') {
    const pic = t.id == 'g-pic';
    t.value = '';
    if (view == 'profil') readP();
    const r = await Studio.open(f, pic ? '1' : '0.8');
    if (!r?.c) return;
    if (pic) S.pic = klein(r.c, 240, 240, 40000);
    else S.cover = klein(r.c, 720, 900, 90000);
    if (!saveS()) return;
    sync();
    closeS();
    same();
    return say(pic ? 'Profilbild gespeichert.' : 'Titelbild gespeichert.');
  }
  if (t.dataset.fuer) {
    const z = $(t.dataset.fuer);
    if (!z) return;
    try {
      const d = new DataTransfer();
      d.items.add(f);
      z.files = d.files;
    } catch (x) {
      return say('Die Aufnahme konnte nicht übernommen werden. Wähle sie aus der Galerie.');
    }
    t.value = '';
    z.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  const l = t.closest('.ff'),
    s = l?.querySelector('span');
  if (s) {
    l.classList.add('da');
    s.textContent =
      t.files.length > 1 ? t.files.length + ' ausgewählt' : t.id == 'r-file' ? 'Aufzeichnung ausgewählt' : 'Ausgewählt';
  }
});
