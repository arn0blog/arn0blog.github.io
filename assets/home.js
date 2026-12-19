(function () {
  "use strict";

  var root = document.documentElement;

  var COLUMNS = [
    { en: "DEPLOYMENT", name: "部署实践", docs: ["X-013", "X-017", "X-020", "X-018"] },
    { en: "SECURITY", name: "安全加固", docs: ["X-005", "X-010", "X-009", "X-007"] },
    { en: "OPTIMIZATION", name: "性能效率", docs: ["X-011", "X-026", "X-014", "X-004"] },
    { en: "BLOG TINKERING", name: "博客折腾", docs: ["X-023", "X-008", "X-022", "X-021"] },
    { en: "ESSAYS", name: "阅读与随想", docs: ["X-027", "X-025", "X-028", "X-024"] }
  ];

  var B = "https://blog.arn0.org/post/";
  var DOCS = {
    "X-013": { t: "腾讯云CI自动构建Hexo", d: "Hexo", dt: "2019-12-25", u: B + "%E8%85%BE%E8%AE%AF%E4%BA%91ci%E8%87%AA%E5%8A%A8%E6%9E%84%E5%BB%BAhexo/", s: "从 Jenkinsfile 到 Coding 域名绑定，用腾讯云 CI 自动构建并发布 Hexo 博客的完整流程。" },
    "X-017": { t: "Hexo 部署到自己的服务器", d: "Hexo", dt: "2020-02-02", u: B + "hexo-%E9%83%A8%E7%BD%B2%E5%88%B0%E8%87%AA%E5%B7%B1%E7%9A%84%E6%9C%8D%E5%8A%A1%E5%99%A8/", s: "自建 WebServer、SSL 证书与 webhook 自动部署，把 Hexo 搬到自己的服务器上。" },
    "X-020": { t: "服务器部署Hexo-admin", d: "Hexo", dt: "2020-03-10", u: B + "%E6%9C%8D%E5%8A%A1%E5%99%A8%E9%83%A8%E7%BD%B2hexo-admin/", s: "用 Hexo-admin 搭建在线写作后台，配合 pm2、Caddy 与 Systemd 完成部署。" },
    "X-018": { t: "使用CMS管理Hexo文章", d: "CMS", dt: "2020-02-07", u: B + "%E4%BD%BF%E7%94%A8cms%E7%AE%A1%E7%90%86hexo%E6%96%87%E7%AB%A0/", s: "接入 Netlify CMS 与 Identity，让静态博客也能拥有在线可视化编辑体验。" },
    "X-005": { t: "WordPress博客安全优化", d: "Wordpress", dt: "2019-11-18", u: B + "wordpress%E5%8D%9A%E5%AE%A2%E5%AE%89%E5%85%A8%E4%BC%98%E5%8C%96/", s: "从操作系统与 LNMP 基础加固到 WordPress 自身，系统梳理博客安全防护要点。" },
    "X-010": { t: "GCP 防火墙只允许CDN IP访问 保护源站", d: "GCP", dt: "2019-11-18", u: B + "gcp-%E9%98%B2%E7%81%AB%E5%A2%99%E5%8F%AA%E5%85%81%E8%AE%B8cdn-ip%E8%AE%BF%E9%97%AE-%E4%BF%9D%E6%8A%A4%E6%BA%90%E7%AB%99/", s: "在 GCP 防火墙上只放行 CDN 回源 IP，防止源站被绕过 CDN 直接攻击。" },
    "X-009": { t: "Nginx只允许CDN IP访问 隐藏原站", d: "Nginx", dt: "2019-11-18", u: B + "nginx%E5%8F%AA%E5%85%81%E8%AE%B8cdn-ip%E8%AE%BF%E9%97%AE-%E9%9A%90%E8%97%8F%E5%8E%9F%E7%AB%99/", s: "提取 CDN 回源 IP 写入 Nginx 白名单，让源站只接受来自 CDN 的请求。" },
    "X-007": { t: "Nginx禁止IP直接访问，只允许域名访问", d: "Nginx", dt: "2019-11-18", u: B + "nginx%E7%A6%81%E6%AD%A2ip%E7%9B%B4%E6%8E%A5%E8%AE%BF%E9%97%AE%E5%8F%AA%E5%85%81%E8%AE%B8%E5%9F%9F%E5%90%8D%E8%AE%BF%E9%97%AE/", s: "关闭 Nginx 空主机头，避免服务器被恶意域名指向与扫描探测。" },
    "X-011": { t: "Wordpress 速度优化之 Cloudflare Workers 提高 WordPress 速度", d: "Wordpress", dt: "2019-11-18", u: B + "wordpress-%E9%80%9F%E5%BA%A6%E4%BC%98%E5%8C%96%E4%B9%8B-cloudflare-workers-%E6%8F%90%E9%AB%98-wordpress-%E9%80%9F%E5%BA%A6/", s: "借助 Cloudflare Workers 拦截并缓存请求，提升 WordPress 访问速度。" },
    "X-026": { t: "记 | 修复Jsdelivr静态资源", d: "笔记", dt: "2020-05-19", u: B + "fix_jsdelivr_res/", s: "排查 jsDelivr 静态资源集体失效的原因，并通过发布版本的方式修复引用。" },
    "X-014": { t: "Make快速提交代码到远程仓库", d: "Git", dt: "2019-12-26", u: B + "make%E5%BF%AB%E9%80%9F%E6%8F%90%E4%BA%A4%E4%BB%A3%E7%A0%81%E5%88%B0%E8%BF%9C%E7%A8%8B%E4%BB%93%E5%BA%93/", s: "写一个 Makefile，把保存、提交与推送浓缩成一行命令。" },
    "X-004": { t: "Linux下减少SSD磨损", d: "Linux", dt: "2019-11-18", u: B + "linux%E4%B8%8B%E5%87%8F%E5%B0%91ssd%E7%A3%A8%E6%8D%9F/", s: "调整 swap 与挂载参数，把高频写入交给内存，延长 SSD 寿命。" },
    "X-023": { t: "Halo主题定制——寒山启用DisqusJS", d: "Halo", dt: "2020-04-12", u: B + "halo%E4%B8%BB%E9%A2%98%E5%AE%9A%E5%88%B6%E5%AF%92%E5%B1%B1%E5%90%AF%E7%94%A8disqusjs/", s: "为 Halo 寒山主题接入 DisqusJS，处理配置、PJAX 与夜间模式等细节。" },
    "X-008": { t: "非官方 · Sakura不完全配置教程", d: "Sakura", dt: "2019-11-18", u: B + "unofficial_--sakura_incomplete_configuration_tutorial/", s: "整理 Sakura 主题高频问题：时光轴、带头像友链页面与导航栏图标。" },
    "X-022": { t: "Halo你好，Hexo再见。", d: "Halo", dt: "2020-04-11", u: B + "hello-halo/", s: "记录从 Hexo 迁移到 Halo 的过程，以及一款个人博客系统的真实需求。" },
    "X-021": { t: "又换主题了", d: "Hexo", dt: "2020-03-11", u: B + "change-to-sakura-theme/", s: "从 Suka 到 Sakura，聊聊兜兜转转又换回旧主题的心路历程。" },
    "X-027": { t: "书摘 | 《社会契约论》第十章 论政府的滥用权力和衰退的倾向", d: "书摘", dt: "2020-05-29", u: B + "the-social-contract-chapter10/", s: "卢梭《社会契约论》第十章全文摘录：论政府的滥用权力与衰退倾向。" },
    "X-025": { t: "【伪开箱】 WIFI版小米智能插座", d: "生活", dt: "2020-04-25", u: B + "%E4%BC%AA%E5%BC%80%E7%AE%B1-wifi%E7%89%88%E5%B0%8F%E7%B1%B3%E6%99%BA%E8%83%BD%E6%8F%92%E5%BA%A7/", s: "一次没有开箱图的伪开箱，以及被说明书坑到的智能插座配网经历。" },
    "X-028": { t: "2020 World Error Responses", d: "随想", dt: "2020-12-31", u: B + "2020-server-error-responses/", s: "写在魔幻 2020 年末的年度随想：疫情、工作与生活的一些牢骚话。" },
    "X-024": { t: "为页面添加COVID-19疫情地图", d: "生活", dt: "2020-04-14", u: B + "page-add-covid-19-map/", s: "用现成组件给页面嵌入疫情地图，并记录尺寸调整与嵌入过程。" }
  };

  var ALL = [];
  COLUMNS.forEach(function (col, ci) {
    col.docs.forEach(function (code, ri) {
      ALL.push({ code: code, col: ci, row: ri, colName: col.name, en: col.en, doc: DOCS[code] });
    });
  });

  function mod(n, m) { return ((n % m) + m) % m; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dots(date) { return date.replace(/-/g, "."); }

  var reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem("rl-prefs") || "{}") || {}; } catch (_) { prefs = {}; }
  var reduceMotion = false;
  var dark = false;

  var el = {
    terminal: document.getElementById("terminal"),
    canvas: document.getElementById("archive-canvas"),
    colEn: document.getElementById("hero-col-en"),
    code: document.getElementById("file-code"),
    title: document.getElementById("doc-title"),
    cat: document.getElementById("doc-cat"),
    summary: document.getElementById("doc-summary"),
    access: document.getElementById("access-link"),
    index: document.getElementById("hero-index"),
    total: document.getElementById("hero-total"),
    colIndex: document.getElementById("hero-col-index"),
    colName: document.getElementById("hero-col-name"),
    ticks: document.getElementById("hero-ticks"),
    clock: document.getElementById("clock"),
    boot: document.getElementById("boot"),
    indexModal: document.getElementById("index-modal"),
    settingsModal: document.getElementById("settings-modal"),
    searchInput: document.getElementById("search-input"),
    searchResults: document.getElementById("search-results"),
    searchCount: document.getElementById("search-count"),
    searchEmpty: document.getElementById("search-empty"),
    prefDark: document.getElementById("pref-dark"),
    prefMotion: document.getElementById("pref-motion"),
    prefGrain: document.getElementById("pref-grain")
  };

  var selC = 0, selR = 0;
  var memRows = [null, null, null, null, null];
  var lastInteraction = 0;

  function currentEntry() {
    var col = COLUMNS[mod(selC, COLUMNS.length)];
    return { col: col, colIdx: mod(selC, COLUMNS.length), row: mod(selR, col.docs.length), doc: DOCS[col.docs[mod(selR, col.docs.length)]] };
  }

  function rollText(node, text, dir) {
    if (!node || node.getAttribute("data-val") === text) return;
    node.setAttribute("data-val", text);
    var old = node.querySelector(".roll-layer");
    if (reduceMotion || !old || !old.animate) {
      node.textContent = text;
      return;
    }
    if (node._anims) node._anims.forEach(function (a) { a.cancel(); });
    var incoming = document.createElement("span");
    incoming.className = "roll-layer is-in";
    incoming.textContent = text;
    node.appendChild(incoming);
    var sign = dir < 0 ? 1 : -1;
    var opts = { duration: 320, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" };
    var a1 = old.animate([
      { transform: "translateY(0)", opacity: 1 },
      { transform: "translateY(" + (-sign * 105) + "%)", opacity: 0 }
    ], opts);
    var a2 = incoming.animate([
      { transform: "translateY(" + (sign * 105) + "%)", opacity: 0 },
      { transform: "translateY(0)", opacity: 1 }
    ], opts);
    node._anims = [a1, a2];
    a2.finished.then(function () {
      old.remove();
      incoming.classList.remove("is-in");
      a1.cancel();
      a2.cancel();
      node._anims = null;
    }).catch(function () {});
  }

  function updateHUD(dir, instant) {
    var cur = currentEntry();
    var n = cur.col.docs.length;
    if (instant) {
      [[el.code, cur.col.docs[cur.row]], [el.title, cur.doc.t], [el.colName, cur.col.name]].forEach(function (pair) {
        var node = pair[0];
        if (!node) return;
        if (node._anims) node._anims.forEach(function (a) { a.cancel(); });
        node._anims = null;
        node.textContent = pair[1];
        node.setAttribute("data-val", pair[1]);
      });
    }
    rollText(el.code, cur.col.docs[cur.row], dir);
    rollText(el.title, cur.doc.t, dir);
    rollText(el.colName, cur.col.name, dir);
    el.colEn.textContent = cur.col.name;
    el.cat.textContent = cur.doc.d.toUpperCase() + " · " + dots(cur.doc.dt);
    el.summary.textContent = cur.doc.s;
    el.access.setAttribute("href", cur.doc.u);
    el.index.textContent = pad(cur.row + 1);
    el.total.textContent = pad(n);
    el.colIndex.textContent = pad(cur.colIdx + 1);
    Array.prototype.forEach.call(el.ticks.querySelectorAll(".tick"), function (tick, i) {
      tick.setAttribute("aria-current", i === cur.row ? "true" : "false");
      tick.setAttribute("aria-label", "第 " + (i + 1) + " 份档案：" + cur.col.docs[i]);
    });
    el.ticks.setAttribute("aria-label", cur.col.name + " 档案刻度");
  }

  function commit(dir) {
    var prevC = selC, prevR = selR;
    if (dir !== 0) lastInteraction = performance.now();
    if (typeof onSelectionChange === "function") onSelectionChange(prevC, prevR);
    updateHUD(dir || 0, false);
  }

  function selectColumn(delta) {
    selC += delta;
    var ci = mod(selC, COLUMNS.length);
    var n = COLUMNS[ci].docs.length;
    if (memRows[ci] === null) {
      selR = selR - mod(selR, n);
    } else {
      selR = memRows[ci];
    }
    memRows[ci] = selR;
    commit(delta);
  }

  function selectRow(delta) {
    selR += delta;
    memRows[mod(selC, COLUMNS.length)] = selR;
    commit(delta);
  }

  function selectTick(i) {
    var n = COLUMNS[mod(selC, COLUMNS.length)].docs.length;
    var cur = mod(selR, n);
    var diff = i - cur;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    if (!diff) return;
    selR += diff;
    memRows[mod(selC, COLUMNS.length)] = selR;
    commit(diff);
  }

  function selectSlot(c, r) {
    if (c === selC && r === selR) {
      window.location.href = currentEntry().doc.u;
      return;
    }
    var dir = (r - selR) || (c - selC);
    selC = c;
    selR = r;
    memRows[mod(selC, COLUMNS.length)] = selR;
    commit(dir);
  }

  var FONT = '"MiSans","HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  var PAL = {
    light: {
      top: [252, 249, 244], front: [241, 236, 229], frontHi: [248, 244, 238],
      frontLo: [231, 224, 214], side: [221, 212, 201],
      selTop: [255, 253, 250], selFront: [253, 250, 246], selFrontLo: [242, 235, 226],
      selSide: [232, 223, 213], plate: [250, 247, 242],
      plateLine: "rgba(150,138,122,0.35)", ink: [87, 83, 75], muted: [138, 133, 123],
      edge: "rgba(140,126,108,0.42)", edgeHi: "rgba(255,255,255,0.55)",
      amber: [197, 138, 90], amberHi: [226, 181, 138],
      screw: [185, 175, 161], screwHi: [216, 207, 194],
      paper: [234, 229, 225], glow: "rgba(197,138,90,0.10)",
      shadow: "rgba(70,54,36,0.13)"
    },
    dark: {
      top: [64, 79, 82], front: [43, 53, 56], frontHi: [55, 69, 73],
      frontLo: [36, 48, 52], side: [28, 37, 40],
      selTop: [70, 87, 90], selFront: [51, 66, 70], selFrontLo: [36, 48, 52],
      selSide: [31, 42, 45], plate: [20, 28, 31],
      plateLine: "rgba(197,161,107,0.3)", ink: [223, 227, 220], muted: [166, 176, 177],
      edge: "rgba(160,176,178,0.28)", edgeHi: "rgba(220,232,230,0.18)",
      amber: [197, 161, 107], amberHi: [224, 189, 136],
      screw: [95, 109, 112], screwHi: [125, 139, 141],
      paper: [17, 24, 27], glow: "rgba(197,161,107,0.14)",
      shadow: "rgba(0,0,0,0.3)"
    }
  };
  var pal = PAL.light;

  var CARD = { w: 5, h: 3.7, d: 0.34 };
  var PITCH_X = 5.9, PITCH_Z = 0.8;
  var CAM_DIST = 42, AZ = 0.95, EL = 0.33;
  var LIFT = 1.5, WAVE_AMP = 0.3;

  var ctx = el.canvas ? el.canvas.getContext("2d") : null;
  var W = 0, H = 0, focal = 1000, anchorX = 0, anchorY = 0;
  var selLift = { x: 0, v: 0 };
  var falling = [];
  var hover = { c: null, r: null, x: 0, v: 0 };
  var wave = null;
  var hitList = [];
  var dirty = true, visible = true, rafId = null, lastT = 0;

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
  function fogT(depth) { return clamp((depth - (CAM_DIST - 14)) / 34, 0, 1); }
  function fogMix(c, depth) { return rgb(mix(c, pal.paper, fogT(depth) * 0.92)); }

  function basis() {
    var ty = 1.85 + selLift.x;
    var sx = Math.sin(AZ) * Math.cos(EL), sy = Math.sin(EL), sz = Math.cos(AZ) * Math.cos(EL);
    var rx = sz, rz = -sx;
    var rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    return {
      cx: sx * CAM_DIST, cy: ty + sy * CAM_DIST, cz: sz * CAM_DIST,
      fx: -sx, fy: -sy, fz: -sz,
      rx: rx, ry: 0, rz: rz,
      ux: rz * sy, uy: rz * -sx - rx * -sz, uz: rx * -sy
    };
  }

  function project(b, x, y, z) {
    var dx = x - b.cx, dy = y - b.cy, dz = z - b.cz;
    var depth = dx * b.fx + dy * b.fy + dz * b.fz;
    if (depth < 1.2) return null;
    var cx = dx * b.rx + dz * b.rz;
    var cy = dx * b.ux + dy * b.uy + dz * b.uz;
    var s = focal / depth;
    return { x: anchorX + cx * s, y: anchorY - cy * s, z: depth, s: s };
  }

  function liftAt(c, r, now) {
    var lift = 0, i;
    var selected = c === selC && r === selR;
    if (selected) lift += selLift.x;
    for (i = 0; i < falling.length; i++) {
      if (falling[i].c === c && falling[i].r === r) { lift += falling[i].x; break; }
    }
    if (hover.c === c && hover.r === r) lift += hover.x;
    if (wave && !reduceMotion) {
      var dc = c - wave.c, dr = r - wave.r;
      if (dc || dr) {
        var p = (now - wave.start) / 1000 - (Math.abs(dr) + Math.abs(dc) * 2.1) * 0.055;
        if (p > 0 && p < 0.95) {
          lift += WAVE_AMP * Math.exp(-Math.abs(dr) * 0.2) * Math.exp(-Math.abs(dc) * 0.5) * Math.sin(Math.PI * p / 0.95);
        }
      }
    }
    return lift;
  }

  function drawCard(card, now) {
    var faces = card.faces.slice().sort(function (f, g) { return g.depth - f.depth; });
    for (var i = 0; i < faces.length; i++) {
      var f = faces[i], j;
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (j = 1; j < 4; j++) ctx.lineTo(f.pts[j].x, f.pts[j].y);
      ctx.closePath();
      if (f.kind === "front") {
        var grad = ctx.createLinearGradient(f.pts[0].x, f.pts[0].y, f.pts[2].x, f.pts[2].y);
        grad.addColorStop(0, fogMix(card.selected ? pal.selFront : pal.front, f.depth));
        grad.addColorStop(1, fogMix(card.selected ? pal.selFrontLo : pal.frontLo, f.depth));
        ctx.fillStyle = grad;
      } else if (f.kind === "top") {
        ctx.fillStyle = fogMix(card.selected ? pal.selTop : pal.top, f.depth);
      } else {
        ctx.fillStyle = fogMix(card.selected ? pal.selSide : pal.side, f.depth);
      }
      ctx.fill();
      ctx.strokeStyle = pal.edge;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (f.kind === "top") {
        ctx.beginPath();
        ctx.moveTo(f.pts[3].x, f.pts[3].y);
        ctx.lineTo(f.pts[2].x, f.pts[2].y);
        ctx.strokeStyle = pal.edgeHi;
        ctx.stroke();
        if (card.selected) {
          ctx.beginPath();
          ctx.moveTo(f.pts[3].x, f.pts[3].y);
          ctx.lineTo(f.pts[2].x, f.pts[2].y);
          ctx.strokeStyle = rgb(mix(pal.amberHi, pal.paper, fogT(f.depth) * 0.9));
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      if (f.kind === "front" && card.s * CARD.h > 20) drawFront(card, f, now);
    }
    if (card.s * CARD.h > 30) {
      var a = card.p[7], b2 = card.p[6];
      var rr = clamp(card.s * 0.08, 0.6, 2.1);
      ctx.fillStyle = fogMix(pal.screw, card.depth);
      [0.16, 0.84].forEach(function (t) {
        var sx = a.x + (b2.x - a.x) * t, sy = a.y + (b2.y - a.y) * t;
        ctx.beginPath();
        ctx.arc(sx, sy, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx - rr * 0.3, sy - rr * 0.3, rr * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = fogMix(pal.screwHi, card.depth);
        ctx.fill();
        ctx.fillStyle = fogMix(pal.screw, card.depth);
      });
    }
  }

  function drawFront(card, f, now) {
    var p00 = f.pts[3], pTop = f.pts[2], pBot = f.pts[0];
    var ux = (pTop.x - p00.x) / 100, uy = (pTop.y - p00.y) / 100;
    var vx = (pBot.x - p00.x) / 74, vy = (pBot.y - p00.y) / 74;
    ctx.save();
    ctx.transform(ux, uy, vx, vy, p00.x, p00.y);
    ctx.fillStyle = fogMix(pal.plate, f.depth);
    ctx.fillRect(7, 8, 52, 22);
    ctx.strokeStyle = pal.plateLine;
    ctx.lineWidth = 0.6;
    ctx.strokeRect(7, 8, 52, 22);
    ctx.fillStyle = fogMix(pal.ink, f.depth);
    ctx.font = "600 6px " + FONT;
    ctx.fillText("ARN0", 11, 17);
    ctx.font = "500 4.4px " + FONT;
    ctx.fillStyle = fogMix(pal.muted, f.depth);
    ctx.fillText(card.code, 11, 25);
    ctx.strokeRect(43, 11, 12, 7);
    ctx.font = "600 3.4px " + FONT;
    ctx.fillText("INFO", 45, 16);
    ctx.fillStyle = fogMix(pal.ink, f.depth);
    ctx.font = "600 9px " + FONT;
    ctx.fillText("NO." + card.code.replace("X-", ""), 8, 58);
    ctx.fillStyle = fogMix(pal.muted, f.depth);
    ctx.font = "500 3.4px " + FONT;
    ctx.fillText("ARN0 · ANALYSIS OS", 8, 67);
    if (card.selected) {
      ctx.fillStyle = rgb(mix(pal.amber, pal.paper, fogT(f.depth) * 0.9));
      ctx.fillRect(2.2, 6, 1.8, 62);
      if (!reduceMotion) {
        var yy = ((now * 0.00018) % 1.5 - 0.25) * 74;
        ctx.fillStyle = "rgba(255,255,255,0.26)";
        ctx.fillRect(0, yy, 100, 4);
      }
    }
    ctx.restore();
  }

  function render(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    var b = basis(), dc, dr, i;
    var selP = project(b, 0, 1.85 + selLift.x, 0);
    if (selP) {
      var rad = Math.max(70, CARD.w * focal / CAM_DIST);
      var g = ctx.createRadialGradient(selP.x, selP.y, 0, selP.x, selP.y, rad);
      g.addColorStop(0, pal.glow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(selP.x - rad, selP.y - rad, rad * 2, rad * 2);
    }
    var cards = [];
    for (dc = -4; dc <= 5; dc++) {
      for (dr = -3; dr <= 8; dr++) {
        var c = selC + dc, r = selR + dr;
        var ci = mod(c, COLUMNS.length);
        var n = COLUMNS[ci].docs.length;
        var code = COLUMNS[ci].docs[mod(r, n)];
        var lift = liftAt(c, r, now);
        var x = dc * PITCH_X, z = -dr * PITCH_Z;
        var y0 = lift, y1 = lift + CARD.h, hw = CARD.w / 2, hd = CARD.d / 2;
        var p = [
          project(b, x - hw, y0, z - hd), project(b, x + hw, y0, z - hd),
          project(b, x + hw, y0, z + hd), project(b, x - hw, y0, z + hd),
          project(b, x - hw, y1, z - hd), project(b, x + hw, y1, z - hd),
          project(b, x + hw, y1, z + hd), project(b, x - hw, y1, z + hd)
        ];
        var ok = true;
        for (i = 0; i < 8; i++) if (!p[i]) { ok = false; break; }
        if (!ok) continue;
        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (i = 0; i < 8; i++) {
          if (p[i].x < minX) minX = p[i].x;
          if (p[i].x > maxX) maxX = p[i].x;
          if (p[i].y < minY) minY = p[i].y;
          if (p[i].y > maxY) maxY = p[i].y;
        }
        if (maxX < -60 || minX > W + 60 || maxY < -60 || minY > H + 60) continue;
        var depth = 0;
        for (i = 0; i < 8; i++) depth += p[i].z;
        depth /= 8;
        var faces = [];
        faces.push({ pts: [p[4], p[5], p[6], p[7]], kind: "top", depth: (p[4].z + p[5].z + p[6].z + p[7].z) / 4 });
        faces.push({ pts: [p[3], p[2], p[6], p[7]], kind: "front", depth: (p[3].z + p[2].z + p[6].z + p[7].z) / 4 });
        if (b.cx > x + hw) faces.push({ pts: [p[1], p[2], p[6], p[5]], kind: "side", depth: (p[1].z + p[2].z + p[6].z + p[5].z) / 4 });
        else if (b.cx < x - hw) faces.push({ pts: [p[0], p[3], p[7], p[4]], kind: "side", depth: (p[0].z + p[3].z + p[7].z + p[4].z) / 4 });
        cards.push({ c: c, r: r, code: code, depth: depth, faces: faces, p: p, s: focal / depth, selected: c === selC && r === selR });
      }
    }
    cards.sort(function (a, b2) { return b2.depth - a.depth; });
    hitList = [];
    for (i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.selected) {
        var sp = project(b, (card.c - selC) * PITCH_X, 0.02, -(card.r - selR) * PITCH_Z);
        if (sp) {
          ctx.fillStyle = pal.shadow;
          ctx.beginPath();
          ctx.ellipse(sp.x + card.s * 0.6, sp.y + card.s * 0.12, CARD.w * 0.58 * card.s, CARD.h * 0.22 * card.s, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawCard(card, now);
      if (card.s * CARD.h > 16) {
        hitList.push({ c: card.c, r: card.r, front: card.faces[1].pts, top: card.faces[0].pts });
      }
    }
    if (wave && now - wave.start > 1700) wave = null;
  }

  function onSelectionChange(prevC, prevR) {
    if (!reduceMotion && (selLift.x > 0.004 || Math.abs(selLift.v) > 0.02)) {
      falling.push({ c: prevC, r: prevR, x: selLift.x, v: selLift.v });
      if (falling.length > 8) falling.shift();
    }
    if (!reduceMotion) wave = { c: selC, r: selR, start: performance.now() };
    hover.c = null;
    hover.r = null;
    requestTick();
  }

  function frame(t) {
    rafId = null;
    var dt = lastT ? Math.min((t - lastT) / 1000, 0.033) : 0.016;
    lastT = t;
    var i, active = false;
    if (!reduceMotion) {
      var k = 34, damp = 2 * Math.sqrt(k) * 0.92, a;
      a = -k * (selLift.x - LIFT) - damp * selLift.v;
      selLift.v += a * dt;
      selLift.x += selLift.v * dt;
      if (Math.abs(selLift.x - LIFT) > 0.002 || Math.abs(selLift.v) > 0.01) active = true;
      for (i = falling.length - 1; i >= 0; i--) {
        var s = falling[i];
        a = -k * s.x - damp * s.v;
        s.v += a * dt;
        s.x += s.v * dt;
        if (Math.abs(s.x) < 0.003 && Math.abs(s.v) < 0.02) falling.splice(i, 1);
      }
      if (falling.length) active = true;
      var ht = hover.c !== null ? 0.22 : 0;
      a = -90 * (hover.x - ht) - 19 * hover.v;
      hover.v += a * dt;
      hover.x += hover.v * dt;
      if (Math.abs(hover.x - ht) > 0.003 || Math.abs(hover.v) > 0.01) active = true;
      if (wave) {
        if (t - wave.start < 1700) active = true;
        else wave = null;
      }
    } else {
      selLift.x = LIFT;
      selLift.v = 0;
      falling.length = 0;
      hover.x = 0;
      wave = null;
    }
    if (visible && !document.hidden && !root.classList.contains("boot-is-pending")) render(t);
    dirty = false;
    if (active && visible && !document.hidden && !root.classList.contains("boot-is-pending")) schedule();
  }

  function schedule() {
    if (rafId === null && ctx) rafId = requestAnimationFrame(frame);
  }
  function requestTick() {
    dirty = true;
    if (rafId === null && ctx) {
      lastT = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  function layout() {
    if (!el.canvas || !ctx || !el.terminal) return;
    var w = el.terminal.clientWidth, h = el.terminal.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, w < 900 ? 1.5 : 2);
    W = w;
    H = h;
    el.canvas.width = Math.max(1, Math.round(w * dpr));
    el.canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cardPx = clamp(Math.min(h * 0.13, w * 0.22), 78, 132);
    focal = (cardPx * CAM_DIST) / CARD.h;
    if (window.innerWidth >= 720) {
      anchorX = w * (w / h > 1.6 ? 0.33 : 0.27);
      anchorY = h * (h < 560 ? 0.46 : 0.47);
    } else {
      anchorX = w * 0.5;
      anchorY = h * 0.225;
    }
    requestTick();
  }

  function pointInPoly(pt, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
      if ((yi > pt.y) !== (yj > pt.y) && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function pick(x, y) {
    for (var i = hitList.length - 1; i >= 0; i--) {
      if (pointInPoly({ x: x, y: y }, hitList[i].front) || pointInPoly({ x: x, y: y }, hitList[i].top)) return hitList[i];
    }
    return null;
  }

  var pointer = null;
  var suppressClick = 0;

  function bindUI() {
    if (el.canvas) {
      el.canvas.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      });
      el.canvas.addEventListener("pointermove", function (e) {
        if (pointer && e.pointerId === pointer.id) {
          var dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
          if (!pointer.moved && Math.hypot(dx, dy) > 12) {
            pointer.moved = true;
            el.terminal.classList.add("is-dragging");
          }
          return;
        }
        if (e.pointerType === "mouse") {
          var hit = pick(e.clientX, e.clientY);
          var c = hit ? hit.c : null, r = hit ? hit.r : null;
          if (c !== hover.c || r !== hover.r) {
            hover.c = c;
            hover.r = r;
            if (!reduceMotion) requestTick();
          }
        }
      });
      function endPointer(e) {
        if (!pointer || e.pointerId !== pointer.id) return;
        var dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
        var moved = pointer.moved;
        pointer = null;
        el.terminal.classList.remove("is-dragging");
        if (e.type === "pointercancel") return;
        if (moved) {
          suppressClick = performance.now();
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) selectColumn(dx < 0 ? 1 : -1);
          return;
        }
        var hit = pick(e.clientX, e.clientY);
        if (hit) selectSlot(hit.c, hit.r);
      }
      el.canvas.addEventListener("pointerup", endPointer);
      el.canvas.addEventListener("pointercancel", endPointer);
      el.canvas.addEventListener("pointerleave", function () {
        if (!pointer) {
          hover.c = null;
          hover.r = null;
          if (!reduceMotion) requestTick();
        }
      });
      el.terminal.addEventListener("click", function (e) {
        if (performance.now() - suppressClick < 350 && e.target.closest("a, button")) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    }

    document.getElementById("doc-prev").addEventListener("click", function () { selectRow(-1); });
    document.getElementById("doc-next").addEventListener("click", function () { selectRow(1); });
    document.getElementById("col-prev").addEventListener("click", function () { selectColumn(-1); });
    document.getElementById("col-next").addEventListener("click", function () { selectColumn(1); });
    el.ticks.addEventListener("click", function (e) {
      var tick = e.target.closest(".tick");
      if (tick) selectTick(parseInt(tick.getAttribute("data-tick"), 10));
    });

    document.addEventListener("keydown", function (e) {
      if (root.classList.contains("boot-is-pending")) {
        if (e.key === "Tab" || e.key === "Shift") return;
        e.preventDefault();
        skipBoot();
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      var tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); selectColumn(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); selectColumn(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); selectRow(-1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); selectRow(1); }
      else if (e.key === "/") { e.preventDefault(); openDialog(el.indexModal); }
      else if (e.key === "Enter") {
        if (tag === "button" || tag === "a") return;
        e.preventDefault();
        window.location.href = currentEntry().doc.u;
      }
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-open-index]"), function (btn) {
      btn.addEventListener("click", function () { openDialog(el.indexModal); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-open-settings]"), function (btn) {
      btn.addEventListener("click", function () { openDialog(el.settingsModal); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (btn) {
      btn.addEventListener("click", function () {
        var d = btn.closest("dialog");
        if (d) d.close();
      });
    });
    [el.indexModal, el.settingsModal].forEach(function (d) {
      if (!d) return;
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    });
    el.searchInput.addEventListener("input", function () { renderResults(el.searchInput.value); });
    el.prefDark.addEventListener("change", function () {
      prefs.theme = el.prefDark.checked ? "dark" : "light";
      savePrefs();
      applyPrefs();
    });
    el.prefMotion.addEventListener("change", function () {
      prefs.motion = el.prefMotion.checked ? "reduce" : "full";
      savePrefs();
      applyPrefs();
    });
    el.prefGrain.addEventListener("change", function () {
      prefs.grain = el.prefGrain.checked;
      savePrefs();
      applyPrefs();
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-replay-boot]"), function (btn) {
      btn.addEventListener("click", function () {
        var d = btn.closest("dialog");
        if (d) d.close();
        replayBoot();
      });
    });
    if (el.boot) el.boot.addEventListener("click", function () {
      if (root.classList.contains("boot-is-pending")) skipBoot();
    });
    window.addEventListener("resize", layout);
    if (reduceQuery) {
      var onMq = function () { if (!("motion" in prefs)) applyPrefs(); };
      if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onMq);
      else if (reduceQuery.addListener) reduceQuery.addListener(onMq);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) requestTick(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) requestTick();
      }, { threshold: 0.02 }).observe(el.terminal);
    }
  }

  function openDialog(d) {
    if (!d || d.open) return;
    d.showModal();
    if (d === el.indexModal) {
      renderResults("");
      setTimeout(function () { el.searchInput.focus(); }, 30);
    }
  }

  function renderResults(raw) {
    var q = (raw || "").trim().toLowerCase();
    var list = q ? ALL.filter(function (it) {
      return (it.code + " " + it.doc.t + " " + it.doc.d + " " + it.doc.s).toLowerCase().indexOf(q) >= 0;
    }) : ALL.slice();
    el.searchResults.textContent = "";
    list.forEach(function (it) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.className = "result-row";
      a.setAttribute("href", it.doc.u);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
      var code = document.createElement("span");
      code.className = "result-code";
      code.textContent = it.code;
      var main = document.createElement("span");
      main.className = "result-main";
      var strong = document.createElement("strong");
      strong.textContent = it.doc.t;
      var small = document.createElement("small");
      small.textContent = it.doc.d + " · " + it.doc.dt;
      main.appendChild(strong);
      main.appendChild(small);
      var arrow = document.createElement("span");
      arrow.className = "result-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      a.appendChild(code);
      a.appendChild(main);
      a.appendChild(arrow);
      li.appendChild(a);
      el.searchResults.appendChild(li);
    });
    el.searchCount.textContent = list.length + (list.length === 1 ? " RECORD FOUND" : " RECORDS FOUND");
    el.searchEmpty.hidden = list.length > 0;
  }

  var bootTimers = [];
  var bootTypeTimer = null;
  var bootSkipping = false;

  function runBoot() {
    if (!el.boot || !root.classList.contains("boot-is-pending")) return;
    if (reduceMotion) { finishBoot(); return; }
    bootSkipping = false;
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    if (bootTypeTimer) { clearInterval(bootTypeTimer); bootTypeTimer = null; }
    var boot = el.boot;
    boot.hidden = false;
    boot.classList.remove("is-active", "is-playing", "is-granted", "is-leaving");
    void boot.offsetWidth;
    boot.classList.add("is-active", "is-playing");
    var lines = boot.querySelectorAll("[data-boot-line]");
    var typeText = boot.querySelector("[data-boot-type-text]");
    var full = typeText ? typeText.textContent : "";
    var caption = boot.querySelector("[data-boot-caption]");
    if (typeText) typeText.textContent = "";
    var pos = 0;
    if (typeText) {
      bootTypeTimer = setInterval(function () {
        pos += 1;
        typeText.textContent = full.slice(0, pos);
        if (pos >= full.length && bootTypeTimer) {
          clearInterval(bootTypeTimer);
          bootTypeTimer = null;
        }
      }, 26);
    }
    function at(ms, fn) {
      bootTimers.push(setTimeout(function () { if (!bootSkipping) fn(); }, ms));
    }
    at(60, function () { if (lines[0]) lines[0].classList.add("is-on"); });
    at(860, function () {
      if (lines[1]) lines[1].classList.add("is-on");
      if (caption) caption.classList.add("is-on");
    });
    at(1450, function () { if (lines[2]) lines[2].classList.add("is-on"); });
    at(2000, function () { if (lines[3]) lines[3].classList.add("is-on"); });
    at(2850, function () {
      boot.classList.add("is-granted");
      if (caption) {
        caption.textContent = "访问已授权：欢迎回来";
        caption.classList.add("is-on");
      }
    });
    at(3450, function () { boot.classList.add("is-leaving"); });
    at(4050, finishBoot);
  }

  function skipBoot() {
    if (!root.classList.contains("boot-is-pending") || bootSkipping) return;
    bootSkipping = true;
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    if (bootTypeTimer) { clearInterval(bootTypeTimer); bootTypeTimer = null; }
    if (el.boot) {
      var lines = el.boot.querySelectorAll("[data-boot-line]");
      if (lines[3]) lines[3].classList.add("is-on");
      el.boot.classList.add("is-leaving");
    }
    setTimeout(finishBoot, reduceMotion ? 0 : 360);
  }

  function finishBoot() {
    if (!root.classList.contains("boot-is-pending")) return;
    bootSkipping = true;
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    if (bootTypeTimer) { clearInterval(bootTypeTimer); bootTypeTimer = null; }
    try { sessionStorage.setItem("rl-booted", "1"); } catch (_) {}
    if (el.boot) {
      el.boot.classList.add("is-leaving");
      setTimeout(function () {
        el.boot.hidden = true;
        el.boot.classList.remove("is-active", "is-playing", "is-granted", "is-leaving");
      }, 560);
    }
    root.classList.remove("boot-is-pending");
    lastInteraction = performance.now();
    if (!reduceMotion) wave = { c: selC, r: selR, start: performance.now() };
    requestTick();
  }
  function replayBoot() {
    if (reduceMotion || !el.boot) return;
    try { sessionStorage.removeItem("rl-booted"); } catch (_) {}
    root.classList.add("boot-is-pending");
    el.boot.hidden = false;
    el.boot.classList.remove("is-leaving");
    runBoot();
  }

  function savePrefs() {
    try { localStorage.setItem("rl-prefs", JSON.stringify(prefs)); } catch (_) {}
  }
  function applyPrefs() {
    var reduce = "motion" in prefs ? prefs.motion === "reduce" : !!(reduceQuery && reduceQuery.matches);
    dark = prefs.theme !== "light";
    reduceMotion = reduce;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-motion", reduce ? "reduce" : "full");
    root.setAttribute("data-grain", prefs.grain === false ? "off" : "on");
    pal = dark ? PAL.dark : PAL.light;
    if (el.prefDark) el.prefDark.checked = dark;
    if (el.prefMotion) el.prefMotion.checked = reduce;
    if (el.prefGrain) el.prefGrain.checked = prefs.grain !== false;
    requestTick();
  }

  function tickClock() {
    if (!el.clock) return;
    var d = new Date();
    el.clock.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  function init() {
    applyPrefs();
    updateHUD(0, true);
    bindUI();
    layout();
    tickClock();
    setInterval(tickClock, 1000);
    if (root.classList.contains("boot-is-pending")) runBoot();
    else requestTick();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();