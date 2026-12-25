/* The games carousel at the bottom of the web sign-in page (Bryant, Dec 24: "at the bottom of that page ... a little carousel. Games").
   index.html loads this file only once the sign-in form is showing, so it never holds up the form, and signed-in students and the
   iPhone app never load it. Every picture is drawn here in the look of the game itself; the dragon is the app's own note character. */
(function(){
  const gate = document.getElementById('opaGate'); if (!gate || document.getElementById('gateGames')) return;
  const NAVY = '#1b1f4b', GOLD = '#f6c768';
  const css = document.createElement('style');
  css.textContent = `
#opaGate{grid-template-columns:minmax(0,1fr);overscroll-behavior:contain}
.gg{justify-self:stretch;min-width:0;margin:44px -24px 0;text-align:center}
.gg-k{margin:0;font-weight:700;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#f5c542}
.gg h2{margin:8px 24px 22px;font:600 34px/1.08 "Cormorant Garamond",Georgia,serif;color:#fff;text-wrap:balance}
.gg-t{overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scroll-padding-inline:24px;scrollbar-width:none;outline-offset:-3px}
.gg-t::-webkit-scrollbar{display:none}
.gg-t:focus-visible{outline:3px solid #fff}
.gg ul{list-style:none;display:flex;gap:16px;width:max-content;margin:0 auto;padding:2px 24px 6px}
.gg li{flex:none;width:260px;height:366px;scroll-snap-align:start;display:flex;flex-direction:column;border-radius:28px;overflow:hidden;text-align:left;background:radial-gradient(120% 78% at 50% 100%,color-mix(in srgb,var(--c) 58%,#15162a),color-mix(in srgb,var(--c) 20%,#15162a) 82%);background-color:#23243c;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 38%,transparent)}
.gg-w{flex:1;padding:24px 24px 0}
.gg li small{display:block;font-weight:700;font-size:11px;letter-spacing:.13em;text-transform:uppercase;color:var(--c)}
.gg h3{margin:8px 0 6px;font:600 30px/1.04 "Cormorant Garamond",Georgia,serif;color:#fff}
.gg li p{margin:0;font-weight:500;font-size:15px;line-height:1.35;color:#e8e8f1}
.gg li svg{display:block;flex:none;width:260px;height:208px}
.gg-n{display:none;justify-content:center;gap:16px;margin-top:18px}
.gg-n button{width:50px;height:50px;padding:0;border-radius:50%;border:1.5px solid #e5c88a;background:#17182c;color:#ffe39a;cursor:pointer;display:grid;place-items:center}
.gg-n button:hover:not(:disabled){background:#f5c542;color:#0f1020}
.gg-n button:disabled{opacity:.35;cursor:default}
.gg-n svg{width:22px;height:22px}
@media (hover:hover) and (pointer:fine){.gg-n{display:flex}}
@media (min-width:700px){.gg{margin-top:60px}.gg h2{font-size:42px}.gg ul{gap:20px}}`;
  document.head.append(css);

  // ----- the pieces the pictures are made of: tiles, round letters, keys, notes and paper, as they look in the games -----
  const txt = (x, y, t, s, f, extra) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f || NAVY}" text-anchor="middle" ${extra || ''}>${t}</text>`;
  // a plain shadow, not a blur: fifty blurs would make the row heavy to draw on a phone
  const under = (x, y, w, h, r) => `<g fill="#000" opacity=".16"><rect x="${x - 1}" y="${y + 3}" width="${w + 2}" height="${h + 1}" rx="${r}"/><rect x="${x + 1}" y="${y + 5}" width="${w - 2}" height="${h + 1}" rx="${r}"/></g>`;
  const tile = (x, y, w, h, t, o = {}) => `<g${o.r ? ` transform="rotate(${o.r} ${x + w / 2} ${y + h / 2})"` : ''}>${under(x, y, w, h, o.rx || 11)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 11}" fill="url(#${o.ok ? 'ggOk' : 'ggTile'})"/>${t ? txt(x + w / 2, y + h / 2 + (o.s || 24) * 0.36, t, o.s || 24) : ''}${o.in || ''}</g>`;
  const gap = (x, y, w, h, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 11}" fill="#0c0d1a" fill-opacity=".45" stroke="var(--c)" stroke-width="2.6" stroke-dasharray="7 5"/>`;
  const disc = (x, y, t, r = 21) => `${under(x - r, y - r, 2 * r, 2 * r, r)}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#ggTile)"/>${txt(x, y + r * 0.4, t, r * 1.1)}`;
  const paper = (x, y, w, h) => `${under(x, y, w, h, 16)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fbfaf6"/>`;
  // a note: q quarter, h half; x, y is the middle of its head
  const note = (k, x, y, s = 1, c = NAVY) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="8.6" ry="6.3" transform="rotate(-20)" ${k === 'h' ? `fill="none" stroke="${c}" stroke-width="3.2"` : `fill="${c}"`}/><path d="M7.700 -2V-44" stroke="${c}" stroke-width="2.6"/></g>`;
  const star = (x, y, R) => { let p = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * 0.46 : R; p += (x + Math.cos(a) * q).toFixed(1) + ',' + (y + Math.sin(a) * q).toFixed(1) + ' '; } return `<polygon points="${p}" fill="#e79a2f" stroke="#e79a2f" stroke-width="2" stroke-linejoin="round"/>`; };
  // white keys from C, running off the bottom of the card; on: { key number: what sits on it }
  const keys = (y, n, on = {}, lit) => {
    const w = 232 / n, h = 208 - y + 14; let s = `<rect x="8" y="${y - 6}" width="244" height="${h + 14}" rx="14" fill="#0b0c12"/>`;
    for (let i = 0; i < n; i++) s += `<rect x="${(14 + i * w + 1).toFixed(1)}" y="${y}" width="${(w - 2).toFixed(1)}" height="${h}" rx="6" fill="${i === lit ? GOLD : 'url(#ggKey)'}"/>`;
    for (let i = 0; i < n - 1; i++) if (![2, 6].includes(i % 7)) s += `<rect x="${(14 + (i + 1) * w - w * 0.3).toFixed(1)}" y="${y}" width="${(w * 0.6).toFixed(1)}" height="${(h * 0.56).toFixed(1)}" rx="4" fill="url(#ggBlk)"/>`;
    for (const i in on) { const x = 14 + (+i + 0.5) * w; s += `<circle cx="${x}" cy="190" r="${Math.min(13, w * 0.38)}" fill="var(--c)"/>${txt(x, 195.300, on[i], 15, '#14151d')}`; }
    return s;
  };
  const staff = (x, w, y, sp) => { let s = ''; for (let i = 0; i < 5; i++) s += `<path d="M${x} ${y - i * sp}h${w}" stroke="${NAVY}" stroke-width="1.7"/>`; return s + `<text x="${x + 5}" y="${y - sp}" font-family="OPA Music" font-weight="400" font-size="${4 * sp}" fill="${NAVY}">\ue050</text>`; };
  const four = (x, y) => `<g font-family="Georgia,serif" font-weight="700">${txt(x, y, 4, 24)}${txt(x, y + 20, 4, 24)}</g>`;
  // the hand from Which Finger?, seen the way players see their own right hand on the keys
  const hand = () => {
    const F = [[78, 206, 26, 146, 35], [82, 150, 66, 52, 33], [112, 142, 110, 30, 34], [142, 148, 154, 50, 32], [166, 166, 194, 94, 28]];
    const palm = 'M64 152C62 128 84 122 112 124c32-2 60 10 68 34 6 38-2 68-12 98v60H84v-60c-6-20-28-38-32-60-2-18 8-24 12-44Z';
    const ln = (f, w, c) => `<path d="M${f[0]} ${f[1]}L${f[2]} ${f[3]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    return F.map(f => ln(f, f[4] + 7, '#5c3820')).join('') + `<path d="${palm}" fill="#5c3820" stroke="#5c3820" stroke-width="7" stroke-linejoin="round"/><path d="${palm}" fill="#c28b5e"/>` +
      F.map(f => { const a = Math.atan2(f[3] - f[1], f[2] - f[0]) * 180 / Math.PI + 90, w = f[4]; return ln(f, w, '#c28b5e') + `<rect x="${f[2] - w * 0.27}" y="${f[3] - w * 0.3}" width="${w * 0.54}" height="${w * 0.62}" rx="${w * 0.25}" fill="#f0cdae" opacity=".85" transform="rotate(${a.toFixed(1)} ${f[2]} ${f[3]})"/>`; }).join('') +
      '<path d="M88 176c12-8 24-8 32-2M128 172c10-4 20 0 26 8" stroke="#935f3b" stroke-width="3" stroke-linecap="round" fill="none"/>';
  };

  // ----- the games, from the first lesson up: color, where it lives in the app, its name, what the player gets, its picture -----
  const G = [
    ['#f0a860', 'Warm-Up Zone', 'Finger Numbers', 'Finish the pattern, then play it.',
      tile(20, 14, 48, 62, 1) + tile(76, 14, 48, 62, 2) + tile(132, 14, 48, 62, 3) + gap(188, 14, 48, 62) + keys(112, 7, { 0: 1, 1: 2, 2: 3, 3: 4 })],
    ['#e88ab0', 'Warm-Up Zone', 'Which Finger?', 'Know every finger by its number.',
      `<g transform="translate(47 38) scale(.74)">${hand()}<circle cx="110" cy="30" r="28" fill="none" stroke="var(--c)" stroke-width="6"/></g>` + tile(176, 8, 48, 48, '3', { r: 8 })],
    ['#5fd0d8', 'Warm-Up Zone', 'Musical Alphabet', 'Put the letters in order.',
      tile(20, 12, 48, 58, 'C') + tile(76, 12, 48, 58, 'D') + tile(132, 12, 48, 58, 'E') + gap(188, 12, 48, 58) + disc(206, 98, 'F') + disc(62, 108, 'G') + disc(130, 104, 'A') + keys(152, 7)],
    ['#c58cf0', 'Warm-Up Zone', 'Fill the Measure', 'Fit every note to the beat.',
      paper(16, 16, 228, 112) + four(38, 66) + `<rect x="58" y="28" width="42" height="88" rx="10" fill="#d6f2de"/><rect x="104" y="28" width="84" height="88" rx="10" fill="#d6f2de"/><rect x="193" y="29" width="42" height="86" rx="10" fill="#efecf8" stroke="#b9a5e6" stroke-width="2.4" stroke-dasharray="6 5"/>` + note('q', 76, 92, 1.1) + note('h', 143, 92, 1.1) +
      tile(40, 138, 46, 60, '', { in: note('h', 61, 184, 0.78) }) + tile(100, 138, 46, 60, '', { in: note('h', 121, 184, 0.78) }) + tile(180, 112, 54, 74, '', { r: 7, in: note('q', 204, 168, 1) })],
    ['#b9d65a', 'Warm-Up Zone', 'Add the Beats', 'Know how long every note lasts.',
      paper(16, 34, 228, 128) + note('q', 50, 114, 1.35) + txt(88, 108, '+', 30) + note('h', 122, 114, 1.35) + txt(160, 107, '=', 30) + tile(178, 68, 52, 62, 3, { ok: 1, s: 30 }) + txt(50, 148, 1, 16, '#5d7c14') + txt(122, 148, 2, 16, '#5d7c14')],
    ['#62c27e', 'Warm-Up Zone', 'Compose a Tune', 'Write your own melody and hear it.',
      [[14, 122, 'C'], [62, 92, 'E'], [110, 32, 'A'], [158, 62, 'G'], [206, 92, '']].map(([x, y, l]) => `<rect x="${x + 5}" y="${y + 34}" width="32" height="200" rx="8" fill="var(--c)" opacity="${l ? 0.42 : 0.16}"/>` + (l ? tile(x, y, 42, 54, l) : gap(x, y, 42, 54))).join('')],
    ['#62b8f0', 'Warm-Up Zone', 'Lines and Spaces', 'Find your way around the staff.',
      paper(16, 16, 228, 160) + staff(28, 204, 142, 23) + '<circle cx="114" cy="142" r="10.500" fill="#2f8fd0"/><circle cx="170" cy="119" r="10.500" fill="#2f8fd0"/>' + star(142, 131, 10.5) + star(198, 108, 10.5)],
    ['#f07fb0', 'Warm-Up Zone', 'Name the Key', 'See a key and know its name.',
      ['C', 'D', 'E', 'F'].map((l, i) => tile(20 + i * 57, 16, 48, 48, l, { ok: l === 'E' })).join('') + keys(94, 7, { 2: '' }, 2)],
    ['#5fd0d8', 'Rhythm', 'Hear the Rhythm', 'Hear it, then name it.',
      paper(16, 14, 228, 82) + '<path d="M56 66h176" stroke="' + NAVY + '" stroke-width="1.600"/>' + four(38, 62) + note('q', 80, 66, 0.92) + txt(130, 58, '?', 26, '#8a55c8') + txt(172, 58, '?', 26, '#b9b1d6') + txt(212, 58, '?', 26, '#b9b1d6') +
      tile(28, 112, 96, 80, '', { rx: 16, in: note('q', 72, 160, 0.9) + txt(76, 184, 'Beet', 14, '#7a3fb0', 'font-style="italic"') }) + tile(136, 112, 96, 80, '', { rx: 16, in: note('h', 180, 160, 0.9) + txt(184, 184, 'Lemon', 14, '#7a3fb0', 'font-style="italic"') })],
    ['#f0a860', 'Rhythm', 'Tap the Rhythm', 'Lock in with the beat.',
      paper(16, 14, 228, 76) + '<path d="M56 62h176" stroke="' + NAVY + '" stroke-width="1.600"/>' + four(38, 58) + note('q', 80, 62, 0.92) + note('q', 122, 62, 0.92, '#c2571a') + note('h', 164, 62, 0.92) +
      '<rect x="28" y="106" width="204" height="118" rx="24" fill="url(#ggPad)" stroke="#fff" stroke-opacity=".22"/><g fill="none" stroke="#fff"><circle cx="130" cy="157" r="28" stroke-width="3" opacity=".9"/><circle cx="130" cy="157" r="42" stroke-width="2" opacity=".45"/></g>' + txt(130, 163, 'Tap', 17, '#fff')],
    ['#9aa5ff', 'Ear Training', 'Play It Back', 'Hear a tune, then play it in every key.',
      ['Do', 'Re', 'Mi'].map((l, i) => disc(44 + i * 57, 40, l, 24)).join('') + `<circle cx="215" cy="40" r="23" fill="#0c0d1a" fill-opacity=".45" stroke="var(--c)" stroke-width="2.600" stroke-dasharray="7 5"/>${txt(215, 49, '?', 25, '#fff')}` + keys(92, 7, { 0: '', 1: '', 2: '' })],
    ['#e8a0f0', 'Note Reading', 'Note Characters', 'Meet a friend for every note you read.',
      paper(16, 16, 228, 170) + staff(28, 116, 134, 19) + `<ellipse cx="118" cy="77" rx="11.500" ry="8.600" transform="rotate(-20 118 77)" fill="${NAVY}"/><path d="M107.500 79v54" stroke="${NAVY}" stroke-width="2.800"/>` + '<image href="characters/d5-dragon.svg" x="150" y="46" width="84" height="84"/>' + txt(192, 156, 'D', 24)]
  ];

  const s = document.createElement('section'); s.id = 'gateGames'; s.className = 'gg'; s.setAttribute('aria-labelledby', 'ggT');
  s.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="ggTile" x2="0" y2="1"><stop stop-color="#fffdf8"/><stop offset="1" stop-color="#ebe3d1"/></linearGradient><linearGradient id="ggOk" x2="0" y2="1"><stop stop-color="#9be8b2"/><stop offset="1" stop-color="#5cc07a"/></linearGradient>
<linearGradient id="ggKey" x2="0" y2="1"><stop stop-color="#e9e6df"/><stop offset=".12" stop-color="#fffdf8"/><stop offset="1" stop-color="#f1ebdd"/></linearGradient><linearGradient id="ggBlk" x2="0" y2="1"><stop stop-color="#34374a"/><stop offset="1" stop-color="#12131b"/></linearGradient><linearGradient id="ggPad" x2="1" y2="1"><stop stop-color="#5b4a96"/><stop offset="1" stop-color="#2f5a72"/></linearGradient>
</defs></svg>
<p class="gg-k">Games</p><h2 id="ggT">Play your way to the next level</h2>
<div class="gg-t" tabindex="0" role="region" aria-label="Games, swipe to see more"><ul role="list">${G.map(g => `<li style="--c:${g[0]}"><div class="gg-w"><small>${g[1]}</small><h3>${g[2]}</h3><p>${g[3]}</p></div><svg viewBox="0 0 260 208" aria-hidden="true" font-family="Montserrat,system-ui,sans-serif" font-weight="800">${g[4]}</svg></li>`).join('')}</ul></div>
<div class="gg-n"><button type="button" aria-label="Games before these"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" aria-label="More games"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
  gate.append(s);

  // the arrows move by as many whole cards as fit, and go quiet at either end
  const t = s.querySelector('.gg-t'), [back, next] = s.querySelectorAll('.gg-n button'), li = t.querySelectorAll('li');
  const step = d => { const w = li[1].offsetLeft - li[0].offsetLeft; t.scrollBy({ left: d * w * Math.max(1, Math.floor((t.clientWidth - 48) / w)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const ends = () => { back.disabled = t.scrollLeft < 8; next.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8; };
  back.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  t.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
})();
