/* Modelos MAJEX: nada é enviado. O botão mostra como o pedido chega no WhatsApp do dono. */
(function () {
  'use strict';
  var ramo = document.documentElement.dataset.ramo, d = document.createElement('dialog'); d.className = 'chega'; d.setAttribute('aria-labelledby', 'chegaT');
  d.innerHTML = '<p id="chegaT">É assim que chega no celular do dono</p><div class="chega-b"><p></p><small>agora</small></div><div class="chega-a"><a target="_blank" rel="noopener">Quero um site assim</a><button type="button">Voltar ao site</button></div><small class="chega-n">Site modelo da MAJEX. Nenhuma mensagem foi enviada.</small>';
  document.body.append(d);
  d.querySelector('a').href = 'https://wa.me/5555996241177?text=' + encodeURIComponent('Olá MAJEX! Vi o site modelo de ' + ramo + ' e quero um assim para a minha empresa.');
  d.querySelector('button').onclick = function () { d.close(); };
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  /* dentro do palco da página da MAJEX: rola só o modelo (nunca a página de fora) e deixa arrastar com o mouse */
  var dentro = 0; try { dentro = parent !== window && !!parent.document; } catch (e) {}
  window.irPara = function (id) { var a = document.getElementById(id); if (a) scrollTo({ top: a.getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' }); };
  document.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a || !dentro) return; var h = a.getAttribute('href') || ''; if (h[0] === '#') { e.preventDefault(); irPara(h.slice(1)); if (h === '#') scrollTo({ top: 0, behavior: 'smooth' }); } else a.target = '_blank'; });
  if (dentro) { var pu = null; addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.button && !(e.target.closest && e.target.closest('input[type=range]'))) pu = { y: e.screenY, s: scrollY, m: 0 }; }); addEventListener('pointermove', function (e) { if (!pu) return; if (!(e.buttons & 1)) { pu = null; return; } var d = e.screenY - pu.y; if (Math.abs(d) > 5) pu.m = 1; if (pu.m) { scrollTo({ top: pu.s - d / (window.mtEscala || 1), behavior: 'instant' }); if (window.mtMexeu) mtMexeu(); } }); addEventListener('click', function (e) { if (pu && pu.m) { e.preventDefault(); e.stopPropagation(); } pu = null; }, true); document.addEventListener('dragstart', function (e) { e.preventDefault(); }); }
  window.pedir = function (t, en) { var f = 0; try { f = parent !== window && parent.document && window.mtPede; } catch (e) {} if (f) return f(t, en); d.querySelector('.chega-b p').textContent = t; d.showModal(); };
  var s = document.createElement('style');
  s.textContent = '.embutido{overflow:hidden!important;scroll-behavior:auto}.embutido body{overflow:hidden;cursor:grab;user-select:none;-webkit-user-select:none}.chega{border:0;padding:26px;border-radius:20px;width:min(440px,calc(100vw - 32px));background:#0f1c18;color:#eef5f1;font:500 16px/1.5 system-ui,sans-serif}.chega::backdrop{background:rgba(5,12,10,.6)}.chega[open]{animation:ch .35s cubic-bezier(.2,.9,.3,1)}@keyframes ch{from{opacity:0;transform:translateY(24px)}}.chega>p{margin:0 0 14px;font-weight:700;font-size:18px}.chega-b{background:#1f5a45;border-radius:16px 16px 16px 4px;padding:13px 15px}.chega-b p{margin:0;white-space:pre-line}.chega-b small{display:block;text-align:right;opacity:.75;margin-top:4px}.chega-a{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 12px}.chega-a>*{flex:1 1 170px;min-height:48px;display:grid;place-items:center;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;border:0}.chega-a a{background:#25d366;color:#05200f}.chega-a button{background:#24352f;color:#eef5f1}.chega-n{opacity:.75}.chega :focus-visible{outline:3px solid #fff;outline-offset:2px}';
  document.head.append(s);
})();
