/* Hero archive array — adapted from the RhineLab Hugo theme (MIT), see assets/LICENSE-rhinlab-theme.txt */
(function () {
  'use strict';

  var data = window.__ARCHIVE__;
  var hero = document.getElementById('hero');
  var canvas = document.getElementById('hero-canvas');
  if (!data || !hero || !canvas || !data.posts || !data.posts.length) return;

  var docEl = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var posts = data.posts;
  var postByCode = {};
  posts.forEach(function (p) { postByCode[p.code] = p; });
  var columns = (data.columns || []).filter(function (c) { return c.codes && c.codes.length; });
  if (!columns.length) return;

  var cardImg = new Image();
  var cardImgDark = new Image();
  var cardImgReady = false;
  var cardImgDarkReady = false;
  function kick() { ensureLoop(); if (!rafId && state.visible) render(now(), state.ready); }
  var cardImgUrl = hero.getAttribute('data-card-img');
  var cardImgDarkUrl = hero.getAttribute('data-card-img-dark');
  if (cardImgUrl) { cardImg.onload = function () { cardImgReady = true; kick(); }; cardImg.src = cardImgUrl; }
  if (cardImgDarkUrl) { cardImgDark.onload = function () { cardImgDarkReady = true; kick(); }; cardImgDark.src = cardImgDarkUrl; }

  var W = 4.8;
  var H = 3.3;
  var T = 0.34;
  var COL_STEP = 5.35;
  var ROW_STEP = 0.72;

  var state = {
    col: 0,
    row: 0,
    memory: columns.map(function () { return 0; }),
    viewCol: 0,
    viewRow: 0,
    dragRow: 0,
    rowAnim: null,
    dragging: false,
    cardRect: null,
    waveStart: -10000,
    ready: false,
    visible: true,
    lifts: {}
  };

  var ctx = canvas.getContext('2d');
  var dpr = 1;
  var cw = 0;
  var ch = 0;

  function isReduced() { return docEl.getAttribute('data-motion') === 'reduce'; }
  function isDark() { return docEl.getAttribute('data-theme') === 'dark'; }
  function now() { return performance.now(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return String(n).padStart(2, '0'); }

  var PALETTES = {
    light: {
      front: '#f1ece5', frontHi: '#f8f4ee', side: '#ddd4c9', top: '#fcf9f4',
      edge: 'rgba(140, 126, 108, .42)', edgeHi: 'rgba(255, 255, 255, .55)',
      screw: '#b9afa1', screwHi: '#d8cfc2',
      selFront: '#fdfaf6', selFrontLo: '#f2ebe2', selSide: '#e8dfd5', selTop: '#fffdfa',
      amber: '#c58a5a', amberHi: '#e2b58a', plate: 'rgba(250, 247, 242, .88)', plateLine: 'rgba(150, 138, 122, .35)',
      ink: '#57534b', muted: '#8a857b', ivory: '#ece4da', ivoryLine: 'rgba(146, 132, 114, .38)',
      glow: 'rgba(197, 138, 90, .16)'
    },
    dark: {
      front: '#2b3538', frontHi: '#374549', side: '#1c2528', top: '#404f52',
      edge: 'rgba(160, 176, 178, .28)', edgeHi: 'rgba(220, 232, 230, .18)',
      screw: '#5f6d70', screwHi: '#7d8b8d',
      selFront: '#334246', selFrontLo: '#243034', selSide: '#1f2a2d', selTop: '#46575a',
      amber: '#c5a16b', amberHi: '#e0bd88', plate: 'rgba(20, 28, 31, .78)', plateLine: 'rgba(197, 161, 107, .3)',
      ink: '#dfe3dc', muted: '#a6b0b1', ivory: '#7b898b', ivoryLine: 'rgba(197, 161, 107, .4)',
      glow: 'rgba(197, 161, 107, .14)'
    }
  };

  /* ---------------- projection ---------------- */
  function setupProjector(camPos, lookAt, focal, ax, ay) {
    var fx = lookAt.x - camPos.x, fy = lookAt.y - camPos.y, fz = lookAt.z - camPos.z;
    var fl = Math.hypot(fx, fy, fz) || 1;
    var Fx = fx / fl, Fy = fy / fl, Fz = fz / fl;
    var rl = Math.hypot(Fz, Fx) || 1;
    var Rx = Fz / rl, Rz = -Fx / rl;
    var Ux = Fy * Rz - Fz * 0;
    // trueUp = cross(F, R)
    var tUx = Fy * Rz - Fz * 0; // R.y = 0
    var tUy = Fz * Rx - Fx * Rz;
    var tUz = Fx * 0 - Fy * Rx;
    function proj(x, y, z) {
      var dx = x - camPos.x, dy = y - camPos.y, dz = z - camPos.z;
      var px = dx * Rx + dz * Rz;
      var py = dx * tUx + dy * tUy + dz * tUz;
      var depth = dx * Fx + dy * Fy + dz * Fz;
      if (depth < 0.6) return null;
      var k = focal / depth;
      return [ax + px * k, ay - py * k, depth];
    }
    return proj;
  }

  function poly(points, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }

  function line(a, b, color, lw) {
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 1;
    ctx.stroke();
  }

  /* ---------------- per-card extras ---------------- */
  function waveLift(c, r, t) {
    if (isReduced()) return 0;
    var dr = r - state.row;
    var dc = c - state.col;
    var adr = Math.abs(dr), adc = Math.abs(dc);
    if (adr > 9 || adc > 3) return 0;
    var delay = (adr * 0.085 + adc * 0.055) * 1000;
    var elapsed = t - state.waveStart - delay;
    var T0 = 980;
    if (elapsed <= 0 || elapsed >= T0) return 0;
    var p = Math.sin(Math.PI * elapsed / T0);
    var amp = 0.62 * Math.exp(-adr * 0.22) * Math.exp(-adc * 0.6);
    return amp * p;
  }

  function breath(c, r, t) {
    // idle breathing removed to let the render loop sleep when the scene is still
    return 0;
  }

  function drawCard(c, r, geom, pal, proj, selected, lift, t) {
    var x0 = geom.x - W / 2, x1 = geom.x + W / 2;
    var y0 = lift, y1 = lift + H;
    var z0 = geom.z - T / 2, z1 = geom.z + T / 2;
    var cam = geom.cam;

    var ftl = proj(x0, y1, z0), ftr = proj(x1, y1, z0), fbl = proj(x0, y0, z0), fbr = proj(x1, y0, z0);
    var btl = proj(x0, y1, z1), btr = proj(x1, y1, z1), bbl = proj(x0, y0, z1), bbr = proj(x1, y0, z1);
    if (!ftl || !ftr || !fbl || !fbr) return null;
    var depth = (ftl[2] + ftr[2] + fbl[2] + fbr[2]) / 4;
    // viewport culling keeps mobile fill-rate low
    var minX = Math.min(ftl[0], ftr[0], fbl[0], fbr[0]), maxX = Math.max(ftl[0], ftr[0], fbl[0], fbr[0]);
    var minY = Math.min(ftl[1], ftr[1], fbl[1], fbr[1]), maxY = Math.max(ftl[1], ftr[1], fbl[1], fbr[1]);
    if (maxX < -80 || minX > cw + 80 || maxY < -80 || minY > ch + 80) return null;

    // left / right side face
    if (cam.x < x0 && btl && bbl) poly([ftl, fbl, bbl, btl], pal.side, null);
    if (cam.x > x1 && btr && bbr) poly([ftr, fbr, bbr, btr], pal.side, null);
    // top face
    if (cam.y > y1 && btl && btr) {
      poly([ftl, ftr, btr, btl], selected ? pal.selTop : pal.top, pal.edge, 0.8);
    }
    // front face
    poly([ftl, ftr, fbr, fbl], selected ? pal.selFront : pal.front, pal.edge, 0.9);
    if (!selected) line(ftl, ftr, pal.edgeHi, 0.8);

    return { p: { ftl: ftl, ftr: ftr, fbl: fbl, fbr: fbr }, depth: depth, geom: geom };
  }

  function drawSelectedFace(points, pal, code, t, geomProjScale) {
    var p = points;
    var TL = p.ftl, TR = p.ftr, BL = p.fbl, BR = p.fbr;
    if (!TL || !TR || !BL || !BR) return;
    var ex = { x: (TR[0] - TL[0]) / W, y: (TR[1] - TL[1]) / W };
    var ey = { x: (BL[0] - TL[0]) / H, y: (BL[1] - TL[1]) / H };

    // soft gradient overlay
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(TL[0], TL[1]); ctx.lineTo(TR[0], TR[1]); ctx.lineTo(BR[0], BR[1]); ctx.lineTo(BL[0], BL[1]);
    ctx.closePath();
    ctx.clip();
    var g = ctx.createLinearGradient(TL[0], TL[1], BL[0], BL[1]);
    g.addColorStop(0, pal.selFront);
    g.addColorStop(1, pal.selFrontLo);
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(TL[0], BL[0], TR[0], BR[0]) - 10, Math.min(TL[1], TR[1]) - 10, Math.abs(TR[0] - TL[0]) + Math.abs(BL[0] - TL[0]) + 40, Math.abs(BL[1] - TL[1]) + Math.abs(BR[1] - TR[1]) + 40);

    // centi-world coordinate space on front face
    var ux = ex.x * 0.01, uy = ex.y * 0.01, vx = ey.x * 0.01, vy = ey.y * 0.01;
    ctx.transform(ux, uy, vx, vy, TL[0], TL[1]);
    var U = W * 100, V = H * 100;

    // rendered acrylic card artwork replaces the legacy line-art face;
    // dark theme uses a separately recolored card, not an overlay
    var dark = isDark();
    var faceImg = dark ? cardImgDark : cardImg;
    var faceReady = dark ? cardImgDarkReady : cardImgReady;
    if (faceReady) {
      ctx.drawImage(faceImg, 0, 0, U, V);
      // overprint the live file number onto the printed badge (source card is 640x440)
      var s = U / 640;
      ctx.fillStyle = dark ? 'rgba(20, 26, 28, .92)' : '#E2DED7';
      ctx.fillRect(64 * s, 78 * s, 107 * s, 38 * s);
      ctx.fillStyle = dark ? '#e7ebe4' : '#373430';
      ctx.font = '600 ' + (21 * s) + 'px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('NO.' + code.replace('X-', ''), 69 * s, 105 * s);
      ctx.restore();
      return;
    }

    // amber edge strip (left)
    ctx.fillStyle = pal.amber;
    ctx.fillRect(0, 0, 24, V);

    // label plate
    var plateW = 176, plateH = 88;
    ctx.fillStyle = pal.plate;
    ctx.fillRect(46, 42, plateW, plateH);
    ctx.strokeStyle = pal.plateLine;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(46, 42, plateW, plateH);

    ctx.fillStyle = pal.muted;
    ctx.font = '600 11px "MiSans", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('BLOG KEEP, LLC.', 58, 66);
    ctx.strokeStyle = pal.plateLine;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(182, 55, 28, 14);
    ctx.font = '700 8px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('INFO', 186, 65);
    ctx.fillStyle = pal.ink;
    ctx.font = '600 27px "MiSans", "Microsoft YaHei", sans-serif';
    ctx.fillText('NO.' + code.replace('X-', ''), 58, 112);
    ctx.fillStyle = pal.muted;
    ctx.font = '500 24px "Microsoft YaHei", sans-serif';
    ctx.fillText('∞', 196, 112);

    // optical rings line art
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.ivory;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(214, 208, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = pal.ivoryLine;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(214, 208, 91, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(214, 208, 65, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(214, 208, 78, Math.PI * 0.18, Math.PI * 0.72);
    ctx.stroke();

    ctx.strokeStyle = pal.ivory;
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(358, 122, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = pal.ivoryLine;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(358, 122, 51, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(358, 122, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // screw dots
    ctx.fillStyle = pal.screw;
    [[U - 34, 34, 9], [34, V - 34, 9]].forEach(function (s) {
      ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  /* ---------------- main render ---------------- */
  function render(t, ready) {
    if (!cw || !ch) return;
    var pal = PALETTES[isDark() ? 'dark' : 'light'];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    var reduced = isReduced();
    var colCount = columns.length;
    var maxRows = 0;
    columns.forEach(function (c) { maxRows = Math.max(maxRows, c.codes.length); });
    var minRows = Math.min(10, maxRows);
    var rows = Math.max(minRows, maxRows);
    rows = Math.min(rows, 30);

    // snap animation after release: settle continuously into the chosen row
    if (state.rowAnim) {
      var anim = state.rowAnim;
      var p = Math.min(1, Math.max(0, (t - anim.start) / anim.dur));
      var eased = 1 - Math.pow(1 - p, 3);
      state.dragRow = anim.from + (anim.to - anim.from) * eased;
      if (p >= 1) {
        state.rowAnim = null;
        state.dragRow = 0;
        if (anim.step) {
          state.row = ((state.row + anim.step) % columns[state.col].codes.length + columns[state.col].codes.length) % columns[state.col].codes.length;
          state.memory[state.col] = state.row;
          state.waveStart = now();
          syncSelection(true, anim.step > 0 ? 1 : -1);
        }
      }
    }
    var dragActive = !!(state.rowAnim || state.dragging);

    // smooth view
    if (reduced || !ready) {
      state.viewCol = state.col;
      state.viewRow = state.row + state.dragRow;
    } else {
      state.viewCol += (state.col - state.viewCol) * 0.085;
      var follow = dragActive ? 0.38 : 0.12;
      state.viewRow += (state.row + state.dragRow - state.viewRow) * follow;
    }
    var landscape = cw < 900 && ch < 560 && cw > ch * 1.3;
    var shortPhone = !landscape && cw < 640 && ch < 660;
    var anchorX = cw >= 900 ? cw * 0.355 : (landscape ? cw * 0.71 : cw * 0.5);
    var anchorY = cw >= 900 ? ch * 0.5 : (landscape ? ch * 0.46 : (shortPhone ? ch * 0.30 : ch * 0.36));
    var focal = ch * (cw >= 900 ? 1.32 : (landscape ? 0.95 : (shortPhone ? (cw < 360 ? 0.76 : 0.80) : (cw < 360 ? 0.98 : 1.08))));

    var targetX = (state.viewCol - (colCount - 1) / 2) * COL_STEP;
    var targetZ = state.viewRow * ROW_STEP;
    var lookAt = { x: targetX, y: 1.25, z: targetZ };
    var camPos = { x: lookAt.x - 7.6, y: lookAt.y + 8.2, z: lookAt.z - 17.5 };
    var proj = setupProjector(camPos, lookAt, focal, anchorX, anchorY);

    // selection glow
    var selCol = state.col, selRow = state.row;
    var selectedCode = (columns[selCol].codes[selRow] || '');
    var selX = (selCol - (colCount - 1) / 2) * COL_STEP;
    var selZ = selRow * ROW_STEP;
    var glowPt = proj(selX, 1.2, selZ);
    if (glowPt) {
      var rg = ctx.createRadialGradient(glowPt[0], glowPt[1], 0, glowPt[0], glowPt[1], Math.max(cw, ch) * 0.42);
      rg.addColorStop(0, pal.glow);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, cw, ch);
    }

    // collect cards
    var cards = [];
    for (var c = 0; c < colCount; c++) {
      for (var r = 0; r < rows; r++) {
        var gx = (c - (colCount - 1) / 2) * COL_STEP;
        var gz = r * ROW_STEP;
        var key = c + '_' + r;
        var target = (c === selCol && r === selRow) ? 1 : 0;
        var cur = state.lifts[key] || 0;
        cur += (target - cur) * (reduced || !ready ? 1 : 0.12);
        state.lifts[key] = cur;
        var isSel = (c === selCol && r === selRow);
        var lift = cur * 2.15 + waveLift(c, r, t) + breath(c, r, t);
        cards.push({ c: c, r: r, x: gx, z: gz, lift: lift, sel: isSel });
      }
    }

    // sort far to near (selected excluded from early draw)
    var vx = lookAt.x - camPos.x, vy = lookAt.y - camPos.y, vz = lookAt.z - camPos.z;
    var vl = Math.hypot(vx, vy, vz) || 1;
    var ordered = cards.map(function (card) {
      var dx = card.x - camPos.x, dy = 2 - camPos.y, dz = card.z - camPos.z;
      card.depth = (dx * vx + dy * vy + dz * vz) / vl;
      return card;
    });
    ordered.sort(function (a, b) { return b.depth - a.depth; });

    var selectedCard = null;
    var cam = camPos;
    for (var k = 0; k < ordered.length; k++) {
      var card = ordered[k];
      if (card.depth < 6) continue;
      if (card.sel) { selectedCard = card; continue; }
      drawCard(card.c, card.r, { x: card.x, z: card.z, cam: cam }, pal, proj, false, card.lift, t);
    }
    if (selectedCard) {
      // soft ground shadow
      var basePt = proj(selectedCard.x, 0.02, selectedCard.z);
      if (basePt && basePt[2]) {
        var shScale = focal / basePt[2];
        ctx.save();
        ctx.fillStyle = isDark() ? 'rgba(0, 0, 0, .3)' : 'rgba(70, 54, 36, .13)';
        ctx.beginPath();
        ctx.ellipse(basePt[0] + shScale * 0.6, basePt[1] + shScale * 0.12, W * 0.58 * shScale, H * 0.22 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      state.cardRect = null;
      var res = drawCard(selectedCard.c, selectedCard.r, { x: selectedCard.x, z: selectedCard.z, cam: cam }, pal, proj, true, selectedCard.lift, t);
      if (res) {
        drawSelectedFace(res.p, pal, selectedCode, t);
        // amber top edge
        if (res.p.ftl && res.p.ftr) line(res.p.ftl, res.p.ftr, pal.amberHi, 1.6);
        var pts = [res.p.ftl, res.p.ftr, res.p.fbl, res.p.fbr];
        var x0r = Math.min(pts[0][0], pts[1][0], pts[2][0], pts[3][0]);
        var x1r = Math.max(pts[0][0], pts[1][0], pts[2][0], pts[3][0]);
        var y0r = Math.min(pts[0][1], pts[1][1], pts[2][1], pts[3][1]);
        var y1r = Math.max(pts[0][1], pts[1][1], pts[2][1], pts[3][1]);
        state.cardRect = { x0: x0r - 8, x1: x1r + 8, y0: y0r - 8, y1: y1r + 8 };
      }
    }
  }

  /* ---------------- loop ---------------- */
  var rafId = 0;
  var lastFrame = 0;
  function frameInterval() { return cw < 900 ? 1000 / 30 : 1000 / 60; }

  // true while any motion is still in flight; when false the loop can sleep
  function isAnimating(t) {
    if (state.rowAnim || state.dragging) return true;
    if (t - state.waveStart < 1000) return true;
    if (Math.abs(state.col - state.viewCol) > 0.001) return true;
    if (Math.abs((state.row + state.dragRow) - state.viewRow) > 0.001) return true;
    var selKey = state.col + '_' + state.row;
    for (var k in state.lifts) {
      var target = (k === selKey) ? 1 : 0;
      if (Math.abs(state.lifts[k] - target) > 0.001) return true;
    }
    return false;
  }

  function loop(ts) {
    rafId = 0;
    if (!state.visible || document.hidden) return;
    // skip heavy drawing while a modal or the boot overlay covers the hero
    if (docEl.classList.contains('boot-is-pending') || docEl.classList.contains('modal-open')) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    // frame-rate cap (mobile-first): skip drawing but keep the loop alive if animating
    if (!isReduced()) {
      if (ts - lastFrame < frameInterval() - 1) {
        if (isAnimating(ts)) rafId = requestAnimationFrame(loop);
        return;
      }
      lastFrame = ts;
    }
    render(ts, state.ready);
    if (!isReduced() && isAnimating(ts)) rafId = requestAnimationFrame(loop);
  }
  function ensureLoop() {
    if (!rafId && state.visible && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function resize() {
    var rect = hero.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    rowStepPx = Math.max(78, Math.min(132, ch * 0.13));
    dpr = Math.min(window.devicePixelRatio || 1, cw < 900 ? 1.5 : 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    if (!state.ready) render(now(), false);
  }

  /* ---------------- selection & UI ---------------- */
  var els = {
    colname: $$('[data-hero-colname]'),
    colname2: $$('[data-hero-colname2]'),
    code: $('[data-hero-code]'),
    title: $('[data-hero-title]'),
    cat: $('[data-hero-cat]'),
    summary: $('[data-hero-summary]'),
    access: $('[data-hero-access]'),
    index: $('[data-hero-index]'),
    total: $('[data-hero-total]'),
    colpos: $('[data-hero-colpos]'),
    ticks: $('[data-hero-ticks]')
  };

  function roll(el, text, animate, dir) {
    if (!el) return;
    if (!animate || isReduced()) {
      el.textContent = text;
      el.classList.remove('roll-swap', 'roll-in');
      return;
    }
    if (el._rollText === text) return;
    el._rollText = text;
    el.style.setProperty('--roll', dir < 0 ? '-1' : '1');
    el.classList.remove('roll-in');
    el.classList.add('roll-swap');
    if (el._rollTimer) clearTimeout(el._rollTimer);
    el._rollTimer = setTimeout(function () {
      el.textContent = text;
      el.classList.remove('roll-swap');
      el.classList.add('roll-in');
      el._rollTimer = setTimeout(function () { el.classList.remove('roll-in'); }, 380);
    }, 170);
  }

  function buildTicks() {
    if (!els.ticks) return;
    var col = columns[state.col];
    var html = '';
    var tickLabel = (window.__RL_I18N__ && window.__RL_I18N__.heroTickLabel) || '第 {n} 份档案';
    col.codes.forEach(function (_, i) {
      html += '<button class="tick" type="button" data-tick="' + i + '" aria-label="' + tickLabel.replace('{n}', i + 1) + '"></button>';
    });
    els.ticks.innerHTML = html;
  }

  function syncSelection(animate, dir) {
    var col = columns[state.col];
    var code = col.codes[state.row];
    var post = postByCode[code];
    if (!post) return;
    var d = dir || 0;
    els.colname.forEach(function (el) { el.textContent = col.name; });
    els.colname2.forEach(function (el) { el.textContent = col.name; });
    roll(els.code, post.code, animate, d);
    roll(els.title, post.title, animate, d);
    if (els.title && els.title.tagName === 'A') els.title.setAttribute('href', post.url);
    roll(els.cat, post.tags && post.tags.length ? post.tags.join(' / ') : post.dept, animate, d);
    roll(els.index, pad2(state.row + 1), animate, d);
    if (els.total) els.total.textContent = pad2(col.codes.length);
    if (els.summary) els.summary.textContent = post.summary || '';
    if (els.access) els.access.setAttribute('href', post.url);
    if (els.colpos) els.colpos.textContent = 'COLUMN ' + pad2(state.col + 1) + ' / ' + pad2(columns.length);
    if (els.ticks) {
      $$('.tick', els.ticks).forEach(function (tk) {
        tk.classList.toggle('is-active', Number(tk.getAttribute('data-tick')) === state.row);
      });
    }
  }

  function onChanged(animate, dir) {
    state.waveStart = now();
    syncSelection(animate, dir);
    ensureLoop();
    if (!rafId && state.visible && isReduced()) requestAnimationFrame(function () { render(now(), state.ready); });
  }
  function setCol(i) {
    if (i === state.col) return;
    settleSnap();
    state.memory[state.col] = state.row;
    state.col = (i + columns.length) % columns.length;
    var len = columns[state.col].codes.length;
    state.row = Math.min(state.memory[state.col] || 0, len - 1);
    buildTicks();
    onChanged(true, 0);
  }
  function setRow(i, animate, dir) {
    settleSnap();
    var len = columns[state.col].codes.length;
    var next = ((i % len) + len) % len;
    if (next === state.row) return;
    var d = dir != null ? dir : 0;
    state.row = next;
    state.memory[state.col] = state.row;
    onChanged(animate !== false, d);
  }
  function prevPost() { setRow(state.row - 1, true, -1); }
  function nextPost() { setRow(state.row + 1, true, 1); }
  function prevCol() { setCol(state.col - 1); }
  function nextCol() { setCol(state.col + 1); }

  // buttons
  var bPrev = $('[data-hero-prev]'), bNext = $('[data-hero-next]');
  var bColPrev = $('[data-hero-col-prev]'), bColNext = $('[data-hero-col-next]');
  if (bPrev) bPrev.addEventListener('click', prevPost);
  if (bNext) bNext.addEventListener('click', nextPost);
  if (bColPrev) bColPrev.addEventListener('click', prevCol);
  if (bColNext) bColNext.addEventListener('click', nextCol);
  if (els.ticks) {
    els.ticks.addEventListener('click', function (e) {
      var tk = e.target.closest('.tick');
      if (!tk) return;
      setRow(Number(tk.getAttribute('data-tick')));
    });
  }

  // drag / swipe on hero
  var drag = null;
  var lastSwipe = 0;
  var rowStepPx = 72;

  function rubber(x, cap) { return cap * Math.tanh(x / cap); }
  function scrollToArchive() {
    var sec = document.getElementById('archive');
    if (sec) sec.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
  }

  // live row change while the finger drags: crossing 0.5 row commits the neighbour
  // and subtracts one full row from dragRow so the camera target stays continuous.
  function settleSnap() {
    var a = state.rowAnim;
    if (!a) { state.dragRow = 0; return; }
    state.rowAnim = null;
    if (a.step) {
      var len = columns[state.col].codes.length;
      state.row = ((state.row + a.step) % len + len) % len;
      state.memory[state.col] = state.row;
    }
    state.dragRow = 0;
  }

  // drag follow: one gesture moves at most one card. The camera follows the
// finger up to one row, with rubber-band resistance beyond it or at the ends.
  function applyRowDrag(raw, d) {
    var len = columns[state.col].codes.length;
    var r = raw - d.committed;
    if (r > 0) {
      if (state.row >= len - 1) r = 0.5 + rubber(r - 0.5, 0.26);
      else if (r > 1) r = 1 + rubber(r - 1, 0.08);
    } else if (r < 0) {
      if (state.row <= 0) r = -0.5 - rubber(-r - 0.5, 0.26);
      else if (r < -1) r = -1 - rubber(-r - 1, 0.08);
    }
    state.dragRow = r;
    ensureLoop();
  }

  function finishRowDrag(vy, r, cancelled) {
    var len = columns[state.col].codes.length;
    var dir = 0;
    if (!cancelled) {
      if (r > 0.45) dir = 1;
      else if (r < -0.45) dir = -1;
      else if (r > 0.18 && vy > 2.5) dir = 1;
      else if (r < -0.18 && vy < -2.5) dir = -1;
    }
    if (dir > 0 && state.row >= len - 1) {
      if (!cancelled && r > 0.52) scrollToArchive();
      dir = 0;
    }
    if (dir < 0 && state.row <= 0) dir = 0;
    if (isReduced()) {
      state.dragRow = 0;
      state.rowAnim = null;
      if (dir) setRow(state.row + dir, false, dir);
      if (!rafId) render(now(), state.ready);
      return;
    }
    state.rowAnim = { from: state.dragRow, to: dir, start: now(), dur: dir === 0 ? 260 : 300, step: dir };
    ensureLoop();
  }

  function isDragExcluded(target) {
    return !!(target && target.closest && target.closest('button, input, .hero-count, .hero-column'));
  }

  function beginDrag(x, y, id, isTouch) {
    if (drag) return;
    // cancel an in-flight snap without a visual jump: keep the fractional offset
    var committed = 0;
    if (state.rowAnim) {
      var a = state.rowAnim;
      state.rowAnim = null;
      if (a.step) {
        state.row += a.step;
        state.memory[state.col] = state.row;
        state.waveStart = now();
        syncSelection(true, a.step > 0 ? 1 : -1);
      }
      state.dragRow = state.dragRow - a.step;
      committed = -state.dragRow;
      ensureLoop();
    } else {
      state.dragRow = 0;
    }
    drag = { id: id, isTouch: !!isTouch, x: x, y: y, moved: false, axis: null, lastY: y, lastT: now(), vy: 0, committed: committed };
  }

  function moveDrag(x, y, pointerId) {
    if (!drag) return;
    var dx = x - drag.x, dy = y - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 8) {
      drag.moved = true;
      drag.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      hero.classList.add('is-dragging');
      if (drag.axis === 'y') {
        state.dragging = true;
        if (!drag.isTouch && pointerId != null && hero.setPointerCapture) {
          try { hero.setPointerCapture(pointerId); } catch (err) {}
        }
      }
    }
    if (!drag.moved || drag.axis !== 'y') return;
    var t = now();
    var dt = t - drag.lastT;
    if (dt > 0) {
      var inst = (drag.lastY - y) / rowStepPx / (dt / 1000);
      drag.vy = drag.vy * 0.55 + inst * 0.45;
      drag.lastY = y;
      drag.lastT = t;
    }
    applyRowDrag((drag.y - y) / rowStepPx, drag);
  }

  function finishDrag(x, y, cancelled) {
    if (!drag) return;
    var dx = x - drag.x, dy = y - drag.y;
    var d = drag;
    hero.classList.remove('is-dragging');
    state.dragging = false;
    drag = null;
    if (d.axis === 'y') {
      lastSwipe = now();
      finishRowDrag(d.vy, state.dragRow, cancelled);
      return;
    }
    if (d.moved) lastSwipe = now();
    if (cancelled) return;
    var ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax < 40 && ay < 40) return;
    if (ax > ay * 1.25) {
      if (dx < 0) nextCol(); else prevCol();
    } else {
      if (dy < 0) nextPost(); else prevPost();
    }
  }

  function findTouch(list, id) {
    for (var i = 0; i < list.length; i++) {
      if ('t' + list[i].identifier === id) return list[i];
    }
    return null;
  }

  // Touch gestures are driven by touch events with a non-passive move handler:
  // this reliably blocks native page scrolling during a card swipe on real
  // mobile Chrome even before the pointer-events path gets a chance to run.
  hero.addEventListener('touchstart', function (e) {
    if (drag || e.touches.length !== 1) return;
    if (isDragExcluded(e.target)) return;
    var t = e.touches[0];
    beginDrag(t.clientX, t.clientY, 't' + t.identifier, true);
  }, { passive: true });
  hero.addEventListener('touchmove', function (e) {
    if (!drag || !drag.isTouch) return;
    var t = findTouch(e.touches, drag.id);
    if (!t) return;
    var dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4 && e.cancelable) e.preventDefault();
    moveDrag(t.clientX, t.clientY, null);
  }, { passive: false });
  function onTouchEnd(e) {
    if (!drag || !drag.isTouch) return;
    var t = findTouch(e.changedTouches, drag.id);
    if (!t) return;
    finishDrag(t.clientX, t.clientY, e.type === 'touchcancel');
  }
  hero.addEventListener('touchend', onTouchEnd, { passive: true });
  hero.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Mouse / pen use pointer events; touch pointers are ignored here because
  // the touch handlers above own that gesture.
  hero.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (drag || isDragExcluded(e.target)) return;
    beginDrag(e.clientX, e.clientY, 'p' + e.pointerId, false);
  });
  hero.addEventListener('pointermove', function (e) {
    if (!drag || drag.isTouch || drag.id !== 'p' + e.pointerId) return;
    moveDrag(e.clientX, e.clientY, e.pointerId);
  });
  function onPointerEnd(e) {
    if (!drag || drag.isTouch || drag.id !== 'p' + e.pointerId) return;
    finishDrag(e.clientX, e.clientY, e.type === 'pointercancel');
  }
  hero.addEventListener('pointerup', onPointerEnd);
  hero.addEventListener('pointercancel', onPointerEnd);
  hero.addEventListener('click', function (e) {
    if (now() - lastSwipe < 350 && e.target.closest('a, button')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  hero.addEventListener('click', function (e) {
    if (now() - lastSwipe < 350) return;
    if (e.target.closest('a, button')) return;
    var href = els.access && els.access.getAttribute('href');
    if (!href) return;
    var rect = state.cardRect;
    if (!rect) return;
    var hr = hero.getBoundingClientRect();
    var px = e.clientX - hr.left, py = e.clientY - hr.top;
    if (px >= rect.x0 && px <= rect.x1 && py >= rect.y0 && py <= rect.y1) {
      window.location.href = href;
    }
  });
  $$('[data-hero-scroll]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); scrollToArchive(); });
  });

  // keyboard navigation (only when hero is the dominant viewport content)
  document.addEventListener('keydown', function (e) {
    if (!state.ready) return;
    if (docEl.classList.contains('boot-is-pending')) return;
    if (docEl.classList.contains('modal-open')) return;
    if (document.querySelector('.modal.is-open, dialog[open]')) return;
    var t = e.target || {};
    var tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || t.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var rect = hero.getBoundingClientRect();
    var vh = window.innerHeight || docEl.clientHeight;
    if (!(rect.top < vh * 0.55 && rect.bottom > vh * 0.55)) return;
    if (e.key === 'ArrowUp') { e.preventDefault(); prevPost(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); nextPost(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prevCol(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); nextCol(); }
    else if (e.key === 'Enter') {
      if (tag === 'button' || tag === 'a') return;
      if (els.access && els.access.getAttribute('href')) {
        e.preventDefault();
        window.location.href = els.access.getAttribute('href');
      }
    }
  });

  /* ---------------- observers & boot ---------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      state.visible = entries[0].isIntersecting;
      if (state.visible) ensureLoop();
    }, { threshold: 0.02 });
    io.observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) ensureLoop();
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () { resize(); if (!rafId) render(now(), state.ready); }).observe(hero);
  }
  window.addEventListener('resize', function () { resize(); if (!rafId) render(now(), state.ready); });

  document.addEventListener('rl:ready', function () {
    state.ready = true;
    state.waveStart = now();
    ensureLoop();
    if (!rafId && isReduced()) requestAnimationFrame(function () { render(now(), false); });
  });
  /* home.js repaints the archive objects in place, then announces the switch:
     re-read the current column/post and roll the HUD text to the new language. */
  document.addEventListener('rl:langchange', function () {
    buildTicks();
    syncSelection(true, 0);
    state.waveStart = now();
    ensureLoop();
    if (!rafId && isReduced()) requestAnimationFrame(function () { render(now(), state.ready); });
  });
  if ('MutationObserver' in window) {
    new MutationObserver(function () {
      ensureLoop();
      if (!rafId) render(now(), state.ready);
    }).observe(docEl, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  }

  /* ---------------- init ---------------- */
  hero.style.touchAction = 'none';
  buildTicks();
  syncSelection(false);
  resize();
  render(now(), false);
  ensureLoop();

  if (!docEl.classList.contains('boot-is-pending')) {
    state.ready = true;
    state.waveStart = now();
    ensureLoop();
  }
})();
