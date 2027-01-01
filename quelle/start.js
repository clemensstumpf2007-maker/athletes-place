// athletesplace Pro: Start, wenn alle Teile geladen sind.
window.claude?.hot?.snapshot?.(() => ({ L, E, view, ext: { ...ext, bars: 0, line: 0, meals: 0 } }));
if (window.claude?.hot?.ready) claude.hot.ready(boot);
else if (window.claude) boot(window.claude.hot?.data);
// Eigene Aufgabe, damit der Browser nach dem Lesen des Programms kurz Luft holt
else setTimeout(boot);
