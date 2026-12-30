// The Path of Songs: a PDF of the song on the screen, made on the student's own device (Bryant, Dec 28: "create a PDF download of
// each of the songs ... it should be a clickable download. In the app, maybe like under options"). The music is the app's own drawing
// (sgStaff, or fsMusic for the black key songs), set again for a sheet of paper and written as lines and shapes, so it prints sharp.
// Nothing is loaded from anywhere: the letters are the fonts every PDF reader has, and the music signs are the outlines below, from the
// app's music font (SIL Open Font License, fonts/OPA-Music-LICENSE.txt).
(() => {
const SIGN = {
  'e050': '376 415 m 374 427 376 428 382 434 c 398 449 419 470 438 491 c 522 583 572 702 572 815 c 572 902 548 988 507 1048 c 492 1070 466 1098 455 1098 c 441 1098 410 1072 390 1050 c 316 968 292 843 292 739 c 292 681 299 616 306 575 c 308 563 309 561 297 551 c 233 498 164 437 112 373 c 43 287 0 194 0 87 c 0 -87 119 -252 364 -252 c 387 -252 413 -250 433 -246 c 444 -244 446 -243 448 -255 c 460 -322 475 -409 475 -456 c 475 -604 375 -622 316 -622 c 262 -622 236 -606 236 -593 c 236 -586 245 -583 268 -576 c 299 -567 335 -540 335 -482 c 335 -427 300 -380 239 -380 c 172 -380 132 -433 132 -495 c 132 -560 171 -658 322 -658 c 389 -658 519 -628 519 -458 c 519 -401 501 -306 490 -244 c 488 -232 489 -233 503 -227 c 604 -187 671 -102 671 11 c 671 139 577 252 430 252 c 404 252 404 252 401 270 c h 470 943 m 503 943 530 916 530 861 c 530 792 497 728 419 650 c 403 634 379 611 356 591 c 349 585 345 586 343 599 c 339 625 337 659 337 691 c 337 847 409 943 470 943 c h 361 262 m 364 243 364 244 346 238 c 258 208 201 129 201 44 c 201 -46 248 -110 316 -133 c 324 -136 336 -139 343 -139 c 351 -139 355 -134 355 -128 c 355 -121 347 -118 340 -115 c 298 -97 268 -54 268 -8 c 268 49 307 92 368 109 c 384 113 386 112 388 101 c 438 -197 l 440 -208 439 -208 424 -211 c 408 -214 388 -216 368 -216 c 193 -216 80 -119 80 20 c 80 79 90 158 173 252 c 233 319 279 356 326 394 c 336 402 338 401 340 390 c h 430 103 m 428 115 429 118 441 117 c 522 110 589 42 589 -46 c 589 -109 551 -160 495 -188 c 483 -194 481 -194 479 -182 c h',
  'e062': '252 262 m 78 262 0 135 0 39 c 0 -41 42 -110 123 -110 c 186 -110 229 -66 229 -4 c 229 60 182 100 133 100 c 106 100 96 93 83 93 c 70 93 67 101 67 111 c 67 151 127 224 229 224 c 335 224 381 120 381 -37 c 381 -140 359 -260 297 -356 c 237 -449 134 -534 10 -605 c 1 -610 -5 -615 -5 -623 c -5 -629 -1 -635 8 -635 c 13 -635 19 -633 25 -630 c 158 -565 286 -489 392 -375 c 479 -281 531 -159 531 -28 c 531 146 425 262 252 262 c h 629 180 m 598 180 574 156 574 125 c 574 94 598 70 629 70 c 660 70 684 94 684 125 c 684 156 660 180 629 180 c h 630 -71 m 599 -71 576 -94 576 -125 c 576 -156 599 -179 630 -179 c 661 -179 684 -156 684 -125 c 684 -94 661 -71 630 -71 c h',
  'e0a2': '216 125 m 83 125 0 70 0 2 c 0 -65 57 -125 206 -125 c 370 -125 422 -68 422 2 c 422 73 309 125 216 125 c h 111 63 m 122 98 159 103 190 103 c 259 103 314 29 314 -31 c 314 -38 313 -44 312 -50 c 307 -75 293 -92 268 -98 c 258 -101 247 -102 237 -102 c 228 -102 220 -101 211 -98 c 194 -93 178 -84 164 -72 c 156 -65 149 -58 143 -50 c 123 -27 108 7 108 39 c 108 47 109 55 111 63 c h',
  'e0a3': '97 -125 m 262 -125 295 9 295 42 c 295 93 254 125 196 125 c 47 125 0 10 0 -42 c 0 -95 42 -125 97 -125 c h 173 -46 m 128 -76 97 -87 75 -87 c 54 -87 42 -76 35 -64 c 32 -58 29 -51 29 -44 c 29 -22 51 5 120 45 c 170 74 201 84 221 84 c 240 84 251 75 258 63 c 261 57 264 51 264 44 c 264 24 243 0 173 -46 c h',
  'e0a4': '97 -125 m 186 -125 295 -43 295 42 c 295 93 255 125 198 125 c 88 125 0 44 0 -42 c 0 -94 43 -125 97 -125 c h',
  'e240': '238 -790 m 238 -790 264 -695 264 -617 c 264 -492 212 -374 149 -274 c 98 -195 56 -109 40 -13 c 37 3 29 9 19 9 c 8 9 0 6 0 -6 c 0 -245 l 66 -257 161 -393 197 -478 c 212 -512 221 -569 221 -628 c 221 -673 214 -720 197 -765 c 195 -771 194 -776 194 -780 c 194 -796 204 -805 210 -809 c 211 -810 213 -810 215 -810 c 222 -810 234 -804 238 -790 c h',
  'e241': '240 760 m 254 718 261 668 261 623 c 261 564 236 480 221 446 c 184 362 134 281 0 236 c 0 1 l 0 -9 8 -14 16 -14 c 25 -14 38 -8 40 8 c 57 103 131 190 182 269 c 245 368 306 487 306 612 c 306 690 286 761 278 793 c 275 804 269 808 262 808 c 250 808 237 796 237 777 c 237 772 238 766 240 760 c h',
  'e242': '272 -796 m 276 -791 279 -734 279 -686 c 279 -664 l 279 -622 268 -581 250 -544 c 250 -541 249 -539 249 -535 c 249 -533 249 -531 250 -528 c 253 -522 275 -462 275 -401 c 275 -388 274 -377 272 -365 c 262 -297 236 -269 164 -191 c 110 -133 54 -117 37 -11 c 35 0 23 2 17 2 c 11 2 0 -1 0 -8 c 0 -396 l 5 -396 l 67 -398 138 -400 207 -540 c 230 -588 239 -637 239 -689 c 239 -718 236 -748 231 -778 c 230 -782 230 -784 230 -787 c 230 -801 237 -809 244 -811 c 247 -812 249 -813 252 -813 c 259 -813 266 -809 272 -796 c h 209 -459 m 193 -434 176 -414 155 -390 c 108 -336 62 -312 41 -230 c 40 -229 40 -228 40 -227 c 40 -223 46 -217 54 -217 c 62 -217 l 123 -217 177 -273 210 -322 c 228 -348 237 -379 237 -411 c 237 -418 237 -424 236 -431 c 234 -439 234 -449 229 -457 c 228 -460 221 -463 216 -463 c 213 -463 211 -462 209 -459 c h',
  'e243': '240 786 m 246 754 249 720 249 687 c 249 634 240 581 217 533 c 148 393 67 390 5 388 c 0 388 l 0 1 l 0 -4 7 -9 17 -9 c 24 -9 35 -7 37 4 c 61 158 258 201 282 358 c 284 369 285 381 285 394 c 285 455 263 515 260 521 c 259 523 259 525 259 528 c 259 532 260 534 260 537 c 282 583 291 637 291 691 c 291 725 287 759 281 790 c 276 813 269 812 257 812 c 245 811 237 803 240 786 c h 226 456 m 231 456 238 453 239 449 c 244 442 244 432 246 424 c 247 417 247 410 247 404 c 247 371 238 341 220 315 c 187 266 123 210 62 210 c 54 210 l 46 210 40 215 40 220 c 40 221 40 222 41 223 c 62 305 118 328 165 383 c 186 406 203 426 219 452 c 221 455 223 456 226 456 c h',
  'e260': '12 -170 m 15 -174 18 -175 21 -175 c 24 -175 27 -173 27 -173 c 57 -156 81 -129 106 -112 c 195 -50 226 11 226 57 c 226 114 182 150 136 153 c 129 153 122 152 115 150 c 104 147 92 143 81 136 c 75 131 64 122 59 122 c 57 122 56 122 54 123 c 47 126 43 133 43 140 c 44 162 50 402 50 422 c 50 433 41 439 31 439 c 17 439 1 429 0 411 c 0 411 4 -160 12 -170 c h 47 -81 m 47 -81 44 -21 44 19 c 44 35 45 47 46 51 c 50 63 76 85 90 93 c 99 98 108 100 116 100 c 126 100 135 96 141 89 c 151 78 157 61 157 42 c 157 24 152 3 140 -18 c 127 -42 98 -74 68 -93 c 64 -95 61 -96 58 -96 c 49 -96 47 -86 47 -81 c h',
  'e261': '141 181 m 139 181 138 180 137 180 c 137 180 73 157 47 157 c 41 157 37 158 37 162 c 37 329 l 37 336 31 341 25 341 c 12 341 l 5 341 0 336 0 329 c 0 -186 l 0 -192 3 -195 8 -195 c 9 -195 11 -194 12 -194 c 12 -194 14 -194 15 -193 c 29 -187 85 -163 114 -163 c 124 -163 131 -166 131 -174 c 131 -323 l 131 -330 136 -335 143 -335 c 156 -335 l 162 -335 168 -330 168 -323 c 168 179 l 168 184 164 187 160 187 c 159 187 157 187 156 186 c h 37 39 m 37 53 98 79 122 79 c 128 79 131 78 131 74 c 131 -29 l 131 -47 74 -70 49 -70 c 42 -70 37 -68 37 -64 c h',
  'e262': '237 118 m 244 121 249 129 249 135 c 249 206 l 249 211 246 214 242 214 c 240 214 239 214 237 213 c 237 213 217 205 212 204 c 205 204 198 209 198 217 c 198 339 l 198 345 192 350 184 350 c 174 350 168 345 168 339 c 168 209 l 167 199 164 186 155 180 c 143 173 109 159 92 155 c 83 155 80 167 80 175 c 80 295 l 80 301 73 306 66 306 c 56 306 50 301 50 295 c 50 160 l 50 146 44 136 38 133 c 32 130 12 122 12 122 c 5 120 0 112 0 106 c 0 35 l 0 29 3 26 8 26 c 9 26 11 27 12 27 c 12 27 27 33 34 37 c 35 37 36 38 37 38 c 44 38 50 28 50 20 c 50 -79 l 50 -90 45 -99 39 -102 c 33 -104 12 -113 12 -113 c 5 -115 0 -123 0 -129 c 0 -200 l 0 -206 3 -209 8 -209 c 9 -209 11 -208 12 -208 c 12 -208 26 -202 35 -199 c 36 -198 37 -198 38 -198 c 45 -198 50 -209 50 -214 c 50 -337 l 50 -343 56 -348 63 -348 c 73 -348 80 -343 80 -337 c 80 -198 l 80 -185 85 -178 90 -176 c 151 -151 l 152 -151 154 -150 155 -150 c 163 -150 168 -162 168 -168 c 168 -293 l 168 -299 174 -304 181 -304 c 192 -304 198 -299 198 -293 c 198 -151 l 198 -143 202 -131 209 -128 c 216 -125 237 -117 237 -117 c 244 -114 249 -106 249 -100 c 249 -29 l 249 -24 246 -21 242 -21 c 240 -21 239 -21 237 -22 c 211 -32 l 205 -32 198 -26 198 -14 c 198 79 l 198 86 203 105 211 108 c h 168 -45 m 162 -65 115 -85 92 -85 c 86 -85 81 -83 80 -80 c 78 -76 77 -54 77 -30 c 77 1 78 36 80 44 c 82 61 128 82 153 82 c 160 82 166 80 168 76 c 170 71 172 46 172 19 c 172 -8 170 -36 168 -45 c h'
};
const PAGE_W = 612, PAGE_H = 792, SIDE = 36, FOOT = 40;
// how wide each letter is, in thousandths of its size: Helvetica Bold, Helvetica and Times Bold, from the space to the ~
const WIDE = {
  H: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584],
  N: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
  T: [250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520]
};
const MORE = { '’': [146, 278], '‘': [145, 278], '“': [147, 500], '”': [148, 500], '–': [150, 556], '…': [133, 1000], '·': [183, 278], 'ß': [223, 611], 'ø': [248, 611], 'Ø': [216, 778], 'æ': [230, 889], 'œ': [156, 944] };
const num = n => String(Math.round(n * 100) / 100);
const plain = c => c.normalize('NFD')[0];
const wideOf = (t, size, f) => [...t].reduce((a, c) => a + (c === '♭' || c === '♯' ? 350 : (MORE[c] || [0, WIDE[f][plain(c).charCodeAt(0) - 32]])[1] || 556), 0) * size / 1000;
const rgb = c => { const m = /^#(..)(..)(..)$/.exec(c || ''); return m ? m.slice(1).map(x => num(parseInt(x, 16) / 255)).join(' ') : '0 0 0'; };
// one page's drawing: y runs down from the top, as on a screen
function Sheet(){
  const o = [], put = (...a) => o.push(a.map(x => typeof x === 'number' ? num(x) : x).join(' ')), at = { fill: '', line: '', wide: '' };
  const S = { o,
    fill: c => { if (at.fill !== c) { at.fill = c; put(rgb(c), 'rg'); } }, line: (c, w) => { if (at.line !== c) { at.line = c; put(rgb(c), 'RG'); } if (at.wide !== w) { at.wide = w; put(w, 'w'); } },
    in: (k, x, y, L) => { put('q ' + k.toFixed(6) + ' 0 0 ' + k.toFixed(6), x, y, 'cm'); if (L) put(L.x, L.y, L.w, L.h, 're W n'); }, out: () => { put('Q'); at.fill = at.line = at.wide = ''; },
    seg: (x1, y1, x2, y2, c, w) => { S.line(c, w); put(x1, y1, 'm', x2, y2, 'l S'); },
    box: (x, y, w, h, c) => { S.fill(c); put(x, y, w, h, 're f'); },
    dot: (x, y, r, c) => { const k = r * .5523; S.fill(c); put(x + r, y, 'm', x + r, y + k, x + k, y + r, x, y + r, 'c', x - k, y + r, x - r, y + k, x - r, y, 'c', x - r, y - k, x - k, y - r, x, y - r, 'c', x + k, y - r, x + r, y - k, x + r, y, 'c f'); },
    sign: (g, x, y, size, c) => { S.fill(c); put('q ' + (size / 1000).toFixed(5) + ' 0 0 ' + (-size / 1000).toFixed(5), x, y, 'cm /' + g + ' Do Q'); },
    // font: H Helvetica Bold, N Helvetica, T Times Bold, I Times Bold Italic; to: start, middle, end
    text: (t, x, y, size, c, font, to) => {
      const f = WIDE[font] ? font : 'T', w = wideOf(t, size, f); x -= to === 'middle' ? w / 2 : to === 'end' ? w : 0; let run = '', x0 = x;
      const send = () => { if (run) { S.fill(c); put('BT /' + font, size, 'Tf 1 0 0 -1', x0, y, 'Tm (' + run + ') Tj ET'); } run = ''; };
      for (const ch of t) { const w = wideOf(ch, size, f), n = ch.charCodeAt(0);
        if (ch === '♭' || ch === '♯') { send(); S.sign(ch === '♭' ? 'e260' : 'e262', x + size * .01, y - size * (ch === '♭' ? .25 : .35), size * (ch === '♭' ? 1.5 : 1), c); x += w; x0 = x; continue; }
        // the few letters outside the plain set are written without their mark, and the mark is drawn (ř in Dvořák)
        const code = MORE[ch] ? MORE[ch][0] : n < 127 || n > 160 && n < 256 ? n : plain(ch).charCodeAt(0) < 127 ? plain(ch).charCodeAt(0) : 63;
        if (code !== n && ch.normalize('NFD')[1] === '\u030c') { const m = x + w * .58, h = y - size * .57; S.line(c, size * .07); put(m - size * .11, h - size * .12, 'm', m, h - size * .02, 'l', m + size * .11, h - size * .12, 'l S'); }
        run += code === 40 || code === 41 || code === 92 ? '\\' + String.fromCharCode(code) : code < 127 ? String.fromCharCode(code) : '\\' + code.toString(8).padStart(3, '0'); x += w; }
      send();
    },
    path: (d, fill, line, w) => {
      const T = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g); let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0; const n = () => Number(T[i++]), to = []; const curve = (a, b, p, q, u, v) => { to.push([a, b, p, q, u, v].map(num).join(' ') + ' c'); x = u; y = v; };
      while (i < T.length) { if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase(), X = r ? x : 0, Y = r ? y : 0; switch (c.toLowerCase()) {
        case 'm': x = X + n(); y = Y + n(); sx = x; sy = y; to.push(num(x) + ' ' + num(y) + ' m'); c = r ? 'l' : 'L'; break;
        case 'l': x = X + n(); y = Y + n(); to.push(num(x) + ' ' + num(y) + ' l'); break;
        case 'h': x = X + n(); to.push(num(x) + ' ' + num(y) + ' l'); break;
        case 'v': y = Y + n(); to.push(num(x) + ' ' + num(y) + ' l'); break;
        case 'q': { const a = X + n(), b = Y + n(), u = X + n(), v = Y + n(); curve(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, u + (a - u) * 2 / 3, v + (b - v) * 2 / 3, u, v); break; }
        case 'c': { const a = X + n(), b = Y + n(), p = X + n(), q = Y + n(), u = X + n(), v = Y + n(); curve(a, b, p, q, u, v); break; }
        case 's': { const p = X + n(), q = Y + n(), u = X + n(), v = Y + n(), l = S.last || [x, y]; curve(2 * x - l[0], 2 * y - l[1], p, q, u, v); break; }
        case 'z': to.push('h'); x = sx; y = sy; break;
        default: throw Error('path ' + c); }
        const L = c.toLowerCase(); if (L === 'c' || L === 's') { const z = to[to.length - 1].split(' ').map(Number); S.last = [z[2], z[3]]; } else S.last = null; }
      if (fill) S.fill(fill); if (line) S.line(line, w); put(to.join(' '), fill && line ? 'B' : line ? 'S' : 'f');
    }
  };
  return S;
}
// the app's drawing, piece by piece, onto the page
function draw(S, svg){
  const box = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + svg + '</svg>', 'image/svg+xml').documentElement;
  if (box.getElementsByTagName('parsererror').length) throw Error('drawing');
  const go = (e, up) => {
    const A = k => e.getAttribute(k), n = k => Number(A(k) || 0), ink = c => c && c !== 'none' ? c : '', fill = A('fill') === 'none' ? '' : A('fill') || up.fill || '#000000';
    if (e.tagName === 'g') { const me = Object.assign({}, up); ['fill', 'font-family', 'font-size', 'font-style', 'text-anchor'].forEach(k => { if (A(k)) me[k] = A(k); }); for (const c of e.children) go(c, me); return; }
    if (e.tagName === 'line') S.seg(n('x1'), n('y1'), n('x2'), n('y2'), A('stroke'), n('stroke-width'));
    else if (e.tagName === 'rect') S.box(n('x'), n('y'), n('width'), n('height'), fill);
    else if (e.tagName === 'circle') S.dot(n('cx'), n('cy'), n('r'), fill);
    else if (e.tagName === 'path') S.path(A('d'), ink(fill), ink(A('stroke')), n('stroke-width') || 1);
    else if (e.tagName === 'text') { const f = A('font-family') || up['font-family'] || '', t = e.textContent, size = Number(A('font-size') || up['font-size']);
      if (f === 'OPA Music') for (const ch of t) { const g = ch.charCodeAt(0).toString(16); if (!SIGN[g]) throw Error('sign ' + g); S.sign(g, n('x'), n('y'), size, fill); }
      else if (t) S.text(t, n('x'), n('y'), size, fill, /Georgia/.test(f) ? ((A('font-style') || up['font-style']) === 'italic' ? 'I' : 'T') : 'H', A('text-anchor') || up['text-anchor']); }
    else throw Error('part ' + e.tagName);
  };
  for (const c of box.children) go(c, {});
}
// the file itself
function file(pages, title){
  const enc = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }, parts = [], at = []; let n = 0;
  const add = s => { const b = enc(s); parts.push(b); n += b.length; }, obj = (i, s) => { at[i] = n; add(i + ' 0 obj\n' + s + '\nendobj\n'); }, stream = (i, d, s) => obj(i, '<<' + d + '/Length ' + s.length + '>>\nstream\n' + s + '\nendstream');
  const G = Object.keys(SIGN), font = (i, b) => obj(i, '<</Type/Font/Subtype/Type1/BaseFont/' + b + '/Encoding/WinAnsiEncoding>>'), first = 8 + G.length;
  add('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Count ' + pages.length + '/Kids[' + pages.map((_, i) => first + i * 2 + ' 0 R').join(' ') + ']>>');
  obj(3, '<</Title<FEFF' + [...title].map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('') + '>/Creator(One Path Away)>>');
  font(4, 'Helvetica-Bold'); font(5, 'Helvetica'); font(6, 'Times-Bold'); font(7, 'Times-BoldItalic');
  G.forEach((g, i) => stream(8 + i, '/Type/XObject/Subtype/Form/BBox[-300 -1200 1200 1500]/Resources<<>>', SIGN[g] + ' f'));
  pages.forEach((S, i) => { obj(first + i * 2, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + PAGE_W + ' ' + PAGE_H + ']/Contents ' + (first + i * 2 + 1) + ' 0 R/Resources<</Font<</H 4 0 R/N 5 0 R/T 6 0 R/I 7 0 R>>/XObject<<' + G.map((g, j) => '/' + g + ' ' + (8 + j) + ' 0 R').join('') + '>>>>>>'); stream(first + i * 2 + 1, '', '1 0 0 -1 0 ' + PAGE_H + ' cm 1 J 1 j\n' + S.o.join('\n')); });
  const x = n, N = first + pages.length * 2; add('xref\n0 ' + N + '\n0000000000 65535 f \n' + Array.from({ length: N - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size ' + N + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF');
  const out = new Uint8Array(n); let p = 0; parts.forEach(b => { out.set(b, p); p += b.length; }); return out;
}
// which lines go on which sheet; the last sheet never holds a single short line when the one before can share
function split(I){
  const k = (PAGE_W - 2 * SIDE) / I.W, all = [[]]; let room = PAGE_H - FOOT - 12 - 90; I.lines.forEach(L => { const now = all[all.length - 1], used = now.reduce((a, q) => a + q.h * k, 0); if (now.length && used + L.h * k > room) { all.push([L]); room = PAGE_H - FOOT - 12 - 34; } else now.push(L); });
  const z = all.length - 1; if (z > 0 && all[z].length === 1 && all[z - 1].length > 2) all[z].unshift(all[z - 1].pop()); return all;
}
// a song: its name, where it comes from and its key on top, then the music, a line after a line, on as many sheets as it needs
function sheets(I){
  const pages = [], wide = PAGE_W - 2 * SIDE, ink = '#1b1f4b', soft = '#5b6080', k = wide / I.W; let S, y;
  const page = top => { S = Sheet(); pages.push(S); y = top; };
  page(0); let size = 25; while (wideOf(I.t, size, 'T') > wide) size -= 1; S.text(I.t, PAGE_W / 2, 58, size, ink, 'T', 'middle');
  S.text(I.left, SIDE, 80, 10, soft, 'N'); if (I.right) S.text(I.right, PAGE_W - SIDE, 80, 10, soft, 'N', 'end'); y = 90;
  const all = split(I);
  all.forEach((Ls, i) => {
    if (i) page(34); const free = PAGE_H - FOOT - 12 - y - Ls.reduce((a, q) => a + q.h * k, 0), gap = Math.min(i === all.length - 1 && all.length > 1 ? 14 : 20, free / Math.max(1, Ls.length));
    Ls.forEach(L => { S.in(k, SIDE - I.x * k, y - L.y * k, L.w && L); draw(S, L.svg); S.out(); y += L.h * k + gap; });
    S.text('One Path Away', SIDE, PAGE_H - 26, 9, soft, 'H'); S.text('app.durhammusicacademy.com', PAGE_W / 2, PAGE_H - 26, 9, soft, 'N', 'middle'); if (all.length > 1) S.text((i + 1) + ' of ' + all.length, PAGE_W - SIDE, PAGE_H - 26, 9, soft, 'N', 'end');
  });
  return pages;
}
// The song on the screen, in the key on the screen, both hands. The page itself is left as it is.
function song(){
  const keep = Object.assign({}, SONGS), S = sgSong(), B = SG_BOOKS[SONGS.book], lv = Number(sgLv(B)) || 1;
  const set = W => { Object.assign(SONGS, { hand: '', part: null, id: '', run: null, done: null, lay: null }); const d = sgStaff(Math.round(1.3 * W)), key = sgPretty(sgNames(S)[SONGS.pc]) + (S.minor ? ' minor' : ' major');
    return { t: S.t, key, left: sgSec(B) + '  ·  ' + key, right: S.from + (sgHow(S, B) ? '  ·  ' + sgHow(S, B) : ''), W: d.W + 2, x: 0, lines: d.parts.map((svg, i) => ({ svg, y: d.sizes[i].y, h: d.sizes[i].h + 12 })) }; };
  // big for a beginner, a little smaller for a longer piece, and smaller still when that saves a sheet of a short one
  try { const W = lv < 2 ? 760 : lv < 4 ? 860 : 940, a = set(W), n = split(a).length; if (n > 1 && n < 4) for (const w of [W + 70, W + 140, 1080]) { const b = set(w); if (split(b).length < n) return b; } return a;
  } finally { Object.keys(SONGS).forEach(q => { if (!(q in keep)) delete SONGS[q]; }); Object.assign(SONGS, keep); }
}
// a black key song from Milestone 1A, which has a page of its own
function black(){
  const keep = Object.assign({}, FS), B = SG_BOOKS.find(b => b.fs);
  try { Object.assign(FS, { hand: 'both', part: null, run: null, shown: null }); const set = w => { const d = fsMusic(w); return { t: FS_SONGS[FS.lv].t, key: 'black keys', left: sgSec(B) + '  ·  Black keys', right: 'Both hands', W: d.W, x: d.x, lines: Array.from({ length: d.rows }, (_, q) => ({ svg: d.svg, x: d.x, w: d.W, y: d.y + q * d.rowH, h: d.rowH + 4 })) }; }, a = set(988), b = split(a).length > 1 && set(1290); return b && split(b).length < split(a).length ? b : a;
  } finally { Object.assign(FS, keep); }
}
// (plain letters in the file's name, because some browsers drop a name with others in it)
window.songPdf = kind => { const I = kind === 'fs' ? black() : song(), pages = sheets(I); return { name: (I.t + ', ' + I.key).replace(/♭/g, ' flat').replace(/♯/g, ' sharp').replace(/[\\/:*?"<>|]/g, '').replace(/’/g, "'").replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/æ/g, 'ae').normalize('NFD').replace(/[^ -~]/g, '') + '.pdf', bytes: file(pages, I.t), pages: pages.length }; };
// Inside the phone app a page can't save a file by itself, so the phone's own Share sheet opens (Save to Files, Print, Mail).
window.songPdfSave = async (kind, b) => {
  const say = t => { b.textContent = t; clearTimeout(b.T); b.T = setTimeout(() => { b.textContent = 'Download PDF'; }, 6000); };
  try {
    const p = songPdf(kind), f = new File([p.bytes], p.name, { type: 'application/pdf' });
    if (window.opaInApp && opaInApp()) { if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (!e || e.name !== 'AbortError') say('Open the app in Safari to download'); } } else say('Open the app in Safari to download'); return; }
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = p.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); say('PDF downloaded');
  } catch (e) { say('That didn’t work. Try again'); }
};
})();
