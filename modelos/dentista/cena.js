(function () {
  'use strict';
  var X = M3, M = X.M, mix = X.mix, sv = X.sv, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, cel = matchMedia('(max-width:760px)');
  var NOME = ['Incisivo central', 'Incisivo lateral', 'Canino', 'Primeiro pré-molar', 'Segundo pré-molar', 'Primeiro molar', 'Segundo molar', 'Siso'];
  var ESM = X.cor('#f6f2e9'), COLO = [1, .93, .8], GENG = X.cor('#3d62ff'), DOR = X.cor('#ff5b3a'), CIMA = Dentes.arcada(true), BAIXO = Dentes.arcada(false);
  function ondas(v, alvo, dt, f) { return v + (alvo - v) * (1 - Math.exp(-dt * (f || 7))); }

  /* ======== a arcada do alto: abrir a boca, girar, tocar ======== */
  var sel = null, hora = '14h', sinto = 'Dói com gelado', dentes = [], pts = $('.pts'), C1 = X.cena($('.boca canvas'), { fov: .5, ceu: [.82, .86, 1], chao: [.10, .16, .62] });
  if (!C1) document.documentElement.classList.add('sem3d');
  var jaw = [null, null], gir = { y: 0, x: 0, ay: 0, ax: 0, my: 0, mx: 0, pego: 0 }, abre = 0, lbl = $('.lbl');
  function marca(t) { if (sel) sel.b.setAttribute('aria-pressed', 'false'); sel = t; t.b.setAttribute('aria-pressed', 'true'); gir.ay = -t.l * .34 * t.i / 7; gir.ax = t.cima ? -.06 : .05; $('#qual').textContent = NOME[t.i] + ' ' + (t.cima ? 'de cima' : 'de baixo'); $('#oque').textContent = 'Dente ' + t.num + ', lado ' + (t.l < 0 ? 'direito' : 'esquerdo') + '. O que você sente?'; if (C1) C1.suja(60); }
  [CIMA, BAIXO].forEach(function (A, b) {
    A.d.forEach(function (d) { var t = { i: d.i, l: d.l, num: d.num, cima: !b, d: d, u: 0, ho: 0 }; var bt = document.createElement('button'); bt.type = 'button'; bt.dataset.n = d.num; bt.textContent = d.num; bt.setAttribute('aria-label', 'Dente ' + d.num + ', ' + NOME[d.i].toLowerCase() + (b ? ' de baixo' : ' de cima')); bt.setAttribute('aria-pressed', 'false'); bt.onclick = function () { marca(t); }; pts.append(bt); t.b = bt; dentes.push(t); });
  });
  if (C1) {
    var cv = C1.cv, sobre = null, baixo = null;
    C1.quadro = function (t, dt) {
      var en = sv(0, 1, (performance.now() - C1.ini) / 1500), px = gir.y, pxx = gir.x; abre = en; var fx = C1.fraco ? 0 : 1;
      gir.y = ondas(gir.y, gir.ay + gir.my * .16 + Math.sin(t * .5) * .035 * fx, dt, gir.pego ? 16 : 4); gir.x = ondas(gir.x, gir.ax + gir.mx * .07, dt, gir.pego ? 16 : 4);
      var w = cv.clientWidth, c = cel.matches, dist = c ? 292 : 280; C1.olho = [0, 4, dist]; C1.alvo = [0, 0, 0]; C1.desvio = c ? [0, 0] : [.40, -.07];
      var R = M.mul(M.ry(gir.y), M.rx(gir.x)), H = M.t(0, 0, -8), Hi = M.t(0, 0, 8), au = mix(.02, .98, en), al = mix(.02, .86, en), gap = mix(6, 9, en);
      var J = [M.mul(R, M.t(0, gap, -14), H, M.rx(-au), Hi, M.s(1, -1, 1)), M.mul(R, M.t(0, -gap, -14), H, M.rx(al), Hi)], mex = Math.abs(gir.y - px) + Math.abs(gir.x - pxx) > .00004 || en < 1;
      jaw.forEach(function (g, i) { g.m = J[i]; });
      dentes.forEach(function (q) { var a = q.u, h = q.ho; q.u = ondas(q.u, q === sel ? 1 : 0, dt, 9); q.ho = ondas(q.ho, q === sobre ? 1 : 0, dt, 14); if (Math.abs(a - q.u) + Math.abs(h - q.ho) > .001) mex = true; q.o.m = M.mul(J[q.cima ? 0 : 1], q.d.m, M.t(0, q.u * 2.6 + q.ho * .7, 0)); q.o.c = [0, 1, 2].map(function (i) { return mix(mix(ESM[i], [.62, .74, 1][i], q.ho * .5), DOR[i], q.u); }); q.o.c2 = q.u > .5 ? [.9, .5, .45] : COLO; q.o.e = [.16 * q.u, .02 * q.u, 0]; });
      return mex;
    };
    C1.depois = function () { dentes.forEach(function (q) { var p = C1.tela(M.p(q.o.m, [0, q.d.h * .8, 0])); q.b.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; if (q === sel) lbl.style.transform = q.b.style.transform; }); };
    function loc(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; } function todos() { return dentes.filter(function (d) { return d.o; }).map(function (d) { return d.o; }); }
    cv.addEventListener('pointermove', function (e) { var p = loc(e); if (baixo) { var dx = p[0] - baixo[0], dy = p[1] - baixo[1]; if (Math.hypot(dx, dy) > 6) gir.pego = 1; if (gir.pego) { gir.ay = Math.max(-1.1, Math.min(1.1, baixo[2] + dx * .006)); if (e.pointerType === 'mouse') gir.ax = Math.max(-.6, Math.min(.6, baixo[3] + dy * .005)); } return; } gir.my = p[0] / cv.clientWidth - .5; gir.mx = p[1] / cv.clientHeight - .5; if (e.pointerType === 'mouse') { var q = C1.pega(p[0], p[1], todos()); sobre = q ? dentes.find(function (d) { return d.o === q; }) : null; cv.style.cursor = q ? 'pointer' : ''; } });
    cv.addEventListener('pointerdown', function (e) { var p = loc(e); if (!cel.matches && p[0] < cv.clientWidth * .46) return; e.stopPropagation(); baixo = [p[0], p[1], gir.ay, gir.ax]; gir.pego = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (window.mtMexeu && e.isTrusted) mtMexeu(); });
    cv.addEventListener('pointerup', function (e) { if (baixo && !gir.pego) { var p = loc(e), q = C1.pega(p[0], p[1], todos()); if (q) marca(dentes.find(function (d) { return d.o === q; })); } baixo = null; gir.pego = 0; }); cv.addEventListener('pointercancel', function () { baixo = null; gir.pego = 0; }); cv.addEventListener('pointerleave', function () { sobre = null; gir.my = gir.mx = 0; });
  }
  marca(dentes.find(function (d) { return d.num === 26; }));
  function grupo(s, f) { var b = $$(s + ' button'); b.forEach(function (x) { x.onclick = function () { f(x.textContent); b.forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); }; }); }
  grupo('.hs', function (v) { hora = v; }); grupo('.sn', function (v) { sinto = v; });
  var ING = { 'Dói com gelado': 'hurts with cold drinks', 'Dói ao mastigar': 'hurts when chewing', 'Quebrou': 'it broke', 'Sangra a gengiva': 'gum is bleeding' };
  $('.marca').onclick = function () { pedir('Olá! Quero marcar consulta amanhã às ' + hora + '.\nDente ' + sel.num + ': ' + NOME[sel.i].toLowerCase() + (sel.cima ? ' de cima' : ' de baixo') + ', lado ' + (sel.l < 0 ? 'direito' : 'esquerdo') + '.\n' + sinto + '.', 'Hi! I’d like an appointment tomorrow at ' + hora.replace('h', ':').replace(/:$/, ':00') + '.\nTooth ' + sel.num + ': ' + ING[sinto] + '.'); };
  $$('[data-t]').forEach(function (b) { b.onclick = function () { pedir('Olá! Quero marcar ' + b.dataset.t + '. Qual o próximo horário livre?', 'Hi! I’d like to book an appointment. When is your next opening?'); }; });

  /* ======== simulador: aparelho, clareamento e implante ======== */
  var C2 = C1 && X.cena($('.palco canvas'), { fov: .36, ceu: [.80, .85, 1], chao: [.42, .42, .56] }), modo = '', tocou = false, P = 0, pv = 0, sr = $('#sr');
  var TOR = [[3, .5, -9], [-4, 1.2, 12], [3.5, -.6, -7], [-2, .3, 10], [2, .6, -8], [0, 0, 5], [0, 0, 0], [0, 0, 0]], TOM = ['#e2bf7c', '#e9cf9c', '#f0e0bd', '#f6efdc', '#fbfaf5'].map(X.cor);
  var TX = {
    aparelho: ['Mês', 18, 'Começo', 'Fim', function (p) { var m = Math.round(p * 18); return [m ? m < 18 ? 'Mês ' + m : 'Mês 18: pronto' : 'Primeiro dia', m < 1 ? 'Dentes tortos, aparelho colado em uma hora.' : m < 9 ? 'O fio puxa devagar. Troca de borrachinha todo mês.' : m < 18 ? 'Alinhado. Falta o osso firmar.' : 'Sai o aparelho, entra a contenção.']; }, 'Avaliar meu caso', 'avaliação para aparelho'],
    clareamento: ['', 0, 'Hoje', 'Última sessão', function (p) { var i = Math.round(p * 3); return [['Como está hoje', 'Depois da 1ª sessão', 'Depois da 2ª sessão', 'Depois da 3ª sessão'][i], ['O tom é medido antes de começar.', 'Já dá para notar na foto.', 'Café e cigarro pedem uma pausa aqui.', 'Retoque uma vez por ano segura o resultado.'][i]]; }, 'Clarear os meus', 'clareamento'],
    implante: ['', 0, 'Sem o dente', 'Dente novo', function (p) { var i = p < .12 ? 0 : p < .5 ? 1 : p < .76 ? 2 : 3; return [['Falta um dente', 'Pino de titânio', 'Encaixe', 'Coroa de porcelana'][i], ['Radiografia e plano no mesmo dia.', 'Anestesia local, quarenta minutos. O osso abraça o pino.', 'A peça que segura o dente novo.', 'Feita na cor dos seus. Ninguém percebe.'][i]]; }, 'Avaliar implante', 'avaliação para implante']
  };
  function texto() { var q = TX[modo][4](P); if ($('#st').textContent !== q[0]) { $('#st').textContent = q[0]; $('#sp').textContent = q[1]; } sr.style.setProperty('--p', P * 100 + '%'); sr.setAttribute('aria-valuetext', q[0]); if (C2) C2.suja(40); }
  var auto = 0; function aba(a, anda) { modo = a; $$('.abas button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.a === a); }); $('#s0').textContent = TX[a][2]; $('#s1').textContent = TX[a][3]; $('#sb').textContent = TX[a][5]; P = pv = 0; sr.value = 0; auto = anda ? .0001 : 0; texto(); }
  $$('.abas button').forEach(function (b) { b.onclick = function () { aba(b.dataset.a, true); }; }); sr.addEventListener('input', function () { P = +sr.value; auto = 0; tocou = true; texto(); }); $('#sb').onclick = function () { pedir('Olá! Vi a simulação no site e quero marcar ' + TX[modo][6] + '. Qual o próximo horário livre?', 'Hi! I saw the simulation on your site and I’d like an evaluation. When is your next opening?'); };
  if (C2) M3.abre('malhas.bin').then(function (lst) {
    var G = {}; lst.forEach(function (g) { G[g.nome] = g; });
    [0, 1].forEach(function (b) { var ms = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return C1.malha(G['d' + b + i]); }); jaw[b] = C1.poe(G['g' + b], { c: GENG, r: .34, k: .9, c2: [.35, .42, .95] }); dentes.forEach(function (t) { if (t.cima === !b) t.o = C1.poe(ms[t.i], { c: ESM, c2: COLO, r: .22, k: 1 }); }); }); C1.suja(60);
    var dd = [], gg = [], cam = { y: 0, d: 170, x: 0, h: 0, a: 1 }, gy = 0, gx = null, vist = false, ACO = { c: [.5, .52, .57], me: 1, r: .24 }, mbr = C2.malha(G.braquete), mli = C2.malha(G.liga);
    [CIMA, BAIXO].forEach(function (A, b) {
      var ms = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return C2.malha(G['d' + b + i]); }); gg.push(C2.poe(G['g' + b], { c: X.cor('#e8808c'), c2: [.8, .42, .46], r: .3, k: .8 }));
      A.d.forEach(function (d) { if (d.i > 6) return; dd.push({ d: d, b: b, o: C2.poe(ms[d.i], { c: ESM, c2: COLO, r: .2, k: 1 }), br: C2.poe(mbr, ACO), li: C2.poe(mli, { c: X.cor('#1f48ff'), r: .4, k: .6 }) }); });
    });
    var fio = [C2.poe(X.fio([[0, 0, 0], [1, 0, 0]], .3, 7), ACO), C2.poe(X.fio([[0, 0, 0], [1, 0, 0]], .3, 7), ACO)];
    var pino = C2.poe(X.pronta(X.junta([X.torno([[0, -13], [.7, -13], [1.3, -11], [1.75, -2], [2.1, -.6], [2.1, .4], [0, .4]], 28), (function () { var ps = []; for (var i = 0; i <= 150; i++) { var f = i / 150, a = f * 8 * 2 * Math.PI, r = mix(1.35, 1.95, Math.min(1, f * 1.3)); ps.push([r * Math.cos(a), mix(-11.6, -1.4, f), r * Math.sin(a)]); } return X.tubo(ps, .3, 6); })()]), 35), ACO), enc = C2.poe(X.pronta(X.torno([[0, 0], [1.7, 0], [2.3, 1.4], [1.9, 2.2], [1.35, 5.4], [0, 5.6]], 28), 35), { c: [.9, .78, .5], me: 1, r: .25 });
    var ALVO = dd.find(function (q) { return q.d.num === 13; });
    function novoFio(b, p) { var A = dd.filter(function (q) { return q.b === b; }).sort(function (a, c) { return a.px - c.px; }).map(function (q) { return q.fp; }); fio[b].h = C2.troca(fio[b].h, X.fio(X.curva(A, 5), .3, 7)); }
    C2.quadro = function (t, dt) {
      if (!vist) { vist = true; if (!tocou) auto = auto || .0001; } var ant = pv; if (auto) { auto += dt; var q = auto < .7 ? 0 : Math.min(1, (auto - .7) / (modo === 'implante' ? 5 : 4)); P = q; sr.value = q; texto(); if (q >= 1) auto = 0; }
      pv = ondas(pv, P, dt, 10); var im = modo === 'implante', ap = modo === 'aparelho', c = cel.matches, cy = cam.y, cd = cam.d, e = sv(0, .92, pv);
      cam.y = ondas(cam.y, (im ? .62 : ap ? .0 : 0) + gy + (im ? 0 : Math.sin(t * .45) * .05 * (C2.fraco ? 0 : 1)), dt, 5); cam.d = ondas(cam.d, im ? (c ? 168 : 116) : (c ? 290 : 168), dt, 4); cam.x = ondas(cam.x, im ? -19 : 0, dt, 4); cam.h = ondas(cam.h, im ? 5 : 0, dt, 4); cam.a = ondas(cam.a, im ? mix(1, .42, sv(.02, .14, pv) * (1 - sv(.82, .98, pv))) : 1, dt, 9);
      var R = M.ry(cam.y), J = [M.mul(R, M.t(0, 8.2, -24), M.s(1, -1, 1)), M.mul(R, M.t(0, -8.6, -25.5))]; C2.olho = [0, 4, cam.d]; var ce = M.p(R, [cam.x, 0, 0]); C2.alvo = [0, 0, 0]; C2.desvio = [im ? (c ? .1 : 0) : 0, c ? .34 : .24]; if (im) { var z = M.p(J[0], M.p(ALVO.d.m, [0, 0, 0])); C2.alvo = [z[0] * .9, z[1] * .5, 0]; C2.olho = [z[0] * .9, 4, cam.d]; }
      gg.forEach(function (g, i) { g.m = J[i]; g.a = i ? 1 : cam.a; g.v = !(im && i); });
      var tp = modo === 'clareamento' ? pv * 4 : 2.6, ti = Math.min(3, Math.floor(tp)), tf = tp - ti, cor = [0, 1, 2].map(function (k) { return mix(TOM[ti][k], TOM[ti + 1][k], tf); }), sumiu = ap ? 1 - sv(.94, 1, pv) : 0;
      dd.forEach(function (q) { var d = q.d, u = TOR[d.i], k = ap ? (1 - e) * .85 : 0, s = d.l * (q.b ? -.8 : 1), m = M.mul(J[q.b], d.m, M.t(u[1] * s * k * .7, u[0] * k * (q.b ? .35 : .42), u[0] * k * .5), M.ry(u[2] * s * k * .045), M.rz(u[2] * s * k * .012), M.s(d.i < 3 ? 1.06 : 1.01, 1, 1));
        q.o.c = cor; q.o.c2 = modo === 'clareamento' ? [mix(.95, 1, pv), mix(.74, .93, pv), mix(.48, .84, pv)] : COLO; q.o.m = m; q.o.v = !(im && (q.b || q === ALVO && pv < .74)); q.br.v = q.li.v = ap && sumiu > .02; if (ap) { var f = M.mul(m, M.t(0, d.h * .52, d.d / 2 * (d.i < 2 ? .92 : d.i === 2 ? .98 : 1.03) + .3), M.rx(d.i < 3 ? -.13 : 0), M.s(Math.max(.05, sumiu))); q.br.m = f; q.li.m = M.mul(f, M.t(0, 0, .95)); q.fp = M.p(f, [0, 0, 1.1]); q.px = M.p(M.inv(R), q.fp)[0]; } });
      fio.forEach(function (f, b) { f.v = ap && sumiu > .3; if (f.v && (Math.abs(ant - pv) + Math.abs(cy - cam.y) > .00002 || C2.novo)) novoFio(b); }); C2.novo = false;
      var B = M.mul(J[0], ALVO.d.m); pino.v = im && pv > .1; pino.m = M.mul(B, M.t(0, mix(27, 1.3, sv(.1, .46, pv)), 0), M.ry(pv * 40)); enc.v = im && pv > .48; enc.m = M.mul(B, M.t(0, mix(24, 1.5, sv(.48, .72, pv)), 0)); if (im) { ALVO.o.m = M.mul(B, M.t(0, mix(24, 0, sv(.74, .97, pv)), 0)); }
      return Math.abs(ant - pv) + Math.abs(cy - cam.y) + Math.abs(cd - cam.d) * .01 > .00004 || auto;
    };
    var c2 = C2.cv; c2.addEventListener('pointerdown', function (e) { e.stopPropagation(); gx = [e.clientX, gy]; try { c2.setPointerCapture(e.pointerId); } catch (x) {} if (window.mtMexeu && e.isTrusted) mtMexeu(); }); c2.addEventListener('pointermove', function (e) { if (gx) { gy = Math.max(-1.2, Math.min(1.2, gx[1] + (e.clientX - gx[0]) * .006)); C2.suja(30); } }); ['pointerup', 'pointercancel'].forEach(function (n) { c2.addEventListener(n, function () { gx = null; }); });
  }).catch(function () { document.documentElement.classList.add('sem3d'); });
  aba('aparelho', false);

  /* aberto agora? */
  (function () { var a = new Date(), d = a.getDay(), h = a.getHours() + a.getMinutes() / 60, f = [0, 18, 20, 18, 20, 18, 12][d]; if (f && h >= 8 && h < f) $('#ab').textContent = 'Aberto agora, até as ' + f + 'h.'; })();
})();
