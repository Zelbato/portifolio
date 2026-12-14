// @ts-nocheck
/* Lógica das cenas (gerada a partir do layout). */
import { DCLogic } from '../dc-logic';

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.N = 9;
    this.state = { s: 0, load: 0, loaded: false, ver: 2, faq: 0, layer: 0 };
    this.ts = 0; this.drag = null;
  }
  componentDidMount() {
    var self = this, t0 = performance.now();
    var tick = function (now) {
      var k = Math.min(1, (now - t0) / 2300), e = 1 - Math.pow(1 - k, 2.2);
      self.setState({ load: Math.round(e * 100) });
      if (k < 1) self.lraf = requestAnimationFrame(tick); else self.lt = setTimeout(function () { self.setState({ loaded: true }); }, 350);
    };
    this.lraf = requestAnimationFrame(tick);
  }
  componentWillUnmount() { cancelAnimationFrame(this.lraf); cancelAnimationFrame(this.raf); clearTimeout(this.lt); clearTimeout(this.snap); }
  to(v, snapAfter) {
    var self = this; this.ts = Math.max(0, Math.min(this.N - 1 + 0.45, v));
    clearTimeout(this.snap);
    if (snapAfter) this.snap = setTimeout(function () { self.to(Math.round(Math.min(self.N - 1, self.ts)), false); }, 260);
    if (this.raf) return;
    var loop = function () {
      var s = self.state.s, d = self.ts - s;
      if (Math.abs(d) < 0.001) { self.setState({ s: self.ts }); self.raf = 0; return; }
      self.setState({ s: s + d * 0.09 });
      self.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  renderVals() {
    var self = this, st = this.state, s = st.s, N = this.N;
    var cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var S = {}, i;
    for (i = 0; i < N; i++) {
      var d = s - i, ad = Math.abs(d);
      S['s' + i] = ad >= 1 ? 'visibility:hidden;opacity:0' : 'opacity:' + cl(1 - ad * 1.7, 0, 1).toFixed(3) + ';transform:translateY(' + (-d * 140).toFixed(1) + 'px) scale(' + (1 - Math.min(ad, 1) * 0.05).toFixed(4) + ');pointer-events:' + (ad < 0.5 ? 'auto' : 'none');
    }
    var sub = function (k) { return cl((s - k + 0.65) / 0.65, 0, 1); };
    var G = {}; for (i = 0; i < N; i++) (function (j) { G['s' + j] = function () { self.to(j, false); }; })(i);
    // manifesto
    var mt = ['Eu construo', 'sistemas inteiros —', 'do layout', 'à API.'], ms = sub(1);
    var mani = mt.map(function (t, k) { var a = cl((ms * 1.1 - k * 0.2) * 3, 0.08, 1); return { t: t, css: 'font-size:' + (k === 3 ? 150 : 110) + 'px;line-height:.98;letter-spacing:-0.02em;opacity:' + a.toFixed(3) + ';transform:translateX(' + ((1 - a) * -40).toFixed(1) + 'px);' + (k === 3 ? 'font-style:italic;color:#4C7DFF' : k === 1 ? 'color:#C9D4EC' : '') }; });
    // método
    var mp = sub(2), pathOff = (1700 * (1 - cl(mp * 1.05, 0, 1))).toFixed(1);
    var nd = [['I', 'Base técnica', 'Arquitetura e código organizado, fácil de manter e escalar.', ['Arquitetura', 'Clean Code'], 96, 520, 0.18], ['II', 'Interface', 'Angular componentizado e responsivo, com UX clara.', ['Angular', 'UI', 'UX'], 520, 380, 0.45], ['III', 'Back-end', 'APIs REST em Laravel, regras de negócio e autenticação.', ['Laravel', 'API REST'], 960, 360, 0.75]];
    var nodes = nd.map(function (n) { var a = cl((mp * 1.05 - n[6]) * 4, 0, 1); return { r: n[0], t: n[1], d: n[2], tags: n[3], css: 'position:absolute;left:calc(96px + (100% - 192px) * ' + ((n[4] - 96) / 1248).toFixed(4) + ');top:' + n[5] + 'px;width:300px;padding:20px 22px;border-radius:20px;background:#0A0F1C;border:1px solid #1D2A47;box-shadow:0 30px 60px rgba(0,0,0,.5);opacity:' + a.toFixed(3) + ';transform:translateY(' + ((1 - a) * 24).toFixed(1) + 'px)' }; });
    // stack
    var LY = [
      ['01', 'Interface', 'O que a pessoa vê e toca: telas componentizadas, responsivas e bem tipadas.', [['Angular', 'Interfaces e aplicações web', 1], ['TypeScript', 'Estrutura, tipagem e manutenção', 1], ['Tailwind CSS', 'Interfaces modernas e responsivas', 0], ['SCSS', 'Estilização avançada e organizada', 0], ['JavaScript', 'Interatividade e lógica no navegador', 0]]],
      ['02', 'Mobile', 'O mesmo cuidado de interface, levado para o celular como app híbrido.', [['Ionic', 'Aplicações mobile híbridas', 1]]],
      ['03', 'Back-end', 'Onde moram as regras: APIs, autenticação, integrações e dados.', [['Laravel', 'APIs, regras de negócio e integrações', 1], ['PHP', 'Back-end e lógica de sistemas', 0], ['Java', 'Sistemas e back-end em Java', 0], ['Spring Boot', 'APIs e aplicações web em Java', 0]]],
      ['04', 'Ambiente & IA', 'O que sustenta o trabalho: ambientes isolados e IA como apoio.', [['Docker', 'Ambientes de desenvolvimento e deploy', 0], ['Codex', 'Apoio na escrita e estrutura de código', 0], ['AI Studio', 'Prototipação e apoio criativo', 0]]]
    ];
    var sel = st.layer || 0, sp = sub(3);
    var layers = LY.map(function (l, k) {
      var on = k === sel, z = (3 - k) * 125 + (on ? 45 : 0), a = cl((sp * 1.1 - (3 - k) * 0.12) * 3, 0, 1);
      return { n: l[0], t: l[1], names: l[3].map(function (x) { return x[0]; }).join(' · '), kc: on ? '#7F9BE0' : '#5C6A86', pick: function () { self.setState({ layer: k }); },
        tab: 'min-height:40px;padding:0 16px;border-radius:999px;cursor:pointer;font:600 13px Inter,sans-serif;transition:background .3s,color .3s;' + (on ? 'background:#F3F5FA;color:#05070C;border:0' : 'background:none;color:#C9D4EC;border:1px solid #2A3757'),
        plate: 'position:absolute;left:-180px;top:-180px;width:360px;height:360px;box-sizing:border-box;padding:30px;border-radius:26px;display:flex;flex-direction:column;justify-content:flex-end;text-align:left;cursor:pointer;transition:transform .6s cubic-bezier(.2,.8,.2,1),background .4s,box-shadow .4s,border-color .4s;transform:translateZ(' + (z * a).toFixed(1) + 'px);opacity:' + a.toFixed(3) + ';border:1px solid ' + (on ? '#4C7DFF' : '#23304D') + ';background:' + (on ? '#173A8C' : '#0B1120') + ';box-shadow:' + (on ? '0 0 60px rgba(76,125,255,.45), 0 30px 60px rgba(0,0,0,.5)' : '0 30px 60px rgba(0,0,0,.55)') };
    });
    var cur = LY[sel];
    var lay = { d: cur[2], tools: cur[3].map(function (x, k) { return { n: x[0], u: x[1], core: !!x[2], css: 'display:flex;align-items:center;gap:14px;padding:13px 0;border-top:1px solid #1D2A47;animation:none' }; }) };
    var marq = 'position:absolute;left:0;top:560px;white-space:nowrap;font-size:170px;line-height:1;color:transparent;-webkit-text-stroke:1px #17223B;transform:translateX(' + (-260 - s * 120).toFixed(1) + 'px);pointer-events:none';
    // newcareers
    var np = sub(4);
    var V = st.ver === 1 ? { t: 'Versão 1 · o TCC (2024)', d: 'Perguntas dinâmicas, cálculo do perfil e resultado final, com cadastro de usuários e histórico. Front e back feitos por mim.', s: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'] } : { t: 'Versão 2 · a reconstrução (hoje)', d: 'Refeita do zero: front em Angular com Tailwind, API em Laravel, MySQL e ambiente em Docker. Identidade nova e versões desktop e mobile.', s: ['Angular', 'Tailwind', 'Laravel', 'MySQL', 'Docker'] };
    var vb = function (on) { return 'min-height:40px;padding:0 16px;border-radius:999px;cursor:pointer;font:600 13px Inter,sans-serif;' + (on ? 'background:#F3F5FA;color:#05070C;border:0' : 'background:none;color:#C9D4EC;border:1px solid #2A3757'); };
    // projetos
    var pp = sub(5);
    var pj = [['Para empresa', 'Sistema de Sorveteria', 'Produtos, pedidos e atendimento.', 'Angular · Laravel · MySQL · 2026', 'https://github.com/Zelbato/pedy'], ['Frontend', 'Clone do Facebook', 'Feed, navegação lateral e contatos.', 'HTML · Tailwind · JS · 2024', 'https://github.com/Zelbato/Clone-Facebook-Tailwindcss'], ['Pessoal', 'Quiz de Programação', 'Perguntas sobre lógica e web.', 'HTML · CSS · JS · 2023', 'https://github.com/Zelbato/Quiz-Programacao', 'https://quizdeprogramacao.netlify.app/'], ['Faculdade', 'Controle de Eventos', 'Eventos, inscrições e perfis de acesso.', 'Spring Boot · Java 21 · PostgreSQL'], ['Faculdade', 'Almoxarifado', 'Gestão de estoque desktop, com relatório técnico.', 'Java · Swing'], ['Faculdade', 'Dashboards de BI', 'Segurança viária e combustíveis em SP.', 'Excel · dados PRF e ANP']];
    var rot = 70 * (1 - pp), R = 760;
    var proj = pj.map(function (p, k) { var ang = (k - 2.5) * 26; var rel = ang + rot, f = Math.cos(rel * Math.PI / 180); return { cat: p[0], t: p[1], d: p[2], s: p[3], u: p[4] || '', site: p[5] || '', n: '0' + (k + 1), kc: p[0] === 'Faculdade' ? '#8E9AB5' : '#7F9BE0', css: 'position:absolute;left:-160px;top:0;width:320px;height:400px;box-sizing:border-box;padding:24px;border-radius:24px;display:flex;flex-direction:column;background:' + (k === 0 ? '#0E2350' : '#0A0F1C') + ';border:1px solid #23304D;transform:rotateY(' + ang + 'deg) translateZ(' + R + 'px);backface-visibility:hidden;opacity:' + cl(0.25 + f * 0.9, 0, 1).toFixed(3) }; });
    // trajetória
    var tp = sub(6);
    var tj = [['2023–24', 'Freelancer', 'Web e design para clientes reais.'], ['2025', 'Analista de Suporte', 'Unifunec · redes e infraestrutura.'], ['2025', 'Suporte Júnior', 'HD Soluções e Tecnologia.'], ['antes', 'Desenvolvedor Web', 'Geminis Soluções · Angular, Laravel, Ionic.'], ['hoje', 'Full Stack autônomo', 'Projetos próprios e para clientes.']];
    var traj = tj.map(function (j, k) { var on = tp >= k / 4 - 0.02; return { y: j[0], t: j[1], d: j[2], css: 'transition:opacity .4s;opacity:' + (on ? 1 : 0.28), dot: on ? 'background:#4C7DFF;box-shadow:0 0 16px #4C7DFF' : 'background:#05070C;border:2px solid #2A3757;box-sizing:border-box' }; });
    // faq
    var fq = [['Você aceita freelas?', 'Sim. Trabalho de forma autônoma e estou com a agenda aberta a projetos e freelas.'], ['Faz front-end e back-end?', 'Faço os dois: interfaces em Angular e APIs em Laravel, além de Java com Spring Boot.'], ['Desenvolve para celular?', 'Sim, com Ionic — e todos os meus sites são pensados para desktop e mobile.'], ['Que tipo de sistema você constrói?', 'Aplicações web completas: do layout à API, com regras de negócio, autenticação e banco de dados.'], ['Onde vejo mais do seu trabalho?', 'No Instagram @heitoraraujo.dev e no site araujo-studio.']];
    var faq = fq.map(function (f, k) { var on = st.faq === k; return { q: f[0], a: f[1], open: on, tog: function () { self.setState({ faq: on ? -1 : k }); }, ic: 'font:300 26px Inter,sans-serif;color:#4C7DFF;transition:transform .3s;transform:rotate(' + (on ? 45 : 0) + 'deg)' }; });
    // timeline
    var labels = ['Início', 'Manifesto', 'Método', 'Stack', 'NewCareers', 'Projetos', 'Trajetória', 'Perguntas', 'Contato'];
    var tl = labels.map(function (l, k) { var f = cl(s - k + 0.5, 0, 1), on = Math.round(Math.min(N - 1, s)) === k; return { l: l, go: function () { self.to(k, false); }, css: 'position:relative;flex:1;min-height:34px;border-radius:8px;border:1px solid ' + (on ? '#4C7DFF' : '#1D2A47') + ';background:#0A0F1C;overflow:hidden;cursor:pointer;color:' + (on ? '#F3F5FA' : '#8E9AB5') + ';font:600 12px Inter,sans-serif', fill: 'position:absolute;left:0;top:0;bottom:0;width:' + (f * 100).toFixed(1) + '%;background:' + (on ? '#1F4FB8' : '#14203A') }; });
    // loading
    var L = st.load, name = 'HEITOR ARAUJO'.split('');
    var letters = name.map(function (c, k) { var a = cl((L / 100) * 1.4 - k * 0.07, 0, 1); return { c: c === ' ' ? ' ' : c, css: 'font-size:36px;letter-spacing:.04em;display:inline-block;opacity:' + a.toFixed(3) + ';transform:translateY(' + ((1 - a) * 26).toFixed(1) + 'px)' }; });
    return {
      S: S, G: G, mani: mani, pathOff: pathOff, nodes: nodes, layers: layers, lay: lay, marq: marq, proj: proj, traj: traj, faq: faq, tl: tl, letters: letters,
      ver: V, vbtn1: vb(st.ver === 1), vbtn2: vb(st.ver === 2), v1: function () { self.setState({ ver: 1 }); }, v2: function () { self.setState({ ver: 2 }); },
      heroImg: 'transform:translateY(' + (-(s) * 60).toFixed(1) + 'px) scale(' + (1 + Math.min(1, s) * 0.06).toFixed(3) + ')',
      deskCss: 'position:absolute;left:0;top:130px;width:min(83%, 1100px);border-radius:14px;overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,.6),0 0 0 1px #23304D;transform:translateX(' + ((1 - np) * 60).toFixed(1) + 'px)',
      phoneCss: 'position:absolute;left:calc(min(83%, 1100px) - min(12.5%, 105px));top:215px;width:min(25%, 210px);padding:8px;background:#0A0F1C;border-radius:34px;box-shadow:0 40px 100px rgba(0,0,0,.7),0 0 0 1px #2A3757;transform:translateY(' + ((1 - np) * 80).toFixed(1) + 'px)',
      ringCss: 'transform:translateZ(-' + 760 + 'px) rotateY(' + rot.toFixed(2) + 'deg)',
      trajBar: 'height:2px;background:#4C7DFF;box-shadow:0 0 12px #4C7DFF;width:' + (cl(tp, 0, 1) * 100).toFixed(1) + '%',
      glow: 'position:absolute;left:' + (900 - s * 90).toFixed(0) + 'px;top:-300px;width:1100px;height:1100px;border-radius:50%;background:radial-gradient(circle,rgba(31,79,184,.32),rgba(31,79,184,0) 62%);pointer-events:none',
      sceneLabel: labels[Math.round(Math.min(N - 1, s))] + ' · ' + (Math.round(Math.min(N - 1, s)) + 1) + '/' + N,
      ringOff: (942.5 * (1 - L / 100)).toFixed(1), pct: L,
      loadCss: 'position:absolute;inset:0;z-index:50;background:#05070C;' + (st.loaded ? '' : 'box-shadow:0 0 0 4000px #05070C;') + 'transition:transform .9s cubic-bezier(.7,0,.2,1);transform:translateY(' + (st.loaded ? '-100%' : '0') + ')',
      wheel: function (e) { if (!self.state.loaded) return; self.to(self.ts + (e.deltaY || e.deltaX) / 650, true); },
      pdown: function (e) { if (e.target.closest && e.target.closest('button,a')) return; self.drag = { y: e.clientY, x: e.clientX, t: self.ts }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { } },
      pmove: function (e) { var d = self.drag; if (!d) return; var r = e.currentTarget.getBoundingClientRect(), k = r.width / 1440 || 1; self.to(d.t + ((d.y - e.clientY) + (d.x - e.clientX)) / k / 520, false); },
      pup: function () { if (!self.drag) return; self.drag = null; self.to(Math.round(Math.min(self.N - 1, self.ts)), false); }
    };
  }
}
