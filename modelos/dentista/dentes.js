/* Dentes e gengiva modelados por código. Medidas em milímetros. */
(function () {
  'use strict';
  var X = M3, M = X.M, mix = X.mix, sv = X.sv, PI = Math.PI;
  // por arcada: largura, profundidade e altura da coroa, do incisivo central ao siso
  var MD = { c: { w: [8.6, 6.8, 7.6, 7, 6.8, 10.2, 9.6, 8.4], d: [7, 6.2, 8, 9.2, 9.2, 11.2, 11, 10], h: [10.6, 9.2, 10.4, 8.6, 8.2, 7.6, 7.2, 6.6] }, b: { w: [5.6, 6, 6.9, 7, 7.2, 11.2, 10.6, 10], d: [6, 6.3, 7.6, 7.8, 8.4, 10.6, 10.2, 9.6], h: [9, 9.3, 10.6, 8.6, 8, 7.4, 7, 6.8] } };
  function sg(a, e) { return Math.sign(a) * Math.pow(Math.abs(a), e); }
  /* coroa: parede que engorda no meio e topo com pontas e sulcos */
  function dente(tipo, w, d, h) {
    var mol = tipo >= 5, pre = tipo === 3 || tipo === 4, can = tipo === 2, e = mol ? .62 : pre ? .74 : .86, a = w / 2 * .985, b = d / 2;
    function cusp(x, z) { if (mol) { var q = 0; [[-.5, -.46], [.46, -.46], [-.5, .5], [.46, .5]].forEach(function (c, i) { q += (i < 2 ? .24 : .21) * Math.exp(-((x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1])) / .11); }); return q - .13 * Math.exp(-x * x / .008) * (1 - .3 * Math.abs(z)) - .15 * Math.exp(-(z - .04 * Math.sin(x * 5)) * (z - .04 * Math.sin(x * 5)) / .010) - .06; }
      if (pre) return .27 * Math.exp(-(x * x / .3 + (z - .5) * (z - .5) / .1)) + .19 * Math.exp(-(x * x / .24 + (z + .5) * (z + .5) / .1)) - .13 * Math.exp(-z * z / .012) * (1 - x * x * .8) - .04; if (can) return .17 * (1 - Math.min(1, Math.abs(x))) - .05; return .012 * Math.cos(x * 9) - .02; }
    var W = 20, T = mol ? 12 : 8; return X.pronta(X.grade(mol ? 44 : 32, W + T, function (u, v) {
      var k = Math.round(v * (W + T)), an = u * 2 * PI, cx = sg(Math.cos(an), e), cz = sg(Math.sin(an), e), t, R;
      if (k <= W) { t = -.95 + 1.95 * k / W; R = 1; } else { t = 1; R = Math.cos((k - W) / T * PI / 2); R = mix(R, 1 - (k - W) / T, .55); }
      var tt = Math.max(0, t), la = mix(mol || pre ? .78 : .85, 1, sv(0, mol ? .42 : .46, tt)), pr = mix(.84, 1, sv(0, .34, tt)), z0 = 0;
      if (t < 0) { var rz = Math.pow(-t / .95, 1.5); la *= mix(1, .34, rz); pr *= mix(1, .4, rz); if (k < 3) { la *= [0, .62, .9][k]; pr *= [0, .62, .9][k]; } }
      if (!mol && !pre) { var f = sv(.12, 1, tt); pr = mix(pr, can ? .46 : .27, f); z0 = b * (can ? .2 : .3) * f; if (can) la *= mix(1, .86, sv(.6, 1, tt)); } else { la *= mix(1, .93, sv(.62, 1, tt)); pr *= mix(1, mol ? .86 : .78, sv(.5, 1, tt)); }
      if (k <= W) { var q = sv(.82, 1.02, tt); la *= 1 - q * .045; pr *= 1 - q * .06; }
      var x = cx * R, z = cz * R, y = h * t + (t > .35 ? h * cusp(x, z) * sv(.35, 1, tt) * (mol || pre ? 1 : 1) : 0) - h * (mol || pre ? .06 : .015) * (k > W ? 0 : sv(.9, 1, tt)) * 0;
      if (!mol && !pre && k > W) y += h * .03 * (1 - R); // corte arredondado
      return [a * la * x, y, b * pr * z + z0 - (tipo < 2 ? b * .12 * (1 - cz) * sv(.1, .8, tt) * (1 - tt) : 0), sv(-.25, .6, t)];
    }, true), 60);
  }
  /* curva da arcada: ponto a uma distância do meio */
  function trilho(a, b) { var T = [], s = 0, o = [0, b]; for (var t = 0; t < 2.2; t += .004) { var p = [a * Math.sin(t), b * Math.cos(t)]; s += Math.hypot(p[0] - o[0], p[1] - o[1]); T.push([s, p[0], p[1], t]); o = p; } return function (d) { var m = Math.abs(d), g = d < 0 ? -1 : 1, i = 0; while (T[i][0] < m && i < T.length - 1) i++; var q = T[i], nx = q[1] / (a * a), nz = q[2] / (b * b), l = Math.hypot(nx, nz); return { x: g * q[1], z: q[2], nx: g * nx / l, nz: nz / l }; }; }
  function arcada(cima, gen) {
    var D = cima ? MD.c : MD.b, tr = cima ? trilho(27.5, 47) : trilho(25.5, 43), lst = [], tot = D.w.reduce(function (a, b) { return a + b; }, 0), cen = [], c = 0;
    for (var i = 0; i < 8; i++) { cen.push(c + D.w[i] / 2); c += D.w[i]; }
    [-1, 1].forEach(function (l) { for (var i = 0; i < 8; i++) { var q = tr(l * cen[i]), z = [q.nx, 0, q.nz], y = [0, 1, 0], x = X.cruz(y, z); lst.push({ i: i, l: l, w: D.w[i], d: D.d[i], h: D.h[i], m: M.base(x, y, z, [q.x, 0, q.z]), n: z, num: (cima ? (l < 0 ? 1 : 2) : (l < 0 ? 4 : 3)) * 10 + i + 1 }); } });
    if (!gen) return { d: lst };
    // gengiva: rolo ao longo da curva, com a borda subindo entre os dentes
    function larg(s) { var m = Math.min(Math.abs(s), tot - .01), i = 0; while (i < 7 && m > cen[i] + D.w[i] / 2) i++; var viz = m > cen[i] ? Math.min(7, i + 1) : Math.max(0, i - 1), f = Math.abs(m - cen[i]) / D.w[i], de = mix(D.d[i], D.d[viz], f * .9 < .5 ? f * .9 : .5); return [de, Math.cos(Math.min(1, f * 2) * PI) * .5 + .5]; }
    var fim = tot + 3.4, NS = 210, gg = X.pronta(X.grade(30, NS, function (u, v) { var s = mix(-fim, fim, v), q = tr(s), L = larg(s), an = u * 2 * PI, ca = sg(Math.cos(an), .72), sa = sg(Math.sin(an), .72), bo = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s) / fim, 26)), .5), mw = (L[0] / 2 + 1.35 + (ca > 0 ? L[1] * .5 : 0)) * bo, al = sa > 0 ? 7.9 + 3 * (1 - L[1]) : 5.3, y = -6 + sa * al * (.55 + .45 * bo); mw *= 1 + (sa < 0 ? .1 : -.06 * sa); return [q.x + q.nx * ca * mw, y, q.z + q.nz * ca * mw, 1 - .34 * sv(.6, 1, sa)]; }, true), 70);
    return gg;
  }
  function pecas() {
    var ps = []; for (var i = 0; i <= 150; i++) { var f = i / 150, a = f * 16 * PI, r = mix(1.35, 1.95, Math.min(1, f * 1.3)); ps.push([r * Math.cos(a), mix(-11.6, -1.4, f), r * Math.sin(a)]); }
    return { braquete: X.pronta(X.junta([X.poe(X.caixa(3.1, 3.3, 1, .25), M.t(0, 0, .2)), X.poe(X.caixa(3, .95, 1.1, .2), M.t(0, 1.1, .9)), X.poe(X.caixa(3, .95, 1.1, .2), M.t(0, -1.1, .9))]), 30), liga: X.pronta(X.poe(X.torno([[1.5, -.28], [1.78, 0], [1.5, .28], [1.22, 0], [1.5, -.28]], 20), M.rx(PI / 2)), 80), pino: X.pronta(X.junta([X.torno([[0, -13], [.7, -13], [1.3, -11], [1.75, -2], [2.1, -.6], [2.1, .4], [0, .4]], 28), X.tubo(ps, .3, 6)]), 35), encaixe: X.pronta(X.torno([[0, 0], [1.7, 0], [2.3, 1.4], [1.9, 2.2], [1.35, 5.4], [0, 5.6]], 28), 35) };
  }
  window.Dentes = { dente: dente, arcada: arcada, gengiva: function (c) { return arcada(c, true); }, pecas: pecas };
})();
