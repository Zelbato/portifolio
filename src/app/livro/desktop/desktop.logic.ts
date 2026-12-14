// @ts-nocheck
/* Lógica do livro (gerada a partir do layout). */
import { DCLogic } from '../dc-logic';

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.W = 620; this.H = 820; this.N = 16;
    this.state = { c: 0, turn: null, grab: false };
    this.drag = null; this.anim = null; this.peel = false; this.shift = -310;
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); }
  isRigid(c, dir) { var N = this.N; return (dir > 0 && (c === 0 || c === N - 1)) || (dir < 0 && (c === 1 || c === N)); }
  clampM(t, mx, my) {
    var W = this.W, H = this.H, dx = mx - W, dy = my - t.cy, d = Math.hypot(dx, dy);
    if (d > W) { mx = W + dx * W / d; my = t.cy + dy * W / d; }
    var s2y = H - t.cy, D = Math.hypot(W, H); dx = mx - W; dy = my - s2y; d = Math.hypot(dx, dy);
    if (d > D) { mx = W + dx * D / d; my = s2y + dy * D / d; }
    return [mx, my];
  }
  corner(t) { return [t.dir > 0 ? 2 * this.W : 0, t.cy]; }
  run(fn, dur, ease, done) {
    var self = this, t0 = performance.now();
    this.anim = { done: done };
    var a = this.anim;
    var loop = function (now) {
      if (self.anim !== a) return;
      var k = Math.min(1, (now - t0) / dur), e;
      if (ease === 'back') { var c1 = 1.1, c3 = c1 + 1; e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
      else if (ease === 'io') e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      else e = 1 - Math.pow(1 - k, 3);
      fn(e, k);
      if (k >= 1) { self.anim = null; self.raf = 0; if (a.done) a.done(); return; }
      self.raf = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(loop);
  }
  animM(tx, ty, dur, arc, ease, done) {
    var self = this, t = this.state.turn, fx = t.mx, fy = t.my;
    this.run(function (e, k) {
      var tr = self.state.turn; if (!tr) return;
      var my = fy + (ty - fy) * e + (arc ? (tr.cy === self.H ? -1 : 1) * Math.sin(Math.PI * k) * arc : 0);
      var m = self.clampM(tr, fx + (tx - fx) * e, my);
      var nt = Object.assign({}, tr, { mx: m[0], my: m[1] }); self.state.turn = nt; self.setState({ turn: nt });
    }, dur, ease, done);
  }
  animA(to, dur, ease, done) {
    var self = this, from = this.state.turn.a;
    this.run(function (e) {
      var tr = self.state.turn; if (!tr) return;
      var nt = Object.assign({}, tr, { a: from + (to - from) * e }); self.state.turn = nt; self.setState({ turn: nt });
    }, dur, ease, done);
  }
  newTurn(dir, cy) {
    var c = this.state.c, W = this.W;
    if (this.isRigid(c, dir)) return { rigid: true, dir: dir, a: dir > 0 ? 0 : -180 };
    return { dir: dir, cy: cy, mx: dir > 0 ? 2 * W : 0, my: cy };
  }
  finish(dir) { var nc = this.state.c + dir; this.state.c = nc; this.state.turn = null; this.setState({ c: nc, turn: null }); }
  turnOnce(dir, dur, done) {
    var self = this, t = this.state.turn && this.state.turn.dir === dir ? this.state.turn : null;
    if (!t) { t = this.newTurn(dir, this.H); this.state.turn = t; this.setState({ turn: t }); }
    this.peel = false;
    var end = function () { self.finish(dir); if (done) done(); };
    if (t.rigid) this.animA(dir > 0 ? -180 : 0, dur + 300, 'back', end);
    else this.animM(dir > 0 ? 0 : 2 * this.W, t.cy, dur, 150, 'io', end);
  }
  go(n) {
    var self = this; n = Math.max(0, Math.min(this.N, n));
    if (this.drag || (this.anim && !this.peel)) return;
    if (n === this.state.c) return;
    if ((n === 0 && this.state.c === this.N) || (n === this.N && this.state.c === 0)) return this.flipBook(n);
    if (Math.abs(n - this.state.c) > 1) return this.blockTurn(n);
    var dir = n > this.state.c ? 1 : -1, dur = Math.abs(n - this.state.c) > 1 ? 480 : 880;
    var step = function () { if (self.state.c === n) return; self.turnOnce(dir, dur, step); };
    step();
  }
  blockTurn(n) {
    var self = this, c = this.state.c, N = this.N, dir = n > c ? 1 : -1;
    var t = dir > 0 ? { block: true, dir: 1, a: 0, from: c, to: n, front: c === 0 ? 0 : 2 * c, back: 2 * n - 1, under: n < N ? 2 * n : -1, stat: c > 0 ? 2 * c - 1 : -1 }
                    : { block: true, dir: -1, a: -180, from: c, to: n, front: 2 * n, back: 2 * c - 1, under: n > 0 ? 2 * n - 1 : -1, stat: c < N ? 2 * c : -1 };
    this.peel = false; this.state.turn = t; this.setState({ turn: t });
    this.animA(dir > 0 ? -180 : 0, 1150, 'back', function () { self.state.c = n; self.state.turn = null; self.setState({ c: n, turn: null }); });
  }
  flipBook(n) {
    var self = this, t = { flip: true, k: 0, from: this.state.c };
    this.peel = false; this.state.turn = t; this.setState({ turn: t });
    this.run(function (e) { var tr = self.state.turn; if (!tr) return; var nt = Object.assign({}, tr, { k: e }); self.state.turn = nt; self.setState({ turn: nt }); }, 1000, 'io', function () { self.state.c = n; self.state.turn = null; self.setState({ c: n, turn: null }); });
  }
  world(e) {
    var r = e.currentTarget.getBoundingClientRect(), k = r.width / 1240 || 1;
    return [(e.clientX - r.left) / k - this.shift, (e.clientY - r.top) / k];
  }
  clip(poly, Q, n, keepNeg) {
    var out = [], f = function (p) { var v = (p[0] - Q[0]) * n[0] + (p[1] - Q[1]) * n[1]; return keepNeg ? -v : v; };
    for (var i = 0; i < poly.length; i++) {
      var A = poly[i], B = poly[(i + 1) % poly.length], fa = f(A), fb = f(B);
      if (fa >= 0) out.push(A);
      if ((fa >= 0) !== (fb >= 0)) { var t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    return out;
  }
  renderVals() {
    var self = this, s = this.state, c = s.c, N = this.N, W = this.W, H = this.H, t = s.turn;
    var P = function (pts, ox, oy) { return 'polygon(' + pts.map(function (p) { return (p[0] - ox).toFixed(1) + 'px ' + (p[1] - (oy || 0)).toFixed(1) + 'px'; }).join(',') + ')'; };
    var F = {}, S = {}, i; for (i = 0; i < 2 * N; i++) F['f' + i] = 'display:none';
    ['f0', 'f1', 'f' + (2 * N - 2), 'f' + (2 * N - 1)].forEach(function (k) { S[k] = 'position:absolute;inset:0;pointer-events:none;background:rgba(0,0,0,0)'; });
    var sh = { under: 'display:none', flap: 'display:none', ustrip: '', fstrip: '' };
    var prog = 0;
    var show = function (k, z) { if (k >= 0 && k <= 2 * N - 1) F['f' + k] = 'z-index:' + z; };
    if (!t) {
      if (c === 0) show(0, 10); else if (c === N) show(2 * N - 1, 10); else { show(2 * c - 1, 4); show(2 * c, 4); }
    } else if (t.flip) {
      var fk = t.k, first = fk < 0.5, fromBack = t.from === N;
      show(first ? (fromBack ? 2 * N - 1 : 0) : (fromBack ? 0 : 2 * N - 1), 10);
    } else if (t.block) {
      var ba = t.a, bsn = Math.sin(-ba * Math.PI / 180), nl = Math.min(12, Math.abs(t.to - t.from));
      prog = t.dir > 0 ? -ba / 180 : 1 + ba / 180;
      if (t.stat >= 0) show(t.stat, 4); if (t.under >= 0) show(t.under, 4);
      var edgeR = [], edgeL = [];
      for (var q = 1; q <= nl; q++) { var col = q % 2 ? '#E4E0D6' : '#C9C4B8'; edgeR.push((q * 0.9).toFixed(1) + 'px ' + (q * 0.5).toFixed(1) + 'px 0 ' + col); edgeL.push((-q * 0.9).toFixed(1) + 'px ' + (q * 0.5).toFixed(1) + 'px 0 ' + col); }
      var isBoardF = t.front === 0 || t.front === 2 * N - 2, isBoardB = t.back === 1 || t.back === 2 * N - 1;
      F['f' + t.front] = 'z-index:12;transform-origin:0 50%;transform:rotateY(' + ba.toFixed(2) + 'deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:brightness(' + (1 - 0.3 * bsn).toFixed(3) + ')' + (isBoardF || !edgeR.length ? '' : ';box-shadow:' + edgeR.join(','));
      F['f' + t.back] = 'z-index:12;transform-origin:100% 50%;transform:rotateY(' + (ba + 180).toFixed(2) + 'deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:brightness(' + (1 - 0.3 * bsn).toFixed(3) + ')' + (isBoardB || !edgeL.length ? '' : ';box-shadow:' + edgeL.join(','));
      var onRight = ba > -90;
      sh.under = 'position:absolute;top:0;left:' + (onRight ? W : 0) + 'px;width:' + W + 'px;height:' + H + 'px;z-index:5;pointer-events:none;background:linear-gradient(' + (onRight ? 'to right' : 'to left') + ',rgba(0,0,0,' + (0.5 * bsn + 0.04).toFixed(3) + '),rgba(0,0,0,0) 75%)';
    } else if (t.rigid) {
      var a = t.a, sn = Math.sin(-a * Math.PI / 180), lf = (t.dir > 0 ? c : c - 1);
      prog = -a / 180;
      var front = 2 * lf, back = 2 * lf + 1;
      if (lf === 0) { show(2, 4); } else { show(2 * N - 3, 4); }
      F['f' + front] = 'z-index:12;transform-origin:0 50%;transform:rotateY(' + a.toFixed(2) + 'deg);backface-visibility:hidden;-webkit-backface-visibility:hidden';
      F['f' + back] = 'z-index:12;transform-origin:100% 50%;transform:rotateY(' + (a + 180).toFixed(2) + 'deg);backface-visibility:hidden;-webkit-backface-visibility:hidden';
      S['f' + front] = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,rgba(0,0,0,' + (0.45 * sn).toFixed(3) + '),rgba(255,255,255,' + (0.06 * sn).toFixed(3) + '))';
      S['f' + back] = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(to left,rgba(0,0,0,' + (0.45 * sn).toFixed(3) + '),rgba(255,255,255,' + (0.06 * sn).toFixed(3) + '))';
      var ux = lf === 0 ? W : 0;
      sh.under = 'position:absolute;top:0;left:' + ux + 'px;width:' + W + 'px;height:' + H + 'px;z-index:5;pointer-events:none;background:linear-gradient(' + (lf === 0 ? 'to right' : 'to left') + ',rgba(0,0,0,' + (0.5 * sn * (lf === 0 ? (1 - prog) : prog) + 0.05).toFixed(3) + '),rgba(0,0,0,0) 70%)';
    } else {
      var C = this.corner(t), M = [t.mx, t.my], dir = t.dir;
      var stat = dir > 0 ? 2 * c - 1 : 2 * c, under = dir > 0 ? 2 * c + 2 : 2 * c - 3, turnF = dir > 0 ? 2 * c : 2 * c - 1, flapF = dir > 0 ? 2 * c + 1 : 2 * c - 2;
      show(stat, 4); show(under, 4);
      var dx = C[0] - M[0], dy = C[1] - M[1], L = Math.hypot(dx, dy);
      prog = Math.min(1, Math.abs(M[0] - C[0]) / (2 * W));
      var rect = dir > 0 ? [[W, 0], [2 * W, 0], [2 * W, H], [W, H]] : [[0, 0], [W, 0], [W, H], [0, H]];
      var tx0 = dir > 0 ? W : 0, fx0 = dir > 0 ? 0 : W;
      if (L < 0.5) show(turnF, 6);
      else {
        var n = [dx / L, dy / L], Q = [(C[0] + M[0]) / 2, (C[1] + M[1]) / 2];
        var keep = this.clip(rect, Q, n, true), A = this.clip(rect, Q, n, false);
        F['f' + turnF] = keep.length > 2 ? 'z-index:6;clip-path:' + P(keep, tx0) : 'display:none';
        var nx = n[0], ny = n[1], m00 = -(1 - 2 * nx * nx), m01 = -2 * nx * ny, m10 = 2 * nx * ny, m11 = 1 - 2 * ny * ny;
        var nq = nx * Q[0] + ny * Q[1], tX = (1 - 2 * nx * nx) * 2 * W + 2 * nq * nx, tY = -2 * nx * ny * 2 * W + 2 * nq * ny;
        var e = m00 * fx0 + tX - fx0, f = m10 * fx0 + tY;
        if (A.length > 2) F['f' + flapF] = 'z-index:8;transform-origin:0 0;transform:matrix(' + [m00, m10, m01, m11, e, f].map(function (v) { return v.toFixed(5); }).join(',') + ');clip-path:' + P(A.map(function (p) { return [2 * W - p[0], p[1]]; }), fx0) + ';box-shadow:none;border-radius:0';
        var refl = function (p) { var v = (p[0] - Q[0]) * nx + (p[1] - Q[1]) * ny; return [p[0] - 2 * v * nx, p[1] - 2 * v * ny]; };
        var phi = Math.atan2(-nx, ny) * 180 / Math.PI, k = Math.sin(Math.PI * Math.min(1, prog * 1.1));
        var strip = 'position:absolute;left:' + (Q[0] - 1500).toFixed(1) + 'px;top:' + (Q[1] - 160).toFixed(1) + 'px;width:3000px;height:320px;transform:rotate(' + phi.toFixed(2) + 'deg);';
        sh.under = A.length > 2 ? 'position:absolute;inset:0;z-index:7;pointer-events:none;clip-path:' + P(A, 0) : 'display:none';
        sh.ustrip = strip + 'background:linear-gradient(to bottom,rgba(0,0,0,0) 50%,rgba(0,0,0,' + (0.45 * k + 0.08).toFixed(3) + ') 50%,rgba(0,0,0,0) ' + (58 + 14 * k).toFixed(1) + '%)';
        sh.flap = A.length > 2 ? 'position:absolute;inset:0;z-index:9;pointer-events:none;clip-path:' + P(A.map(refl), 0) : 'display:none';
        sh.fstrip = strip + 'background:linear-gradient(to top,rgba(0,0,0,0) 50%,rgba(0,0,0,' + (0.22 * k).toFixed(3) + ') 50%,rgba(255,255,255,' + (0.18 * k).toFixed(3) + ') 53%,rgba(0,0,0,' + (0.10 * k).toFixed(3) + ') 62%,rgba(0,0,0,0) 72%)';
      }
    }
    // posição do livro
    var shift = c === 0 ? -310 : (c === N ? 310 : 0), bookExtra = '';
    if (t && t.block) { var sf = function (x) { return x === 0 ? -310 : (x === N ? 310 : 0); }; shift = sf(t.from) + (sf(t.to) - sf(t.from)) * prog; }
    else if (t && t.flip) {
      var fb = t.from === N, half = t.k < 0.5, sx = Math.abs(Math.cos(Math.PI * t.k));
      shift = half ? (fb ? 310 : -310) : (fb ? -310 : 310);
      bookExtra = ' translateY(' + (-Math.sin(Math.PI * t.k) * 26).toFixed(1) + 'px) scaleX(' + Math.max(0.002, sx).toFixed(4) + ');transform-origin:' + ((half ? fb : !fb) ? 310 : 930) + 'px 50%';
    }
    else if (t) {
      if (t.dir > 0 && c === 0) shift = -310 * (1 - prog);
      else if (t.dir > 0 && c === N - 1) shift = 310 * prog;
      else if (t.dir < 0 && c === 1) shift = -310 * (1 - prog);
      else if (t.dir < 0 && c === N) shift = 310 * prog;
    }
    this.shift = shift;
    // capa dura, bloco de páginas, cabeceado
    var cloth = 'background-color:#0E2350;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,rgba(0,0,0,.08) 0 1px,transparent 1px 3px);';
    var PL = N - 2, leftLeaves = Math.max(0, Math.min(PL, c - 1)), rightLeaves = Math.max(0, Math.min(PL, N - 1 - c));
    if (c === 0) rightLeaves = PL; if (c === N) leftLeaves = PL;
    if (t && t.flip) { leftLeaves = PL; rightLeaves = PL; }
    if (t && t.block) { var cc2 = prog < 0.5 ? t.from : t.to; leftLeaves = Math.max(0, Math.min(PL, cc2 - 1)); rightLeaves = Math.max(0, Math.min(PL, N - 1 - cc2)); if (cc2 === 0) rightLeaves = PL; if (cc2 === N) leftLeaves = PL; }
    var edges = function (n, sx) { var out = []; for (var j = 1; j <= n * 2; j++) out.push((sx * j * 0.42).toFixed(2) + 'px ' + (j * 0.26).toFixed(2) + 'px 0 ' + (j % 2 ? '#E4E0D6' : '#C9C4B8')); return out.length ? out.join(',') : 'none'; };
    var flipShow = t && t.flip ? ((t.k < 0.5) === (t.from === N) ? 'L' : 'R') : '';
    var opn = function (x) { return x >= 1 && x <= N - 1; };
    var closedL = (t && t.block) ? (t.from === N ? 1 - prog : 0) + (t.to === N ? prog : 0) : flipShow === 'L' ? 1 : flipShow === 'R' ? 0 : (c === N && !t) ? 1 : (t && t.rigid && ((t.dir < 0 && c === N) || (t.dir > 0 && c === N - 1)) ? prog : 0);
    var closedR = (t && t.block) ? (t.from === 0 ? 1 - prog : 0) + (t.to === 0 ? prog : 0) : flipShow === 'R' ? 1 : flipShow === 'L' ? 0 : (c === 0 && !t) ? 1 : (t && t.rigid && ((t.dir > 0 && c === 0) || (t.dir < 0 && c === 1)) ? 1 - prog : 0);
    var openL = (t && t.block) ? (opn(t.from) && (opn(t.to) || prog < 0.5)) || (opn(t.to) && prog >= 0.5) : (t && t.flip) ? false : (c >= 2 && c <= N - 1) || (c === 1 && t && !t.rigid && t.dir > 0) || (c === N && !!t);
    var openR = (t && t.block) ? (opn(t.from) && (opn(t.to) || prog < 0.5)) || (opn(t.to) && prog >= 0.5) : (t && t.flip) ? false : (c >= 1 && c <= N - 2) || (c === 0 && !!t) || (c === N - 1 && t && !t.rigid);
    var X = {
      shadow: 'position:absolute;left:' + (openL || closedL ? -14 : 620) + 'px;right:' + (openR || closedR ? -14 : 620) + 'px;top:-6px;bottom:-30px;border-radius:10px;box-shadow:0 40px 70px rgba(0,0,0,.65),0 12px 24px rgba(0,0,0,.45);z-index:0',
      bL: (openL || closedL) ? 'position:absolute;left:-14px;top:-14px;width:634px;height:848px;border-radius:7px 2px 2px 7px;z-index:1;' + cloth + (closedL ? 'transform:translate(' + (-9 * closedL).toFixed(1) + 'px,' + (9 * closedL).toFixed(1) + 'px)' : '') : 'display:none',
      bR: (openR || closedR) ? 'position:absolute;left:620px;top:-14px;width:634px;height:848px;border-radius:2px 7px 7px 2px;z-index:1;' + cloth + (closedR ? 'transform:translate(' + (9 * closedR).toFixed(1) + 'px,' + (9 * closedR).toFixed(1) + 'px)' : '') : 'display:none',
      sL: (openL || closedL) && leftLeaves ? 'position:absolute;left:0;top:0;width:620px;height:820px;background:#FBFAF6;z-index:2;border-radius:4px 0 0 4px;box-shadow:' + edges(leftLeaves, -1) + (closedL ? ';transform:translate(' + (-4 * closedL).toFixed(1) + 'px,' + (4 * closedL).toFixed(1) + 'px)' : '') : 'display:none',
      sR: (openR || closedR) && rightLeaves ? 'position:absolute;left:620px;top:0;width:620px;height:820px;background:#FBFAF6;z-index:2;border-radius:0 4px 4px 0;box-shadow:' + edges(rightLeaves, 1) + (closedR ? ';transform:translate(' + (4 * closedR).toFixed(1) + 'px,' + (4 * closedR).toFixed(1) + 'px)' : '') : 'display:none',
      hbT: (openL && openR) ? 'position:absolute;left:611px;top:-7px;width:18px;height:8px;z-index:3;border-radius:3px 3px 0 0;background:repeating-linear-gradient(90deg,#1F4FB8 0 3px,#FBFAF6 3px 6px)' : 'display:none',
      hbB: (openL && openR) ? 'position:absolute;left:611px;bottom:-7px;width:18px;height:8px;z-index:3;border-radius:0 0 3px 3px;background:repeating-linear-gradient(90deg,#1F4FB8 0 3px,#FBFAF6 3px 6px)' : 'display:none'
    };
    var tabsDef = [['Capa', 0], ['Sumário', 2], ['Quem sou', 3], ['Como trabalho', 4], ['Projetos', 6], ['Faculdade', 10], ['Contato', 13]];
    var tabs = tabsDef.map(function (x) {
      var on = c === x[1];
      return { label: x[0], go: function () { self.go(x[1]); }, css: 'min-height:36px;padding:0 15px;border-radius:0 0 6px 6px;border:0;cursor:pointer;font:500 12px Inter,sans-serif;transition:background .3s,color .3s;' + (on ? 'background:#1F4FB8;color:#FBFAF6' : 'background:#1A1E27;color:#AEB6C6') };
    });
    var T = {}; for (var pg = 1; pg <= 28; pg++) (function (pp) { T['p' + pp] = function () { self.go(pp % 2 === 0 ? (pp + 2) / 2 : (pp + 1) / 2); }; })(pg);
    var stack = [['Angular', 'principal', 'Front', '1'], ['TypeScript', 'principal', 'Front', '1'], ['JavaScript', '', 'Front', '2,5'], ['Tailwind CSS', '', 'Front', '2,5'], ['SCSS', '', 'Front', '3'], ['Laravel', 'principal', 'Back', '1'], ['Java', '', 'Back', '1'], ['Spring Boot', '', 'Back', '1'], ['PHP', '', 'Back', '2'], ['Docker', '', 'Back', '1'], ['Ionic', 'principal', 'Mobile', '1'], ['Codex', '', 'IA', '2'], ['Google AI Studio', '', 'IA', '1']].map(function (x) { return { n: x[0], s: x[1], a: x[2], y: x[3] }; });
    var pageLabel = c === 0 ? 'capa' : c === N ? 'contracapa' : c === 1 ? 'folha de rosto' : c === N - 1 ? 'página 28 · fim do volume' : 'páginas ' + (2 * c - 2) + ' e ' + (2 * c - 1) + ' de 28';
    return {
      F: F, S: S, X: X, T: T, sh: sh, tabs: tabs, stack: stack, pageLabel: pageLabel, cursor: s.grab ? 'grabbing' : 'grab',
      book: 'position:absolute;inset:0;perspective:2600px;transform:translateX(' + shift.toFixed(1) + 'px)' + bookExtra,
      next: function () { self.go(self.state.c + 1); },
      prev: function () { self.go(self.state.c - 1); },
      restart: function () { self.go(0); },
      pdown: function (e) {
        if (e.target.closest && e.target.closest('button,a')) return;
        if (self.anim && !self.peel) return;
        var p = self.world(e), cc = self.state.c, dir;
        if (p[0] > W && cc < N) dir = 1; else if (p[0] < W && cc > 0) dir = -1; else return;
        self.anim = null; cancelAnimationFrame(self.raf); self.raf = 0; self.peel = false;
        var cur = self.state.turn;
        if (!cur || cur.dir !== dir) cur = self.newTurn(dir, p[1] > H / 2 ? H : 0);
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { }
        self.drag = { dir: dir, p0: p, base: cur.rigid ? [cur.a, 0] : [cur.mx, cur.my], lx: p[0], lt: performance.now(), v: 0, C: cur.rigid ? null : self.corner(cur) };
        self.state.turn = cur; self.setState({ turn: cur, grab: true });
      },
      pmove: function (e) {
        var d = self.drag, p = self.world(e), tr;
        if (!d) {
          if (self.anim && !self.peel) return;
          var cc = self.state.c, zF = cc < N && p[0] > 2 * W - 110 && p[0] < 2 * W + 16, zB = cc > 0 && p[0] < 110 && p[0] > -16;
          if ((zF || zB) && !self.peel && !self.state.turn) {
            var dir = zF ? 1 : -1, nt = self.newTurn(dir, p[1] > H / 2 ? H : 0);
            self.peel = true; self.state.turn = nt; self.setState({ turn: nt });
            if (nt.rigid) self.animA(dir > 0 ? -9 : -171, 420, 'out');
            else self.animM(dir > 0 ? 2 * W - 70 : 70, nt.cy + (nt.cy === H ? -45 : 45), 420, 0, 'out');
          } else if (!zF && !zB && self.peel) self.unpeel();
          return;
        }
        var now = performance.now(), dt = Math.max(1, now - d.lt);
        d.v = 0.75 * d.v + 0.25 * ((p[0] - d.lx) / dt); d.lx = p[0]; d.lt = now;
        tr = self.state.turn;
        if (tr.rigid) {
          var na = Math.max(-180, Math.min(0, d.base[0] + (p[0] - d.p0[0]) * 180 / 1150));
          tr = Object.assign({}, tr, { a: na });
        } else {
          var m = self.clampM(tr, d.base[0] + (p[0] - d.p0[0]), d.base[1] + (p[1] - d.p0[1]));
          tr = Object.assign({}, tr, { mx: m[0], my: m[1] });
        }
        self.state.turn = tr; self.setState({ turn: tr });
      },
      pup: function () {
        var d = self.drag; if (!d) return; self.drag = null;
        var t = self.state.turn; self.setState({ grab: false }); if (!t) return;
        var fling = d.dir > 0 ? -d.v : d.v, prog, done;
        if (t.rigid) prog = d.dir > 0 ? -t.a / 180 : 1 + t.a / 180;
        else prog = Math.abs(t.mx - d.C[0]) / (2 * W);
        done = (prog > 0.45 && fling > -0.3) || (fling > 0.5 && prog > 0.04);
        var fin = function () { self.finish(d.dir); }, back = function () { self.state.turn = null; self.setState({ turn: null }); };
        if (t.rigid) self.animA(done ? (d.dir > 0 ? -180 : 0) : (d.dir > 0 ? 0 : -180), done ? 520 + 600 * (1 - prog) : 300 + 500 * prog, done ? 'back' : 'out', done ? fin : back);
        else if (done) self.animM(d.dir > 0 ? 0 : 2 * W, t.cy, 260 + 520 * (1 - prog), 0, 'out', fin);
        else self.animM(d.C[0], d.C[1], 220 + 420 * prog, 0, 'out', back);
      },
      pleave: function () { if (!self.drag && self.peel) self.unpeel(); }
    };
  }
  unpeel() {
    var self = this, tr = this.state.turn; this.peel = false; if (!tr) return;
    var back = function () { if (!self.drag) { self.state.turn = null; self.setState({ turn: null }); } };
    if (tr.rigid) this.animA(tr.dir > 0 ? 0 : -180, 320, 'out', back);
    else this.animM(tr.dir > 0 ? 2 * this.W : 0, tr.cy, 320, 0, 'out', back);
  }
}
