// @ts-nocheck
/* Lógica do livro (gerada a partir do layout). */
import { DCLogic } from '../dc-logic';

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.W = 460; this.H = 862; this.LAST = 31;
    this.state = { i: 0, turn: null, menu: false };
    this.drag = null; this.anim = null;
  }
  componentDidMount() {
    var self = this;
    this.hint = setTimeout(function () {
      if (self.state.turn || self.drag) return;
      var t = { dir: 1, rigid: true, a: 0 }; self.state.turn = t; self.setState({ turn: t });
      self.animA(-14, 420, 'out', function () { self.animA(0, 520, 'out', function () { self.clear(); }); });
    }, 1400);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); clearTimeout(this.hint); }
  clear() { this.state.turn = null; this.setState({ turn: null }); }
  clampM(cy, mx, my) {
    var W = this.W, H = this.H, dx = mx, dy = my - cy, d = Math.hypot(dx, dy);
    if (d > W) { mx = dx * W / d; my = cy + dy * W / d; }
    var s2 = H - cy, D = Math.hypot(W, H); dx = mx; dy = my - s2; d = Math.hypot(dx, dy);
    if (d > D) { mx = dx * D / d; my = s2 + dy * D / d; }
    return [mx, my];
  }
  run(fn, dur, ease, done) {
    var self = this, t0 = performance.now(), a = { done: done };
    this.anim = a;
    var loop = function (now) {
      if (self.anim !== a) return;
      var k = Math.min(1, (now - t0) / dur), e;
      if (ease === 'back') { var c1 = 1.1, c3 = c1 + 1; e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
      else if (ease === 'io') e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      else e = 1 - Math.pow(1 - k, 3);
      fn(e, k);
      if (k >= 1) { self.anim = null; if (a.done) a.done(); return; }
      self.raf = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(loop);
  }
  set(t) { this.state.turn = t; this.setState({ turn: t }); }
  animM(tx, ty, dur, arc, ease, done) {
    var self = this, t = this.state.turn, fx = t.mx, fy = t.my;
    this.run(function (e, k) {
      var tr = self.state.turn; if (!tr) return;
      var m = self.clampM(tr.cy, fx + (tx - fx) * e, fy + (ty - fy) * e + (arc ? (tr.cy === self.H ? -1 : 1) * Math.sin(Math.PI * k) * arc : 0));
      self.set(Object.assign({}, tr, { mx: m[0], my: m[1] }));
    }, dur, ease, done);
  }
  animA(to, dur, ease, done) {
    var self = this, from = this.state.turn.a;
    this.run(function (e) { var tr = self.state.turn; if (tr) self.set(Object.assign({}, tr, { a: from + (to - from) * e })); }, dur, ease, done);
  }
  rigidFor(dir) { var i = this.state.i; return (dir > 0 && i === 0) || (dir < 0 && i === 1); }
  newTurn(dir, cy) {
    var W = this.W;
    if (this.rigidFor(dir)) return { dir: dir, rigid: true, a: dir > 0 ? 0 : -180 };
    return { dir: dir, cy: cy, mx: dir > 0 ? W : -W, my: cy };
  }
  done(dir) { var ni = this.state.i + dir; this.state.i = ni; this.state.turn = null; this.setState({ i: ni, turn: null }); }
  turnOnce(dir, dur, cb) {
    var self = this, t = this.newTurn(dir, this.H); this.set(t);
    var end = function () { self.done(dir); if (cb) cb(); };
    if (t.rigid) this.animA(dir > 0 ? -180 : 0, dur + 250, 'back', end);
    else this.animM(dir > 0 ? -this.W : this.W, t.cy, dur, 120, 'io', end);
  }
  go(n) {
    var self = this; n = Math.max(0, Math.min(this.LAST, n));
    this.setState({ menu: false });
    if (this.drag || this.anim || n === this.state.i) return;
    if ((n === 0 && this.state.i === this.LAST) || (n === this.LAST && this.state.i === 0)) return this.flipBook(n);
    if (Math.abs(n - this.state.i) > 1) return this.blockTurn(n);
    var dir = n > this.state.i ? 1 : -1, far = Math.abs(n - this.state.i) > 1;
    var step = function () { if (self.state.i === n) return; self.turnOnce(dir, far ? 330 : 760, step); };
    step();
  }
  blockTurn(n) {
    var self = this, i = this.state.i, fwd = n > i;
    this.set(fwd ? { dir: 1, rigid: true, block: true, a: 0, front: i, under: n, nl: n - i } : { dir: -1, rigid: true, block: true, a: -180, front: n, under: i, nl: i - n });
    this.animA(fwd ? -180 : 0, 1050, 'io', function () { self.state.i = n; self.state.turn = null; self.setState({ i: n, turn: null }); });
  }
  flipBook(n) {
    var self = this, from = this.state.i; this.set({ flip: true, k: 0, from: from });
    this.run(function (e) { var tr = self.state.turn; if (tr) self.set(Object.assign({}, tr, { k: e })); }, 950, 'io', function () { self.state.i = n; self.state.turn = null; self.setState({ i: n, turn: null }); });
  }
  world(e) { var r = e.currentTarget.getBoundingClientRect(), k = r.width / this.W || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
  clip(poly, Q, n, neg) {
    var out = [], f = function (p) { var v = (p[0] - Q[0]) * n[0] + (p[1] - Q[1]) * n[1]; return neg ? -v : v; };
    for (var i = 0; i < poly.length; i++) {
      var A = poly[i], B = poly[(i + 1) % poly.length], fa = f(A), fb = f(B);
      if (fa >= 0) out.push(A);
      if ((fa >= 0) !== (fb >= 0)) { var t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    return out;
  }
  renderVals() {
    var self = this, s = this.state, i = s.i, W = this.W, H = this.H, t = s.turn, LAST = this.LAST;
    var P = function (pts, ox) { return 'polygon(' + pts.map(function (p) { return (p[0] - ox).toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')'; };
    var F = {}, k; for (k = 0; k <= LAST; k++) F['f' + k] = 'display:none';
    var show = function (n, z) { if (n >= 0 && n <= LAST) F['f' + n] = 'z-index:' + z; };
    var sh = { under: 'display:none', flap: 'display:none', ustrip: '', fstrip: '' }, FL = 'display:none';
    var bookT = 'position:absolute;left:0;top:0;width:460px;height:862px;transform-origin:0 0;perspective:1800px;transform:scale(.8)';
    if (!t) show(i, 4);
    else if (t.flip) {
      var half = t.k < 0.5, sx = Math.max(0.002, Math.abs(Math.cos(Math.PI * t.k)));
      show(half ? t.from : (t.from === LAST ? 0 : LAST), 4);
      bookT = 'position:absolute;left:0;top:0;width:460px;height:862px;transform-origin:0 0;perspective:1800px;transform:translate(' + (184 * (1 - sx)).toFixed(1) + 'px,' + (-Math.sin(Math.PI * t.k) * 18).toFixed(1) + 'px) scale(' + (0.8 * sx).toFixed(4) + ',.8)';
    }
    else if (t.rigid) {
      var a = t.a, sn = Math.sin(-a * Math.PI / 180);
      show(t.under != null ? t.under : 1, 4);
      var fr = t.front != null ? t.front : 0, ed = [];
      if (t.block && fr !== 0) for (var q = 1; q <= Math.min(12, Math.ceil(t.nl / 2)); q++) ed.push((q * 0.9).toFixed(1) + 'px ' + (q * 0.5).toFixed(1) + 'px 0 ' + (q % 2 ? '#E4E0D6' : '#C9C4B8'));
      F['f' + fr] = 'z-index:10;transform-origin:0 50%;transform:rotateY(' + a.toFixed(2) + 'deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:brightness(' + (1 - 0.35 * sn).toFixed(3) + ')' + (ed.length ? ';box-shadow:' + ed.join(',') : '');
      sh.under = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;z-index:5;pointer-events:none;background:linear-gradient(to right,rgba(0,0,0,' + (0.5 * sn * (1 + a / 180)).toFixed(3) + '),rgba(0,0,0,0) 70%)';
    } else {
      var turnF = t.dir > 0 ? i : i - 1, under = t.dir > 0 ? i + 1 : i;
      show(under, 4);
      var C = [W, t.cy], dx = C[0] - t.mx, dy = C[1] - t.my, L = Math.hypot(dx, dy);
      var prog = Math.min(1, (W - t.mx) / (2 * W));
      if (L < 0.5) show(turnF, 6);
      else {
        var n = [dx / L, dy / L], Q = [(C[0] + t.mx) / 2, (C[1] + t.my) / 2], rect = [[0, 0], [W, 0], [W, H], [0, H]];
        var keep = this.clip(rect, Q, n, true), A = this.clip(rect, Q, n, false);
        F['f' + turnF] = keep.length > 2 ? 'z-index:6;clip-path:' + P(keep, 0) : 'display:none';
        var nx = n[0], ny = n[1], m00 = -(1 - 2 * nx * nx), m01 = -2 * nx * ny, m10 = 2 * nx * ny, m11 = 1 - 2 * ny * ny, nq = nx * Q[0] + ny * Q[1];
        var Ex = -W, e = m00 * Ex + 2 * nq * nx - Ex, f = m10 * Ex + 2 * nq * ny;
        if (A.length > 2) FL = 'position:absolute;left:' + (-W) + 'px;top:0;width:' + W + 'px;height:' + H + 'px;z-index:8;background:#EFECE4;transform-origin:0 0;transform:matrix(' + [m00, m10, m01, m11, e, f].map(function (v) { return v.toFixed(5); }).join(',') + ');clip-path:' + P(A.map(function (p) { return [W - p[0], p[1]]; }), 0);
        var refl = function (p) { var v = (p[0] - Q[0]) * nx + (p[1] - Q[1]) * ny; return [p[0] - 2 * v * nx, p[1] - 2 * v * ny]; };
        var phi = Math.atan2(-nx, ny) * 180 / Math.PI, kk = Math.sin(Math.PI * Math.min(1, prog * 1.1));
        var strip = 'position:absolute;left:' + (Q[0] - 1500).toFixed(1) + 'px;top:' + (Q[1] - 160).toFixed(1) + 'px;width:3000px;height:320px;transform:rotate(' + phi.toFixed(2) + 'deg);';
        sh.under = A.length > 2 ? 'position:absolute;inset:0;z-index:7;pointer-events:none;clip-path:' + P(A, 0) : 'display:none';
        sh.ustrip = strip + 'background:linear-gradient(to bottom,rgba(0,0,0,0) 50%,rgba(0,0,0,' + (0.45 * kk + 0.08).toFixed(3) + ') 50%,rgba(0,0,0,0) ' + (58 + 14 * kk).toFixed(1) + '%)';
        sh.flap = A.length > 2 ? 'position:absolute;left:-460px;top:0;width:920px;height:862px;z-index:9;pointer-events:none;clip-path:' + P(A.map(refl), -460) : 'display:none';
        sh.fstrip = 'position:absolute;left:' + (Q[0] + 460 - 1500).toFixed(1) + 'px;top:' + (Q[1] - 160).toFixed(1) + 'px;width:3000px;height:320px;transform:rotate(' + phi.toFixed(2) + 'deg);background:linear-gradient(to top,rgba(0,0,0,0) 50%,rgba(0,0,0,' + (0.22 * kk).toFixed(3) + ') 50%,rgba(255,255,255,' + (0.2 * kk).toFixed(3) + ') 53%,rgba(0,0,0,' + (0.12 * kk).toFixed(3) + ') 64%,rgba(0,0,0,0) 74%)';
      }
    }
    var left = Math.max(0, 29 - Math.max(i, 1)), lay = [];
    for (k = 1; k <= Math.min(14, Math.ceil(left / 2)); k++) lay.push((k * 0.6).toFixed(1) + 'px ' + (k * 0.35).toFixed(1) + 'px 0 ' + (k % 2 ? '#E4E0D6' : '#C9C4B8'));
    var stackCss = 'position:absolute;left:0;top:0;width:460px;height:862px;background:#FBFAF6;border-radius:0 5px 5px 0;z-index:1;box-shadow:' + (lay.length ? lay.join(',') : 'none');
    var tabsDef = [['Capa', 0, ''], ['Sumário', 3, '2'], ['Parte I · Quem sou', 5, '4'], ['Parte II · Como trabalho', 8, '7'], ['Parte III · Projetos', 12, '11'], ['Parte IV · Faculdade', 20, '19'], ['Posfácio · Contato', 26, '25']];
    var tabs = tabsDef.map(function (x) {
      var on = i === x[1];
      return { label: x[0], pg: x[2], go: function () { self.go(x[1]); }, css: 'display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;padding:0 4px;border:0;border-top:1px solid #E2DED5;background:none;cursor:pointer;text-align:left;font:' + (on ? 'italic ' : '') + '19px EB Garamond,serif;color:' + (on ? '#1F4FB8' : '#141414') };
    });
    var stack = [['Angular', 'principal', 'Front', '1'], ['TypeScript', 'principal', 'Front', '1'], ['JavaScript', '', 'Front', '2,5'], ['Tailwind CSS', '', 'Front', '2,5'], ['SCSS', '', 'Front', '3'], ['Laravel', 'principal', 'Back', '1'], ['Java', '', 'Back', '1'], ['Spring Boot', '', 'Back', '1'], ['PHP', '', 'Back', '2'], ['Docker', '', 'Back', '1'], ['Ionic', 'principal', 'Mobile', '1'], ['Codex', '', 'IA', '2'], ['Google AI Studio', '', 'IA', '1']].map(function (x) { return { n: x[0], s: x[1], a: x[2], y: x[3] }; });
    var T = {}; for (var pg = 1; pg <= 28; pg++) (function (pp) { T['p' + pp] = function () { self.go(pp + 1); }; })(pg);
    var pageLabel = i === 0 ? 'capa' : i === 1 || i === 30 ? 'guarda' : i === 31 ? 'contracapa' : 'página ' + (i - 1) + ' de 28';
    return {
      F: F, FL: FL, sh: sh, bookT: bookT, stack: stack, T: T, tabs: tabs, menu: s.menu, stackCss: stackCss, pageLabel: pageLabel,
      next: function () { self.go(self.state.i + 1); }, prev: function () { self.go(self.state.i - 1); }, restart: function () { self.go(0); },
      toggleMenu: function () { self.setState({ menu: !self.state.menu }); },
      pdown: function (e) {
        if (e.target.closest && e.target.closest('button,a')) return;
        if (self.anim) { if (self.state.turn && self.state.turn.rigid && self.state.i === 0) { self.anim = null; self.clear(); } else return; }
        var p = self.world(e), ii = self.state.i, dir;
        if (p[0] > W * 0.45 && ii < LAST) dir = 1; else if (p[0] <= W * 0.45 && ii > 0) dir = -1; else if (ii < LAST) dir = 1; else return;
        var cur = self.newTurn(dir, p[1] > H / 2 ? H : 0);
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { }
        self.drag = { dir: dir, p0: p, base: cur.rigid ? [cur.a, 0] : [cur.mx, cur.my], lx: p[0], lt: performance.now(), v: 0 };
        self.set(cur);
      },
      pmove: function (e) {
        var d = self.drag; if (!d) return;
        var p = self.world(e), now = performance.now(), dt = Math.max(1, now - d.lt), tr = self.state.turn;
        d.v = 0.75 * d.v + 0.25 * ((p[0] - d.lx) / dt); d.lx = p[0]; d.lt = now;
        if (tr.rigid) tr = Object.assign({}, tr, { a: Math.max(-180, Math.min(0, d.base[0] + (p[0] - d.p0[0]) * 180 / 520)) });
        else { var m = self.clampM(tr.cy, d.base[0] + (p[0] - d.p0[0]) * 1.8, d.base[1] + (p[1] - d.p0[1]) * 1.3); tr = Object.assign({}, tr, { mx: m[0], my: m[1] }); }
        self.set(tr);
      },
      pup: function () {
        var d = self.drag; if (!d) return; self.drag = null;
        var t = self.state.turn; if (!t) return;
        var fling = d.dir > 0 ? -d.v : d.v, prog;
        if (t.rigid) prog = d.dir > 0 ? -t.a / 180 : 1 + t.a / 180;
        else prog = d.dir > 0 ? (W - t.mx) / (2 * W) : (t.mx + W) / (2 * W);
        var ok = (prog > 0.4 && fling > -0.3) || (fling > 0.35 && prog > 0.04);
        var fin = function () { self.done(d.dir); };
        if (t.rigid) self.animA(ok ? (d.dir > 0 ? -180 : 0) : (d.dir > 0 ? 0 : -180), ok ? 480 + 500 * (1 - prog) : 280 + 400 * prog, ok ? 'back' : 'out', ok ? fin : function () { self.clear(); });
        else if (ok) self.animM(d.dir > 0 ? -W : W, t.cy, 240 + 460 * (1 - prog), 0, 'out', fin);
        else self.animM(d.dir > 0 ? W : -W, t.cy, 220 + 380 * prog, 0, 'out', function () { self.clear(); });
      }
    };
  }
}
