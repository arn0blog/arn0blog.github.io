(function () {
  'use strict';

  /* Archive data shared with assets/hero.js (window.__ARCHIVE__). */
  var COLUMNS = [
    { en: 'DEPLOYMENT', name: '部署实践', docs: ['X-013', 'X-017', 'X-020', 'X-018'] },
    { en: 'SECURITY', name: '安全加固', docs: ['X-005', 'X-010', 'X-009', 'X-007'] },
    { en: 'OPTIMIZATION', name: '性能效率', docs: ['X-011', 'X-026', 'X-014', 'X-004'] },
    { en: 'BLOG TINKERING', name: '博客折腾', docs: ['X-023', 'X-008', 'X-022', 'X-021'] },
    { en: 'ESSAYS', name: '阅读与随想', docs: ['X-027', 'X-025', 'X-028', 'X-024'] }
  ];
  var B = 'https://blog.arn0.org/post/';
  var DOCS = {
    'X-013': { t: '腾讯云CI自动构建Hexo', d: 'Hexo', dt: '2019-12-25', u: B + '%E8%85%BE%E8%AE%AF%E4%BA%91ci%E8%87%AA%E5%8A%A8%E6%9E%84%E5%BB%BAhexo/', s: '从 Jenkinsfile 到 Coding 域名绑定，用腾讯云 CI 自动构建并发布 Hexo 博客的完整流程。' },
    'X-017': { t: 'Hexo 部署到自己的服务器', d: 'Hexo', dt: '2020-02-02', u: B + 'hexo-%E9%83%A8%E7%BD%B2%E5%88%B0%E8%87%AA%E5%B7%B1%E7%9A%84%E6%9C%8D%E5%8A%A1%E5%99%A8/', s: '自建 WebServer、SSL 证书与 webhook 自动部署，把 Hexo 搬到自己的服务器上。' },
    'X-020': { t: '服务器部署Hexo-admin', d: 'Hexo', dt: '2020-03-10', u: B + '%E6%9C%8D%E5%8A%A1%E5%99%A8%E9%83%A8%E7%BD%B2hexo-admin/', s: '用 Hexo-admin 搭建在线写作后台，配合 pm2、Caddy 与 Systemd 完成部署。' },
    'X-018': { t: '使用CMS管理Hexo文章', d: 'CMS', dt: '2020-02-07', u: B + '%E4%BD%BF%E7%94%A8cms%E7%AE%A1%E7%90%86hexo%E6%96%87%E7%AB%A0/', s: '接入 Netlify CMS 与 Identity，让静态博客也能拥有在线可视化编辑体验。' },
    'X-005': { t: 'WordPress博客安全优化', d: 'Wordpress', dt: '2019-11-18', u: B + 'wordpress%E5%8D%9A%E5%AE%A2%E5%AE%89%E5%85%A8%E4%BC%98%E5%8C%96/', s: '从操作系统与 LNMP 基础加固到 WordPress 自身，系统梳理博客安全防护要点。' },
    'X-010': { t: 'GCP 防火墙只允许CDN IP访问 保护源站', d: 'GCP', dt: '2019-11-18', u: B + 'gcp-%E9%98%B2%E7%81%AB%E5%A2%99%E5%8F%AA%E5%85%81%E8%AE%B8cdn-ip%E8%AE%BF%E9%97%AE-%E4%BF%9D%E6%8A%A4%E6%BA%90%E7%AB%99/', s: '在 GCP 防火墙上只放行 CDN 回源 IP，防止源站被绕过 CDN 直接攻击。' },
    'X-009': { t: 'Nginx只允许CDN IP访问 隐藏原站', d: 'Nginx', dt: '2019-11-18', u: B + 'nginx%E5%8F%AA%E5%85%81%E8%AE%B8cdn-ip%E8%AE%BF%E9%97%AE-%E9%9A%90%E8%97%8F%E5%8E%9F%E7%AB%99/', s: '提取 CDN 回源 IP 写入 Nginx 白名单，让源站只接受来自 CDN 的请求。' },
    'X-007': { t: 'Nginx禁止IP直接访问，只允许域名访问', d: 'Nginx', dt: '2019-11-18', u: B + 'nginx%E7%A6%81%E6%AD%A2ip%E7%9B%B4%E6%8E%A5%E8%AE%BF%E9%97%AE%E5%8F%AA%E5%85%81%E8%AE%B8%E5%9F%9F%E5%90%8D%E8%AE%BF%E9%97%AE/', s: '关闭 Nginx 空主机头，避免服务器被恶意域名指向与扫描探测。' },
    'X-011': { t: 'Wordpress 速度优化之 Cloudflare Workers 提高 WordPress 速度', d: 'Wordpress', dt: '2019-11-18', u: B + 'wordpress-%E9%80%9F%E5%BA%A6%E4%BC%98%E5%8C%96%E4%B9%8B-cloudflare-workers-%E6%8F%90%E9%AB%98-wordpress-%E9%80%9F%E5%BA%A6/', s: '借助 Cloudflare Workers 拦截并缓存请求，提升 WordPress 访问速度。' },
    'X-026': { t: '记 | 修复Jsdelivr静态资源', d: '笔记', dt: '2020-05-19', u: B + 'fix_jsdelivr_res/', s: '排查 jsDelivr 静态资源集体失效的原因，并通过发布版本的方式修复引用。' },
    'X-014': { t: 'Make快速提交代码到远程仓库', d: 'Git', dt: '2019-12-26', u: B + 'make%E5%BF%AB%E9%80%9F%E6%8F%90%E4%BA%A4%E4%BB%A3%E7%A0%81%E5%88%B0%E8%BF%9C%E7%A8%8B%E4%BB%93%E5%BA%93/', s: '写一个 Makefile，把保存、提交与推送浓缩成一行命令。' },
    'X-004': { t: 'Linux下减少SSD磨损', d: 'Linux', dt: '2019-11-18', u: B + 'linux%E4%B8%8B%E5%87%8F%E5%B0%91ssd%E7%A3%A8%E6%8D%9F/', s: '调整 swap 与挂载参数，把高频写入交给内存，延长 SSD 寿命。' },
    'X-023': { t: 'Halo主题定制——寒山启用DisqusJS', d: 'Halo', dt: '2020-04-12', u: B + 'halo%E4%B8%BB%E9%A2%98%E5%AE%9A%E5%88%B6%E5%AF%92%E5%B1%B1%E5%90%AF%E7%94%A8disqusjs/', s: '为 Halo 寒山主题接入 DisqusJS，处理配置、PJAX 与夜间模式等细节。' },
    'X-008': { t: '非官方 · Sakura不完全配置教程', d: 'Sakura', dt: '2019-11-18', u: B + 'unofficial_--sakura_incomplete_configuration_tutorial/', s: '整理 Sakura 主题高频问题：时光轴、带头像友链页面与导航栏图标。' },
    'X-022': { t: 'Halo你好，Hexo再见。', d: 'Halo', dt: '2020-04-11', u: B + 'hello-halo/', s: '记录从 Hexo 迁移到 Halo 的过程，以及一款个人博客系统的真实需求。' },
    'X-021': { t: '又换主题了', d: 'Hexo', dt: '2020-03-11', u: B + 'change-to-sakura-theme/', s: '从 Suka 到 Sakura，聊聊兜兜转转又换回旧主题的心路历程。' },
    'X-027': { t: '书摘 | 《社会契约论》第十章 论政府的滥用权力和衰退的倾向', d: '书摘', dt: '2020-05-29', u: B + 'the-social-contract-chapter10/', s: '卢梭《社会契约论》第十章全文摘录：论政府的滥用权力与衰退倾向。' },
    'X-025': { t: '【伪开箱】 WIFI版小米智能插座', d: '生活', dt: '2020-04-25', u: B + '%E4%BC%AA%E5%BC%80%E7%AE%B1-wifi%E7%89%88%E5%B0%8F%E7%B1%B3%E6%99%BA%E8%83%BD%E6%8F%92%E5%BA%A7/', s: '一次没有开箱图的伪开箱，以及被说明书坑到的智能插座配网经历。' },
    'X-028': { t: '2020 World Error Responses', d: '随想', dt: '2020-12-31', u: B + '2020-server-error-responses/', s: '写在魔幻 2020 年末的年度随想：疫情、工作与生活的一些牢骚话。' },
    'X-024': { t: '为页面添加COVID-19疫情地图', d: '生活', dt: '2020-04-14', u: B + 'page-add-covid-19-map/', s: '用现成组件给页面嵌入疫情地图，并记录尺寸调整与嵌入过程。' }
  };

  var posts = [];
  COLUMNS.forEach(function (col) {
    col.docs.forEach(function (code) {
      var doc = DOCS[code];
      posts.push({ code: code, colKey: col.en, title: doc.t, url: doc.u, date: doc.dt, tags: [doc.d], dept: col.name, summary: doc.s });
    });
  });
  window.__ARCHIVE__ = {
    columns: COLUMNS.map(function (col) { return { name: col.name, en: col.en, codes: col.docs }; }),
    posts: posts
  };
  window.__RL_I18N__ = { heroTickLabel: '第 {n} 份档案', bootWelcome: '访问已授权：欢迎回来' };

  /* ---------- i18n (中文 / English) ---------- */
  var EN_DOCS = {
    'X-013': { t: 'Auto-Building Hexo with Tencent Cloud CI', s: 'From Jenkinsfile to Coding domain binding — a full pipeline to build and publish a Hexo blog with Tencent Cloud CI.' },
    'X-017': { t: 'Deploying Hexo to Your Own Server', s: 'Set up a web server, SSL certificate and webhook auto-deploy to move Hexo onto your own server.' },
    'X-020': { t: 'Deploying Hexo-admin on a Server', s: 'Build an online writing dashboard with Hexo-admin, deployed via pm2, Caddy and Systemd.' },
    'X-018': { t: 'Managing Hexo Posts with a CMS', s: 'Integrate Netlify CMS and Identity to give a static blog a visual online editor.' },
    'X-005': { t: 'WordPress Blog Security Hardening', s: 'From OS and LNMP basics to WordPress itself — a systematic look at blog security.' },
    'X-010': { t: 'GCP Firewall: Allow Only CDN IPs to Protect the Origin Server', s: 'Allow only CDN origin-pull IPs on the GCP firewall so the origin cannot be reached directly.' },
    'X-009': { t: 'Nginx: Allow Only CDN IPs and Hide the Origin Server', s: 'Extract CDN origin-pull IPs into an Nginx whitelist so the origin only accepts CDN requests.' },
    'X-007': { t: 'Nginx: Block Direct IP Access and Allow Only Domain Names', s: 'Disable the empty Nginx host header to avoid malicious domains and scan probes.' },
    'X-011': { t: 'Speeding Up WordPress with Cloudflare Workers', s: 'Intercept and cache requests with Cloudflare Workers to speed up WordPress.' },
    'X-026': { t: 'Note | Fixing jsDelivr Static Assets', s: 'Investigate why jsDelivr assets failed and fix references by publishing a version.' },
    'X-014': { t: 'Quickly Push Code to a Remote Repository with Make', s: 'Write a Makefile that condenses save, commit and push into a single command.' },
    'X-004': { t: 'Reducing SSD Wear on Linux', s: 'Tune swap and mount options to move frequent writes to memory and extend SSD life.' },
    'X-023': { t: 'Halo Theme Customization: Enabling DisqusJS in Hshan', s: 'Wire DisqusJS into the Halo Hshan theme, handling config, PJAX and dark mode.' },
    'X-008': { t: 'Unofficial · Sakura Incomplete Configuration Tutorial', s: 'Common Sakura theme issues: timeline, avatar friend links and nav icons.' },
    'X-022': { t: 'Hello Halo, Goodbye Hexo.', s: 'Notes on migrating from Hexo to Halo and what a personal blog system really needs.' },
    'X-021': { t: 'Changed the Theme Again', s: 'From Suka to Sakura — the winding path back to an old theme.' },
    'X-027': { t: 'Book Excerpt | The Social Contract, Chapter 10: On the Abuse of Government and Its Tendency to Degenerate', s: "A full excerpt of Rousseau's The Social Contract, Ch.10 on the abuse of power and the tendency to decline." },
    'X-025': { t: 'Pseudo-Unboxing: Xiaomi Smart Plug (Wi-Fi Edition)', s: 'An unboxing without photos, and a smart-plug setup tripped up by the manual.' },
    'X-028': { t: '2020 World Error Responses', s: 'A year-end reflection on the surreal 2020: the pandemic, work and a few grumbles.' },
    'X-024': { t: 'Adding a COVID-19 Map to a Page', s: 'Embed a ready-made COVID-19 map component and note the sizing and embed steps.' }
  };
  /* English post slugs — the /en/ site uses different slugs than the Chinese posts. */
  var EN_SLUG = {
    'X-013': 'tencent-cloud-ci-auto-build-hexo',
    'X-017': 'deploy-hexo-to-your-own-server',
    'X-020': 'deploy-hexo-admin-on-a-server',
    'X-018': 'manage-hexo-posts-with-cms',
    'X-005': 'wordpress-blog-security-hardening',
    'X-010': 'gcp-firewall-cdn-ip-origin',
    'X-009': 'nginx-allow-only-cdn-ips',
    'X-007': 'nginx-block-direct-ip-access',
    'X-011': 'cloudflare-workers-wordpress-speed',
    'X-026': 'fix-jsdelivr-static-assets',
    'X-014': 'make-quick-push-to-remote',
    'X-004': 'reduce-ssd-wear-on-linux',
    'X-023': 'halo-hshan-disqusjs',
    'X-008': 'unofficial-sakura-incomplete-configuration-tutorial',
    'X-022': 'hello-halo',
    'X-021': 'changed-theme-to-sakura',
    'X-027': 'the-social-contract-chapter10',
    'X-025': 'fake-unboxing-xiaomi-wifi-smart-plug',
    'X-028': '2020-world-error-responses',
    'X-024': 'add-covid-19-map-to-page'
  };
  function enPostUrl(code) {
    return 'https://blog.arn0.org/en/post/' + (EN_SLUG[code] || code) + '/';
  }
  var COL_EN = {};
  COLUMNS.forEach(function (c) { COL_EN[c.name] = c.en; });
  var CHROME_EN = {
    'hero-kicker': 'INTERNAL DATABASE', 'hero-file': 'FILE NUMBER:', 'hero-access': 'ACCESS FILE',
    'hero-select': 'ARCHIVE / SELECT', 'hero-hint-1': '← → Switch column', 'hero-hint-2': '↑ ↓ Prev / next',
    'hero-hint-3': 'ENTER Read', 'hero-hint-m1': 'Swipe to switch column', 'hero-hint-m2': 'Swipe to browse files',
    'kicker-archive': 'ARCHIVE INDEX', 'kicker-archive-sub': 'CURATED', 'files-indexed': '20 FILES INDEXED',
    'updated': 'UPDATED 2020.12.31', 'th-file': 'FILE / NO.', 'th-title': 'TITLE', 'th-dept': 'DEPARTMENT',
    'th-date': 'DATE', 'th-access': 'ACCESS', 'kicker-operator': 'OPERATOR', 'kicker-operator-sub': 'PROFILE',
    'op-role': 'Personal site · Tinkerer & open-source fan',
    'op-about-1': 'This homepage is an ANALYSIS OS–style archive terminal: draw a file from the array to open a curated blog post, then hit ACCESS FILE to read. Feel free to exchange ',
    'op-about-link': 'friend links', 'op-about-2': ' too ~', 'btn-visit': 'VISIT BLOG', 'meta-mail': 'MAIL',
    'meta-status': 'STATUS', 'foot-session': 'SESSION AUTHORIZED · THEME RHINELAB (MIT)',
    'search-title': 'ARCHIVE INDEX', 'search-sub': 'Archive search · by number, title or department',
    'settings-title': 'SYSTEM SETTINGS', 'settings-sub': 'Terminal preferences', 'set-theme': 'Dark terminal · #11181B',
    'set-motion': 'Reduce array motion, drag-follow and scroll text effects', 'set-boot': 'First-visit identity verification sequence',
    'set-grain': 'Paper grain and vignette texture', 'keys-title': 'KEYBOARD CONTROLS', 'key-col': 'Switch column',
    'key-file': 'Prev / next file', 'key-read': 'Read', 'key-search': 'Search', 'key-back': 'Back',
    'sr-title': 'Arn0\'s personal homepage — an ANALYSIS OS archive terminal'
  };
  var PLACEHOLDER_EN = { 'search-ph': 'Enter number, title or department…' };
  var META_EN = {
    description: 'Arn0\'s personal homepage: a tinkerer and open-source fan. Draw and read curated blog posts from an archive terminal.',
    ogDescription: 'Arn0\'s personal homepage: a tinkerer and open-source fan.',
    twitterDescription: 'Arn0\'s personal homepage: a tinkerer and open-source fan.',
    title: 'Arn0 · ANALYSIS OS'
  };
  var ARIA_EN = {
    'aria-brand': 'Arn0 home', 'aria-nav': 'Site navigation', 'aria-blog': 'Blog',
    'aria-open-search': 'Open archive search', 'aria-open-settings': 'Open system settings',
    'aria-hero': 'Featured archive array', 'aria-ticks': 'Archive file ticks',
    'aria-scroll-archive': 'Scroll to the archive index', 'aria-to-top': 'Back to top',
    'aria-search-input': 'Search the archive', 'aria-search-clear': 'Clear search',
    'aria-search-chips': 'Filter by department', 'aria-set-theme': 'Toggle dark terminal',
    'aria-set-motion': 'Reduce motion', 'aria-set-boot': 'Enable the boot sequence',
    'aria-set-grain': 'Toggle paper grain'
  };
  /* The zh strings are captured from the served markup, so switching back is lossless. */
  var CHROME_ZH = {};
  var PLACEHOLDER_ZH = {};
  var ARIA_ZH = {};
  var LINK_ZH = [];
  var META_ZH = {};
  function captureZh() {
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (!(k in CHROME_ZH)) CHROME_ZH[k] = el.textContent;
    });
    $$('[data-i18n-placeholder]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-placeholder');
      if (!(k in PLACEHOLDER_ZH)) PLACEHOLDER_ZH[k] = el.getAttribute('placeholder');
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (!(k in ARIA_ZH)) ARIA_ZH[k] = el.getAttribute('aria-label');
    });
    $$('a[href]').forEach(function (a) { LINK_ZH.push({ el: a, href: a.getAttribute('href') }); });
    META_ZH = {
      title: document.title,
      description: metaContent('meta[name="description"]'),
      ogDescription: metaContent('meta[property="og:description"]'),
      twitterDescription: metaContent('meta[name="twitter:description"]')
    };
  }
  function metaContent(sel) {
    var el = document.querySelector(sel);
    return el ? el.getAttribute('content') : null;
  }
  function setMetaContent(sel, v) {
    var el = document.querySelector(sel);
    if (el && v != null) el.setAttribute('content', v);
  }
  function currentLang() { return docEl.getAttribute('data-lang') === 'en' ? 'en' : 'zh'; }
  function enUrl(url) {
    var m = /^https?:\/\/blog\.arn0\.org(\/.*)?$/.exec(url || '');
    if (!m) return url;
    var path = m[1] || '/';
    if (path === '/') return 'https://blog.arn0.org/en/';
    if (path.indexOf('/en/') === 0) return url;
    if (path.indexOf('/post/') === 0) return url; /* post slugs are handled per-code via EN_SLUG */
    return 'https://blog.arn0.org/en' + path;
  }
  /* `next` lets the toggle repaint immediately; without it the DOM attribute wins. */
  function applyLang(next) {
    var lang = next === 'en' || next === 'zh' ? next : currentLang();
    var en = lang === 'en';
    docEl.setAttribute('data-lang', lang);
    docEl.setAttribute('lang', en ? 'en' : 'zh-CN');
    $$('[data-lang-code]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-lang-code') === lang);
    });
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var v = en ? CHROME_EN[k] : CHROME_ZH[k];
      if (v != null) el.textContent = v;
    });
    $$('[data-i18n-placeholder]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-placeholder');
      var v = en ? PLACEHOLDER_EN[k] : PLACEHOLDER_ZH[k];
      if (v != null) el.setAttribute('placeholder', v);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      var v = en ? ARIA_EN[k] : ARIA_ZH[k];
      if (v != null) el.setAttribute('aria-label', v);
    });
    /* Every link keeps its original zh href so toggling back is lossless. */
    LINK_ZH.forEach(function (l) {
      if (!l.el.isConnected) return;
      l.el.setAttribute('href', en ? enUrl(l.href) : l.href);
    });
    var meta = en ? META_EN : META_ZH;
    if (meta.title) document.title = meta.title;
    setMetaContent('meta[name="description"]', meta.description);
    setMetaContent('meta[property="og:description"]', meta.ogDescription);
    setMetaContent('meta[name="twitter:description"]', meta.twitterDescription);
    if (window.__RL_I18N__) {
      window.__RL_I18N__.heroTickLabel = en ? 'Archive file {n}' : '第 {n} 份档案';
      window.__RL_I18N__.bootWelcome = en ? 'Access granted: welcome back' : '访问已授权：欢迎回来';
    }
    /* archive content (hero + search share these objects) */
    posts.forEach(function (p) {
      var e = EN_DOCS[p.code];
      var col = COLUMNS.filter(function (c) { return c.docs.indexOf(p.code) >= 0; })[0];
      if (en && e) {
        p.title = e.t; p.summary = e.s; p.url = enPostUrl(p.code);
        p.dept = col ? col.en : p.dept;
      } else {
        var d = DOCS[p.code];
        p.title = d.t; p.summary = d.s; p.url = d.u; p.dept = col ? col.name : p.dept;
      }
    });
    columns_i18n(collections(), en);
    /* static index rows */
    $$('.index-row').forEach(function (row) {
      var codeEl = row.querySelector('.col-no span');
      var code = codeEl ? codeEl.textContent.trim() : '';
      var d = DOCS[code], e = EN_DOCS[code];
      var col = COLUMNS.filter(function (c) { return c.docs.indexOf(code) >= 0; })[0];
      var titleEl = row.querySelector('.row-title');
      var subEl = row.querySelector('.row-sub');
      var deptEl = row.querySelector('.col-dept');
      var metaEl = row.querySelector('.row-meta');
      if (en && e) {
        if (titleEl) titleEl.textContent = e.t;
        if (subEl) subEl.textContent = e.s;
        if (deptEl) deptEl.textContent = col ? col.en : deptEl.textContent;
        if (metaEl && col) setRowMeta(metaEl, col.en, d.dt);
        row.setAttribute('href', enPostUrl(code));
        row.setAttribute('data-title', e.t);
      } else if (d) {
        if (titleEl) titleEl.textContent = d.t;
        if (subEl) subEl.textContent = d.s;
        if (deptEl) deptEl.textContent = col ? col.name : deptEl.textContent;
        if (metaEl && col) setRowMeta(metaEl, col.name, d.dt);
        row.setAttribute('href', d.u);
        row.setAttribute('data-title', d.t);
      }
    });
    buildChips();
    renderResults(searchInput ? searchInput.value : '');
  }
  /* Rebuild the "分类 · 日期" meta line without losing its <i> separator. */
  function setRowMeta(metaEl, label, date) {
    metaEl.textContent = '';
    metaEl.appendChild(document.createTextNode(label + ' '));
    var sep = document.createElement('i');
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';
    metaEl.appendChild(sep);
    metaEl.appendChild(document.createTextNode(' ' + date.replace(/-/g, '.')));
  }
  function collections() {
    return window.__ARCHIVE__ ? window.__ARCHIVE__.columns : [];
  }
  function columns_i18n(cols, en) {
    (cols || []).forEach(function (c) {
      var src = COLUMNS.filter(function (x) { return x.en === c.en || x.name === c.name; })[0];
      if (!src) return;
      c.name = en ? src.en : src.name;
      c.codes.forEach(function (code) {
        var p = posts.filter(function (pp) { return pp.code === code; })[0];
        if (p) p.dept = c.name;
      });
    });
  }

  var docEl = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var boot = $('#boot');
  var searchModal = $('#search-modal');
  var settingsModal = $('#settings-modal');
  var searchInput = $('#search-input');
  var searchResults = $('[data-search-results]');
  var searchCount = $('[data-search-count]');
  var searchClear = $('[data-search-clear]');
  var searchMode = $('[data-search-mode]');
  var chipsEl = $('[data-search-chips]');

  function reduced() { return docEl.getAttribute('data-motion') === 'reduce'; }
  function prefs() {
    try { return JSON.parse(localStorage.getItem('rl-prefs') || '{}') || {}; } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem('rl-prefs', JSON.stringify(p)); } catch (e) {}
  }
  function syncMeta() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', docEl.getAttribute('data-theme') === 'dark' ? '#11181b' : '#eae5e1');
  }
  function applyPrefs() {
    var p = prefs();
    var theme = p.theme === 'light' ? 'light' : 'dark';
    var motion = p.motion === 'reduce' || (p.motion == null && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    docEl.setAttribute('data-theme', theme);
    docEl.setAttribute('data-motion', motion ? 'reduce' : 'full');
    docEl.setAttribute('data-grain', p.grain === false ? 'off' : 'on');
    syncMeta();
    $$('[data-pref]').forEach(function (btn) {
      var key = btn.getAttribute('data-pref');
      var on = key === 'theme' ? theme === 'dark' : key === 'motion' ? motion : key === 'boot' ? p.boot !== false : p.grain !== false;
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  applyPrefs();
  $$('[data-pref]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-pref');
      var p = prefs();
      var on = btn.getAttribute('aria-checked') !== 'true';
      if (key === 'theme') p.theme = on ? 'dark' : 'light';
      else if (key === 'motion') p.motion = on ? 'reduce' : 'full';
      else if (key === 'boot') p.boot = on;
      else if (key === 'grain') p.grain = on;
      savePrefs(p);
      applyPrefs();
    });
  });
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq) {
    var onMq = function () { if (prefs().motion == null) applyPrefs(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- modals ---------- */
  var lastFocus = null;
  function openModal(m) {
    if (!m || m.classList.contains('is-open')) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    void m.offsetWidth;
    m.classList.remove('is-closing');
    m.classList.add('is-open');
    docEl.classList.add('modal-open');
    if (m === searchModal) {
      setTimeout(function () { searchInput && searchInput.focus(); }, 60);
      renderResults(searchInput ? searchInput.value : '');
    }
  }
  function closeModal(m) {
    if (!m || !m.classList.contains('is-open')) return;
    m.classList.add('is-closing');
    setTimeout(function () {
      m.classList.remove('is-open', 'is-closing');
      m.hidden = true;
      if (document.querySelector('.modal.is-open')) return;
      docEl.classList.remove('modal-open');
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }, reduced() ? 0 : 240);
  }
  $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', function () { openModal(searchModal); }); });
  $$('[data-open-settings]').forEach(function (b) { b.addEventListener('click', function () { openModal(settingsModal); }); });
  $$('[data-close-modal]').forEach(function (b) { b.addEventListener('click', function () { closeModal(b.closest('.modal')); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = document.querySelector('.modal.is-open');
      if (open) { e.preventDefault(); closeModal(open); }
    }
  });

  /* ---------- search ---------- */
  var activeCol = '';
  function buildChips() {
    if (!chipsEl) return;
    var en = currentLang() === 'en';
    chipsEl.textContent = '';
    var all = [{ key: '', label: en ? 'ALL FILES' : '全部档案' }].concat(COLUMNS.map(function (c) { return { key: c.en, label: en ? c.en : c.name }; }));
    all.forEach(function (c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-chip' + (c.key === activeCol ? ' is-active' : '');
      btn.setAttribute('data-chip', c.key);
      var dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(c.label));
      chipsEl.appendChild(btn);
    });
  }
  if (chipsEl) {
    chipsEl.addEventListener('click', function (e) {
      var chip = e.target.closest('.search-chip');
      if (!chip) return;
      activeCol = chip.getAttribute('data-chip');
      buildChips();
      renderResults(searchInput ? searchInput.value : '');
    });
  }
  buildChips();

  function renderResults(raw) {
    if (!searchResults) return;
    var q = (raw || '').trim().toLowerCase();
    var list = posts.filter(function (p) {
      if (activeCol && p.colKey !== activeCol) return false;
      return !q || (p.code + ' ' + p.title + ' ' + p.tags.join(' ') + ' ' + p.summary).toLowerCase().indexOf(q) >= 0;
    });
    searchResults.textContent = '';
    list.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'search-result';
      a.setAttribute('href', p.url);
      var no = document.createElement('span'); no.className = 'sr-no';
      var dot = document.createElement('i'); dot.setAttribute('aria-hidden', 'true');
      no.appendChild(dot); no.appendChild(document.createTextNode(p.code));
      var main = document.createElement('span'); main.className = 'sr-main';
      var title = document.createElement('span'); title.className = 'sr-title'; title.textContent = p.title;
      var sub = document.createElement('span'); sub.className = 'sr-sub'; sub.textContent = p.summary;
      main.appendChild(title); main.appendChild(sub);
      var dept = document.createElement('span'); dept.className = 'sr-dept'; dept.textContent = p.dept;
      var acc = document.createElement('span'); acc.className = 'sr-access';
      var status = document.createElement('span'); status.className = 'sr-status'; status.textContent = 'AUTHORIZED';
      var arrow = document.createElement('span'); arrow.className = 'sr-arrow'; arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗';
      acc.appendChild(status); acc.appendChild(arrow);
      a.appendChild(no); a.appendChild(main); a.appendChild(dept); a.appendChild(acc);
      searchResults.appendChild(a);
    });
    if (searchCount) searchCount.textContent = String(list.length).padStart(2, '0') + (list.length === 1 ? ' RECORD FOUND' : ' RECORDS FOUND');
    if (searchMode) searchMode.textContent = q ? 'FILTER · "' + raw.trim().toUpperCase() + '"' : (activeCol ? activeCol : (currentLang() === 'en' ? 'ALL FILES' : '全部档案'));
    if (searchClear) searchClear.hidden = !raw;
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = currentLang() === 'en' ? 'NO MATCHING RECORDS' : 'NO MATCHING RECORDS · 没有匹配的档案';
      searchResults.appendChild(empty);
    }
  }
  if (searchInput) searchInput.addEventListener('input', function () { renderResults(searchInput.value); });
  if (searchClear) searchClear.addEventListener('click', function () {
    searchInput.value = '';
    renderResults('');
    searchInput.focus();
  });

  /* ---------- settings actions ---------- */
  $$('[data-replay-boot]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = document.querySelector('.modal.is-open');
      if (open) closeModal(open);
      try { sessionStorage.removeItem('rl-booted'); } catch (e) {}
      docEl.classList.add('boot-is-pending');
      playBoot();
    });
  });
  $$('[data-reinit]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.removeItem('rl-prefs'); sessionStorage.removeItem('rl-booted'); } catch (e) {}
      window.location.reload();
    });
  });
  $$('[data-fullscreen]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });
  });

  /* ---------- boot sequence (matches the RhineLab theme timing) ---------- */
  var bootTimers = [];
  var bootTypeTimer = null;
  var bootSkipTimer = null;
  var bootHideTimer = null;
  var bootSkipping = false;
  function clearBootTimers() {
    bootTimers.forEach(clearTimeout); bootTimers = [];
    if (bootTypeTimer) { clearInterval(bootTypeTimer); bootTypeTimer = null; }
    if (bootSkipTimer) { clearTimeout(bootSkipTimer); bootSkipTimer = null; }
    if (bootHideTimer) { clearTimeout(bootHideTimer); bootHideTimer = null; }
  }
  function bootReady() {
    docEl.classList.remove('boot-is-pending');
    try { sessionStorage.setItem('rl-booted', '1'); } catch (e) {}
    if (boot) boot.classList.remove('is-active', 'is-playing', 'is-granted', 'is-leaving');
    document.dispatchEvent(new CustomEvent('rl:ready'));
  }
  function playBoot() {
    if (!boot || !docEl.classList.contains('boot-is-pending')) return;
    if (reduced()) { bootReady(); return; }
    clearBootTimers();
    bootSkipping = false;
    boot.hidden = false;
    boot.classList.remove('is-active', 'is-playing', 'is-granted', 'is-leaving');
    void boot.offsetWidth;
    boot.classList.add('is-active', 'is-playing');
    var typeEl = $('[data-boot-type]', boot);
    var lines = $$('[data-boot-line]', boot);
    var caption = $('[data-boot-caption]', boot);
    var full = typeEl ? typeEl.textContent : '';
    if (typeEl) typeEl.textContent = '';
    var pos = 0;
    if (typeEl) {
      bootTypeTimer = setInterval(function () {
        pos += 1;
        typeEl.textContent = full.slice(0, pos);
        if (pos >= full.length && bootTypeTimer) { clearInterval(bootTypeTimer); bootTypeTimer = null; }
      }, 26);
    }
    function at(ms, fn) { bootTimers.push(setTimeout(function () { if (!bootSkipping) fn(); }, ms)); }
    if (lines[0]) lines[0].classList.add('is-on');
    at(860, function () { if (lines[1]) lines[1].classList.add('is-on'); if (caption) caption.classList.add('is-on'); });
    at(1450, function () { if (lines[2]) lines[2].classList.add('is-on'); });
    at(2000, function () { if (lines[3]) lines[3].classList.add('is-on'); });
    at(2850, function () {
      boot.classList.add('is-granted');
      if (caption) { caption.textContent = (window.__RL_I18N__ && window.__RL_I18N__.bootWelcome) || '访问已授权：欢迎回来'; caption.classList.add('is-on'); }
    });
    at(3450, function () { boot.classList.add('is-leaving'); });
    at(4050, bootReady);
    function skip() {
      if (bootSkipping) return;
      bootSkipping = true;
      clearBootTimers();
      if (lines[3]) lines[3].classList.add('is-on');
      boot.classList.add('is-leaving');
      bootSkipTimer = setTimeout(bootReady, reduced() ? 0 : 360);
    }
    boot.addEventListener('click', skip, { once: true });
    var skipBtn = $('[data-boot-skip]', boot);
    if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); skip(); }, { once: true });
    function onKey(e) {
      if (!docEl.classList.contains('boot-is-pending')) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Tab' || e.key === 'Shift' || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      skip();
    }
    document.addEventListener('keydown', onKey);
  }

  /* ---------- clock / to-top ---------- */
  function tick() {
    var d = new Date();
    var s = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
    $$('[data-clock]').forEach(function (el) { el.textContent = s; });
  }
  tick(); setInterval(tick, 1000);
  var toTop = $('[data-to-top]');
  if (toTop) {
    var topQueued = false;
    var syncTop = function () { toTop.classList.toggle('is-on', window.scrollY > 560); topQueued = false; };
    window.addEventListener('scroll', function () { if (!topQueued) { topQueued = true; requestAnimationFrame(syncTop); } }, { passive: true });
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); });
    syncTop();
  }

  /* ---------- global keys ---------- */
  document.addEventListener('keydown', function (e) {
    if (docEl.classList.contains('boot-is-pending') || document.querySelector('.modal.is-open')) return;
    var t = e.target || {};
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) return;
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openModal(searchModal); }
  });

  /* ---------- language ---------- */
  $$('[data-toggle-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = prefs();
      p.lang = currentLang() === 'en' ? 'zh' : 'en';
      savePrefs(p);
      /* Live switch: repaint every string in place, no reload. */
      applyLang(p.lang);
      document.dispatchEvent(new CustomEvent('rl:langchange', { detail: { lang: p.lang } }));
    });
  });
  captureZh();
  applyLang();

  if (docEl.classList.contains('boot-is-pending')) playBoot();
  else document.dispatchEvent(new CustomEvent('rl:ready'));
})();
