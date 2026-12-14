/* Um dia na pousada: a foto real com céu, luz, neblina, fumaça e estrelas feitos na hora. O mouse abre a neblina. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, cv = $('.topo canvas'), topo = $('.topo'), hr = $('#hr'), cel = matchMedia('(max-width:760px)');
  // hora, céu alto, céu baixo, luz na mata, cor da neblina, neblina, estrelas, luzes acesas, nuvem, sol
  var Q = [
    [5, [.035, .06, .13], [.13, .19, .30], [.15, .20, .33], [.20, .27, .38], .80, .8, 1, .1, 0],
    [6.5, [.50, .66, .78], [.99, .80, .66], [.72, .70, .74], [.97, .93, .89], 1.4, 0, .45, .25, .8],
    [9, [.33, .62, .84], [.86, .93, .94], [.96, 1, .97], [.95, .97, .96], .46, 0, 0, .6, .25],
    [13, [.20, .52, .82], [.74, .88, .94], [1.06, 1.05, 1], [.96, .98, .98], .05, 0, 0, .8, 0],
    [17, [.36, .54, .74], [1, .80, .52], [1.10, .92, .72], [1, .86, .70], .05, 0, .15, .6, 1],
    [18.4, [.20, .20, .40], [.98, .46, .26], [.60, .42, .46], [.80, .50, .44], .22, .12, .9, .5, .9],
    [20, [.025, .045, .12], [.10, .14, .27], [.13, .17, .30], [.17, .22, .34], .22, 1, 1, .12, 0],
    [23, [.012, .022, .07], [.05, .08, .17], [.09, .125, .24], [.13, .17, .28], .30, 1, 1, .05, 0]
  ], DIZ = [[5, 'Ainda é noite', 'As luzes da varanda ficam acesas.'], [5.9, 'Neblina no vale', 'Passe o mouse para abrir. O café só sai às 9h.'], [8.4, 'Café na varanda', 'Pão de casa, queijo da serra e geleia.'], [11, 'Trilha da cachoeira', 'Doze minutos a pé, com sombra o caminho todo.'], [15.8, 'Rede e mais nada', 'O sol bate na varanda até as cinco e meia.'], [17.8, 'Lenha no fogão', 'O cesto já está na porta da cabana.'], [19.2, 'Céu sem poste', 'A cidade mais perto fica a 30 km.']];
  function val(h) { var i = 0; while (i < Q.length - 2 && h > Q[i + 1][0]) i++; var a = Q[i], b = Q[i + 1], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); t = t * t * (3 - 2 * t); return a.map(function (v, k) { return Array.isArray(v) ? v.map(function (x, j) { return x + (b[k][j] - x) * t; }) : v + (b[k] - v) * t; }); }
  var hora = 5, alvo = 6.7, abrindo = true, escuro = null, dito = -1;
  function diz() {
    var i = 0; while (i < DIZ.length - 1 && hora >= DIZ[i + 1][0]) i++; if (i !== dito) { dito = i; $('#hd').textContent = DIZ[i][1]; $('#ho').textContent = DIZ[i][2]; if (cel.matches && i === 1) $('#ho').textContent = 'Passe o dedo para abrir. O café só sai às 9h.'; }
    var m = Math.round(hora * 4) * 15, tx = Math.floor(m / 60) + 'h' + (m % 60 ? ('0' + m % 60).slice(-2) : ''); if ($('#hh').textContent !== tx) { $('#hh').textContent = tx; hr.setAttribute('aria-valuetext', tx + ', ' + DIZ[i][1]); } topo.style.setProperty('--p', (hora - 5) / 18);
    var e = hora < 5.85 || hora > 17.9; if (e !== escuro) { escuro = e; topo.classList.toggle('noite', e); }
  }
  hr.addEventListener('input', function () { abrindo = false; alvo = +hr.value; if (!gl) { hora = alvo; diz(); } acorda(); });
  ['pointerdown', 'keydown'].forEach(function (n) { hr.addEventListener(n, function (e) { if (abrindo) { abrindo = false; alvo = hora; } if (window.mtMexeu && e.isTrusted) mtMexeu(); }); });

  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  function acorda() {} if (!gl) { document.documentElement.classList.add('sem3d'); cv.remove(); hora = 9; hr.value = 9; diz(); return; }
  var FS = 'precision highp float;uniform vec2 uT;uniform vec4 uF;uniform sampler2D uI,uM,uO;uniform vec3 uA,uB,uL,uN;uniform float uNe,uE,uZ,uNu,uS,t,uFr;' +
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}' +
    'void main(){vec2 c=vec2(gl_FragCoord.x,uT.y-gl_FragCoord.y);vec2 p=(c-uF.xy)/uF.z;' + // p = ponto na foto (1600x1000)
    'vec2 q=vec2(clamp(p.x/1600.,.001,.999),p.y<0.?-p.y/1000.:min(p.y/1000.,.999));vec3 f=texture2D(uI,q).rgb,m=texture2D(uM,q).rgb;float fora=step(p.y,0.)*step(p.x,1128.+18.*n(vec2(p.y*.05,2.))+min(0.,p.y)*-.10);m.r=max(m.r,fora);if(fora>.5)m.gb=vec2(0.,1.);' +
    'float k=m.r;vec3 l=clamp((f-k*vec3(.97,.97,.95))/max(1.-k,.12),0.,1.);l=mix(f,l,step(.02,k));' +
    'float al=smoothstep(470.,-260.,p.y);vec3 ceu=mix(uB,uA,pow(al,.75));float sol=exp(-length((p-vec2(250.,450.))*vec2(1.,1.5))/230.);ceu+=uS*sol*vec3(1.,.62,.30)*.75;' +
    'float nv=smoothstep(.42,.86,fb(vec2(p.x*.0028+t*.006,p.y*.0075)+3.));vec3 cn=mix(uB*1.05+.05,uB*.6+uA*.35+vec3(.14)*uNu,al);ceu=mix(ceu,cn,nv*uNu*.75);' +
    // estrelas, via láctea e a lua cheia
    'if(uE>.01){vec2 g=p/7.;vec2 id=floor(g);float r=h(id);float br=step(.972,r);vec2 o=fract(g)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.6;float es=br*smoothstep(.30,.0,length(o))*(.35+.65*fract(r*91.))*(.75+.25*sin(t*2.+r*400.));float vl=exp(-pow((p.y-.42*p.x+250.)/190.,2.));vl*=.35+.65*fb(p*.011);ceu+=uE*(es*(.8+vl)*vec3(.92,.96,1.)+vl*vec3(.075,.085,.13))*(1.-nv*.8)*smoothstep(460.,150.,p.y);' +
    'vec2 lp=(p-vec2(1022.,64.))/34.;float ld=length(lp);float lu=smoothstep(1.,.95,ld);ceu=mix(ceu,vec3(.97,.95,.88)*(.80+.24*fb(lp*1.7+4.)),lu*uE);ceu+=uE*exp(-max(ld-1.,0.)*.55)*vec3(.17,.19,.25)*(1.-lu);}' +
    'float cz=dot(l,vec3(.3,.55,.15));vec3 te=mix(vec3(cz),l,mix(.45,1.,smoothstep(.2,.7,uL.g)))*uL;' +
    'te*=mix(1.,1.28,uS*smoothstep(900.,200.,p.x)*step(.5,uL.r));' +
    // varanda e janelas acesas
    'float d1=length((p-vec2(934.,438.))*vec2(1.,1.15)),d2=length(p-vec2(1010.,470.)),d3=length(p-vec2(966.,380.));float tr=.96+.04*sin(t*3.1)*sin(t*1.7);float hl=exp(-d1/62.)*1.5+exp(-d2/70.)*.8+exp(-d3/46.)*.5+exp(-length((p-vec2(925.,585.))*vec2(.5,1.))/52.)*.75;' +
    'te+=uZ*tr*l*vec3(1.,.60,.26)*hl*1.35;te=mix(te,vec3(1.,.70,.33)*(.55+.75*l),uZ*m.g*.92);te+=uZ*vec3(1.,.72,.40)*exp(-d1/9.)*1.3;' +
    'vec3 cor=mix(te,ceu,k);cor+=uZ*(1.-smoothstep(.4,.9,uL.g))*vec3(1.,.55,.22)*exp(-d1/120.)*.11;' +
    // fumaça da chaminé
    'float sy=268.-p.y;if(sy>0.&&sy<330.){float u=sy/330.;float cxx=1066.+u*70.+ (fb(vec2(u*3.2-t*.28,t*.08))-.47)*150.*u;float w=7.+58.*u;float fu=exp(-pow((p.x-cxx)/w,2.))*(1.-u)*smoothstep(0.,.05,u)*(.35+.9*fb(vec2(p.x*.02,p.y*.018+t*.5)));cor=mix(cor,uN*.95+.04,fu*.62*(.25+.75*uZ+uNe*.3));}' +
    // neblina em três profundidades, aberta pelo mouse
    'float ab=texture2D(uO,vec2(gl_FragCoord.x/uT.x,1.-gl_FragCoord.y/uT.y)).r;vec2 e=p*.0021;float w1=fb(e*vec2(1.,2.3)+vec2(t*.030,t*.006)),w2=fb(e*vec2(2.1,4.4)-vec2(t*.044,0.)+9.);float fx=smoothstep(60.,420.,p.y)*smoothstep(930.,600.,p.y);float ne=m.b*.62*fx+smoothstep(.30,.72,w1)*fx*(.30+m.b*.85)+smoothstep(.45,.8,w2)*.42*smoothstep(330.,560.,p.y)*smoothstep(980.,690.,p.y);ne*=uNe*(1.-.5*k);ne=clamp(ne,0.,.965);ne*=1.-smoothstep(.0,.9,ab)*.97;cor=mix(cor,uN+sol*uS*vec3(.10,.03,-.04),ne);' +
    // vaga-lumes
    'if(uE>.3&&uFr<.5&&p.y>560.){vec2 g=p/74.;vec2 id=floor(g);float r=h(id+5.);vec2 o=fract(g)-.5-.28*vec2(sin(t*.7+r*40.),cos(t*.9+r*70.));cor+=step(.80,r)*uE*exp(-length(o)*26.)*pow(max(0.,sin(t*1.3+r*90.)),5.)*vec3(.80,1.,.35)*1.2;}' +
    'cor=mix(cor,cor*vec3(.22,.27,.24),smoothstep(.60,.97,c.y/uT.y)*.74);cor+=(h(gl_FragCoord.xy+t)-.5)*.012;gl_FragColor=vec4(cor,1.);}';
  function sh(tp, s) { var x = gl.createShader(tp); gl.shaderSource(x, s); gl.compileShader(x); return x; }
  var pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pg, 0, 'a'); gl.linkProgram(pg); var par = gl.getExtension('KHR_parallel_shader_compile'), feito = false; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; function compilou() { if (feito) return true; if (par && !gl.getProgramParameter(pg, par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pg) || 'placa de vídeo'); gl.useProgram(pg); 'uT uF uI uM uO uA uB uL uN uNe uE uZ uNu uS t uFr'.split(' ').forEach(function (k) { U[k] = gl.getUniformLocation(pg, k); }); return feito = true; }
  function tex(i, src) { gl.activeTexture(gl.TEXTURE0 + i); var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  // rastro que abre a neblina
  var ra = document.createElement('canvas'); ra.width = 160; ra.height = 100; var r2 = ra.getContext('2d', { willReadFrequently: true }), mx = null; r2.fillStyle = '#000'; r2.fillRect(0, 0, 160, 100);
  function sopra(x, y, f) { var R = cel.matches ? 34 : 19, g = r2.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,255,255,' + f + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); r2.fillStyle = g; r2.fillRect(x - R, y - R, 2 * R, 2 * R); }
  topo.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 160, y = (e.clientY - r.top) / r.height * 100; if (mx) { var d = Math.hypot(x - mx[0], y - mx[1]), k = Math.max(1, Math.min(12, Math.ceil(d / 5))); for (var i = 1; i <= k; i++) sopra(mx[0] + (x - mx[0]) * i / k, mx[1] + (y - mx[1]) * i / k, .30); } mx = [x, y]; }); topo.addEventListener('pointerleave', function () { mx = null; });
  var q = Math.min(devicePixelRatio || 1, cel.matches ? 1.75 : 1.25), pronto = false, vis = false, ul = 0, len = 0, n = 0, fraco = 0, T = 0;
  function tam() { var w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } }
  function lp(now) {
    if (!vis || !pronto) return; requestAnimationFrame(lp); if (!compilou()) { ul = now; return; } var dt = Math.min(60, now - ul || 16) / 1000; ul = now; T += dt; if (n++ > 25) { len += dt > .027 ? 1 : -.5; if (len < 0) len = 0; if (len > 22 && q > .5) { q *= .72; fraco = 1; len = 0; } }
    if (abrindo) { hora += (alvo - hora) * (1 - Math.exp(-dt * 1.15)); if (alvo - hora < .02) abrindo = false; hr.value = hora; } else hora += (alvo - hora) * (1 - Math.exp(-dt * 7)); diz();
    r2.fillStyle = 'rgba(0,0,0,' + Math.min(.2, dt * .55) + ')'; r2.fillRect(0, 0, 160, 100);
    tam(); var w = cv.clientWidth, h = cv.clientHeight, c = cel.matches, s = c ? Math.max(.56, w / 700, h * .712 / 1000) : Math.max(w / 1600, h * .77 / 1000), oy = c ? h * .295 : h * .235, ox = c ? w / 2 - 806 * s : (w - 1600 * s) / 2, v = val(hora); gl.viewport(0, 0, cv.width, cv.height);
    gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, ra);
    gl.uniform2f(U.uT, cv.width, cv.height); gl.uniform4f(U.uF, ox * q, oy * q, s * q, 0); gl.uniform1i(U.uI, 0); gl.uniform1i(U.uM, 1); gl.uniform1i(U.uO, 2); gl.uniform3fv(U.uA, v[1]); gl.uniform3fv(U.uB, v[2]); gl.uniform3fv(U.uL, v[3]); gl.uniform3fv(U.uN, v[4]); gl.uniform1f(U.uNe, v[5]); gl.uniform1f(U.uE, v[6]); gl.uniform1f(U.uZ, v[7]); gl.uniform1f(U.uNu, v[8]); gl.uniform1f(U.uS, v[9]); gl.uniform1f(U.t, T); gl.uniform1f(U.uFr, fraco); gl.drawArrays(gl.TRIANGLES, 0, 3); if (n === 2) topo.classList.add('viva');
  }
  function foto(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.blob(); }).then(createImageBitmap); }
  Promise.all([foto('../img/serra.webp'), foto('../img/serra-m.webp')]).then(function (f) { tex(0, f[0]); tex(1, f[1]); tex(2, ra); pronto = true; if (vis) requestAnimationFrame(lp); }).catch(function () { cv.remove(); hora = 9; hr.value = 9; diz(); });
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !vis) { vis = true; ul = 0; requestAnimationFrame(lp); } vis = v; }).observe(topo);
  cv.addEventListener('webglcontextlost', function () { vis = false; topo.classList.remove('viva'); }); addEventListener('pagehide', function () { vis = false; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); hr.value = 5; diz();
})();
