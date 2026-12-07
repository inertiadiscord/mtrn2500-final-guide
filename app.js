/* MTRN2500 final study site: engine.
   Static single-page app: hash routing, lesson Markdown with custom blocks,
   runnable C++ editors (Compiler Explorer), MCQ practice, past papers, plan, drills. */
(function () {
  'use strict';

  /* ---------- small helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(sec) {
    var s = Math.abs(Math.round(sec));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }
  function fmtMinutes(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  function shuffle(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function slugify(s) {
    return String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  /* ---------- storage ---------- */
  var KEY = 'mtrn2500-final-v1';
  function defaults() {
    return { lessons: {}, mcq: {}, mcqTried: {}, papers: {}, plan: {}, drills: {}, last: null, mocks: [] };
  }
  var state = (function () {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      var d = defaults();
      Object.keys(d).forEach(function (k) { if (raw[k] != null) d[k] = raw[k]; });
      return d;
    } catch (e) { return defaults(); }
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } }

  /* ---------- icons (inline SVG, stroke = currentColor) ---------- */
  function svg(body, extra) {
    return '<svg class="ico' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  var ICON = {
    idea: svg('<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>'),
    analogy: svg('<path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/>'),
    tip: svg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'),
    trap: svg('<path d="M10.3 4.2L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4"/><path d="M12 17h.01"/>'),
    exam: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 10h7"/><path d="M8.5 14h7"/><path d="M8.5 18h4"/>'),
    lecture: svg('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4"/><path d="M8 20h8"/><path d="M7 9h6"/><path d="M7 12h9"/>'),
    try: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
    predict: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    play: svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
    copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    input: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    cross: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    home: svg('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
    practice: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'),
    papers: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>'),
    plan: svg('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17"/><path d="M8 3v4M16 3v4"/>'),
    drills: svg('<path d="M4 6l5 6-5 6"/><path d="M12 18h8"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
    timer: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9.5 2h5"/>'),
    arrowL: svg('<path d="M15 5l-7 7 7 7"/>'),
    arrowR: svg('<path d="M9 5l7 7-7 7"/>'),
    folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>')
  };

  /* ---------- global data ---------- */
  var LESSONS = [];
  var BANK = [];
  var WALK = [];
  var mdCache = {};
  var cleanup = [];          // functions to run when leaving a view (timers, listeners)
  var editors = [];          // live CodeMirror runner objects in the current view

  var EXAM_START = new Date('2026-12-09T13:10:00+11:00');

  /* ---------- theme ---------- */
  function currentTheme() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintThemeButtons() {
    var dark = currentTheme() === 'dark';
    $$('[data-act="theme"]').forEach(function (b) {
      var label = dark ? 'Light mode' : 'Night mode';
      b.setAttribute('aria-label', 'Switch to ' + label.toLowerCase());
      b.innerHTML = (dark ? ICON.sun : ICON.moon) + (b.classList.contains('theme-btn') ? '<span>' + label + '</span>' : '');
    });
  }
  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('mtrn2500-theme', next); } catch (e) {}
    paintThemeButtons();
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Copied'); } catch (e) { toast('Copy failed'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, fallback);
    } else fallback();
  }

  /* =====================================================================
     Markdown dialect: custom blocks are parsed here, plain Markdown goes
     to marked. Fences and ::: containers nest; ::: inside a fence is text.
     ===================================================================== */
  var CALLOUTS = {
    idea: 'The big idea', analogy: 'Analogy', tip: 'Tip',
    trap: 'Trap', exam: 'In the exam', lecture: 'From the lectures'
  };
  var CONTAINERS = { idea: 1, analogy: 1, tip: 1, trap: 1, exam: 1, lecture: 1, try: 1, solution: 1, predict: 1 };
  var RE_FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})\s*([^`]*)$/;
  var RE_FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})\s*$/;
  var RE_OPEN = /^ {0,3}:::\s*([a-z]+)\b\s*(.*)$/;
  var RE_CLOSE = /^ {0,3}:::\s*$/;
  var RE_SPLIT = /^ {0,3}\?\?\?\s*$/;

  function closesFence(line, fence) {
    var m = line.match(RE_FENCE_CLOSE);
    return !!(m && m[1][0] === fence[0] && m[1].length >= fence.length);
  }

  // Returns a tree of nodes: {t:'md',text} {t:'code',info,text} {t:'box',kind,title,children,answer?}
  function parseBlocks(lines) {
    var out = [], buf = [], i = 0;
    function flush() {
      if (buf.join('').trim()) out.push({ t: 'md', text: buf.join('\n') });
      buf = [];
    }
    while (i < lines.length) {
      var line = lines[i];
      var fm = line.match(RE_FENCE_OPEN);
      if (fm) {
        var fence = fm[1], info = fm[2].trim(), body = [];
        i++;
        while (i < lines.length && !closesFence(lines[i], fence)) { body.push(lines[i]); i++; }
        i++; // skip closing fence (or run off the end)
        flush();
        out.push({ t: 'code', info: info, text: body.join('\n') });
        continue;
      }
      var om = line.match(RE_OPEN);
      if (om && CONTAINERS[om[1]]) {
        var kind = om[1], title = om[2].trim(), inner = [], depth = 0, inFence = null;
        i++;
        while (i < lines.length) {
          var l = lines[i];
          if (inFence) {
            if (closesFence(l, inFence)) inFence = null;
            inner.push(l); i++; continue;
          }
          var f2 = l.match(RE_FENCE_OPEN);
          if (f2) { inFence = f2[1]; inner.push(l); i++; continue; }
          var o2 = l.match(RE_OPEN);
          if (o2 && CONTAINERS[o2[1]]) { depth++; inner.push(l); i++; continue; }
          if (RE_CLOSE.test(l)) {
            i++;
            if (depth === 0) break;
            depth--; inner.push(l); continue;
          }
          inner.push(l); i++;
        }
        flush();
        var node = { t: 'box', kind: kind, title: title };
        if (kind === 'predict') {
          var cut = splitAtMarker(inner);
          node.children = parseBlocks(inner.slice(0, cut));
          node.answer = cut < inner.length ? parseBlocks(inner.slice(cut + 1)) : [];
        } else {
          node.children = parseBlocks(inner);
        }
        out.push(node);
        continue;
      }
      buf.push(line); i++;
    }
    flush();
    return out;
  }
  // index of the ??? line outside any fence (or lines.length)
  function splitAtMarker(lines) {
    var inFence = null;
    for (var i = 0; i < lines.length; i++) {
      if (inFence) { if (closesFence(lines[i], inFence)) inFence = null; continue; }
      var f = lines[i].match(RE_FENCE_OPEN);
      if (f) { inFence = f[1]; continue; }
      if (RE_SPLIT.test(lines[i])) return i;
    }
    return lines.length;
  }

  function mdBlock(text) { return window.marked ? marked.parse(text, { gfm: true }) : '<p>' + esc(text) + '</p>'; }
  function mdInline(text) { return window.marked ? marked.parseInline(text, { gfm: true }) : esc(text); }

  // Syntax highlight C++ to an HTML string with CodeMirror's runMode.
  function highlight(text) {
    if (!window.CodeMirror || !CodeMirror.runMode) return esc(text);
    var html = '';
    CodeMirror.runMode(text, 'text/x-c++src', function (tok, style) {
      if (tok === '\n') { html += '\n'; return; }
      html += style ? '<span class="' + style.replace(/(^|\s+)/g, '$1cm-') + '">' + esc(tok) + '</span>' : esc(tok);
    });
    return html;
  }

  var CPP_LANGS = { cpp: 1, 'c++': 1, cc: 1, cxx: 1, hpp: 1, h: 1, c: 1 };

  // ctx: { runners: [], defaultCpp: bool, uid: string }
  function renderNodes(nodes, ctx) {
    var html = '';
    for (var k = 0; k < nodes.length; k++) {
      var n = nodes[k];
      if (n.t === 'md') html += mdBlock(n.text);
      else if (n.t === 'code') html += renderCode(n, nodes[k + 1], ctx);
      else if (n.t === 'box') html += renderBox(n, ctx);
    }
    return html;
  }

  function parseInfo(info) {
    var m = info.match(/^(\S*)\s*(.*)$/);
    var lang = (m[1] || '').toLowerCase(), rest = m[2] || '';
    var run = /^run\b/.test(rest);
    var stdin = null;
    var sm = rest.match(/\bstdin=(.*)$/);
    if (sm) {
      stdin = sm[1].trim();
      if (/^(["']).*\1$/.test(stdin)) stdin = stdin.slice(1, -1);
      stdin = stdin.replace(/\\n/g, '\n');
    }
    return { lang: lang, run: run && CPP_LANGS[lang], stdin: stdin };
  }

  function renderCode(n, next, ctx) {
    var p = parseInfo(n.info);
    if (p.lang === 'output') {
      return '<figure class="expected"><figcaption>Output</figcaption><pre>' + esc(n.text) + '</pre></figure>';
    }
    if (p.run) {
      var expected = next && next.t === 'code' && parseInfo(next.info).lang === 'output' ? next.text : null;
      var idx = ctx.runners.length;
      ctx.runners.push({ code: n.text, stdin: p.stdin, expected: expected });
      return '<div class="runner" data-runner="' + idx + '"><pre class="runner-pre cm-s-nb">' + highlight(n.text) + '</pre></div>';
    }
    if (CPP_LANGS[p.lang] || (p.lang === '' && ctx.defaultCpp)) {
      return '<div class="code-ro"><pre class="cm-s-nb"><code>' + highlight(n.text) + '</code></pre>' +
        '<button class="mini-btn code-copy" type="button" data-act="copy-ro" aria-label="Copy code">' + ICON.copy + '</button></div>';
    }
    var label = p.lang && p.lang !== 'text' && p.lang !== 'plain' ? '<span class="code-lang">' + esc(p.lang) + '</span>' : '';
    return '<div class="code-plain">' + label + '<pre><code>' + esc(n.text) + '</code></pre></div>';
  }

  var uidCounter = 0;
  function uid(p) { uidCounter++; return p + uidCounter; }

  function renderBox(n, ctx) {
    if (CALLOUTS[n.kind]) {
      var label = CALLOUTS[n.kind];
      var title = n.title && n.title.toLowerCase() !== label.toLowerCase() ? n.title : '';
      return '<aside class="callout callout-' + n.kind + '">' +
        '<div class="callout-head"><span class="callout-icon">' + ICON[n.kind] + '</span>' +
        '<span class="callout-label">' + esc(label) + '</span>' +
        (title ? '<span class="callout-title">' + mdInline(title) + '</span>' : '') + '</div>' +
        '<div class="callout-body">' + renderNodes(n.children, ctx) + '</div></aside>';
    }
    if (n.kind === 'predict') {
      var pid = uid('pred');
      return '<aside class="predict">' +
        '<div class="callout-head"><span class="callout-icon">' + ICON.predict + '</span><span class="callout-label">Predict the output</span>' +
        (n.title ? '<span class="callout-title">' + mdInline(n.title) + '</span>' : '') + '</div>' +
        '<div class="callout-body">' + renderNodes(n.children, ctx) +
        '<button class="btn btn-quiet" type="button" data-act="reveal" aria-expanded="false" aria-controls="' + pid + '" data-show="Show answer" data-hide="Hide answer">Show answer</button>' +
        '<div class="predict-answer" id="' + pid + '" hidden>' + renderNodes(n.answer || [], ctx) + '</div></div></aside>';
    }
    if (n.kind === 'try') {
      var sol = null, prompt = [];
      n.children.forEach(function (c) {
        if (c.t === 'box' && c.kind === 'solution' && !sol) sol = c; else prompt.push(c);
      });
      var sid = uid('sol');
      return '<section class="try">' +
        '<div class="try-head"><span class="callout-icon">' + ICON.try + '</span><span class="callout-label">Try it</span>' +
        (n.title ? '<h3 class="try-title">' + mdInline(n.title) + '</h3>' : '') + '</div>' +
        '<div class="callout-body">' + renderNodes(prompt, ctx) +
        (sol ? '<button class="btn btn-quiet" type="button" data-act="reveal" aria-expanded="false" aria-controls="' + sid + '" data-show="Show solution" data-hide="Hide solution">Show solution</button>' +
          '<div class="solution" id="' + sid + '" hidden><p class="solution-label">Solution</p>' + renderNodes(sol.children, ctx) + '</div>' : '') +
        '</div></section>';
    }
    // a stray :::solution outside :::try
    return '<div class="solution">' + renderNodes(n.children, ctx) + '</div>';
  }

  function renderMarkdown(src, ctx) {
    var lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    return renderNodes(parseBlocks(lines), ctx);
  }

  // After HTML is in the DOM: wrap tables, mount visible runners.
  function enhance(root, ctx) {
    $$('table', root).forEach(function (t) {
      if (t.parentElement.classList.contains('table-wrap')) return;
      var w = document.createElement('div');
      w.className = 'table-wrap';
      w.setAttribute('tabindex', '0');
      w.setAttribute('role', 'region');
      w.setAttribute('aria-label', 'Table');
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
    mountRunners(root, ctx);
  }

  /* =====================================================================
     Runnable editor
     ===================================================================== */
  var GODBOLT = 'https://godbolt.org/api/compiler/g142/compile';

  function mountRunners(root, ctx) {
    $$('.runner[data-runner]', root).forEach(function (el) {
      if (el.dataset.mounted || el.closest('[hidden]')) return;
      var spec = ctx.runners[+el.dataset.runner];
      if (!spec) return;
      el.dataset.mounted = '1';
      buildRunner(el, spec);
    });
  }

  function buildRunner(el, spec) {
    var runKey = isMac ? 'Cmd+Enter' : 'Ctrl+Enter';
    var sid = uid('stdin'), oid = uid('out');
    el.innerHTML =
      '<div class="runner-bar">' +
        '<button class="btn btn-run" type="button" data-r="run" title="Run (' + runKey + ')">' + ICON.play + '<span>Run</span></button>' +
        '<span class="runner-hint">' + runKey + '</span>' +
        '<span class="runner-spacer"></span>' +
        '<button class="mini-btn" type="button" data-r="stdin" aria-expanded="' + (spec.stdin != null) + '" aria-controls="' + sid + '">' + ICON.input + '<span>Input</span></button>' +
        '<button class="mini-btn" type="button" data-r="reset">' + ICON.reset + '<span>Reset</span></button>' +
        '<button class="mini-btn" type="button" data-r="copy">' + ICON.copy + '<span>Copy</span></button>' +
      '</div>' +
      '<div class="runner-editor"></div>' +
      '<div class="runner-stdin" id="' + sid + '"' + (spec.stdin != null ? '' : ' hidden') + '>' +
        '<label for="' + sid + '-ta">Input sent to <code>std::cin</code></label>' +
        '<textarea id="' + sid + '-ta" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>' +
      '</div>' +
      '<div class="runner-out" id="' + oid + '" aria-live="polite" hidden></div>';

    var ta = $('textarea', el);
    ta.value = spec.stdin || '';
    var r = { el: el, spec: spec, busy: false, marks: [], out: $('#' + oid, el), stdinBox: $('#' + sid, el), stdinTa: ta };

    r.cm = CodeMirror($('.runner-editor', el), {
      value: spec.code,
      mode: 'text/x-c++src',
      theme: 'nb',
      lineNumbers: true,
      matchBrackets: true,
      smartIndent: true,
      electricChars: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      viewportMargin: Infinity,
      inputStyle: 'contenteditable',
      spellcheck: false,
      extraKeys: {
        'Ctrl-Enter': function () { runRunner(r); },
        'Cmd-Enter': function () { runRunner(r); },
        'Tab': function (cm) {
          if (cm.somethingSelected()) cm.indentSelection('add');
          else cm.replaceSelection('    ', 'end');
        },
        'Shift-Tab': 'indentLess',
        'Esc': function (cm) { cm.getInputField().blur(); }
      }
    });
    var input = r.cm.getInputField();
    input.setAttribute('aria-label', 'C++ code editor. ' + runKey + ' runs it. Esc leaves the editor.');
    r.cm.on('change', function () { clearMarks(r); });

    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]');
      if (!b) return;
      var a = b.dataset.r;
      if (a === 'run') runRunner(r);
      else if (a === 'reset') {
        r.cm.setValue(spec.code);
        r.stdinTa.value = spec.stdin || '';
        r.out.hidden = true; r.out.innerHTML = '';
        clearMarks(r);
        toast('Code reset');
      } else if (a === 'copy') copyText(r.cm.getValue());
      else if (a === 'stdin') {
        var open = r.stdinBox.hidden;
        r.stdinBox.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        if (open) r.stdinTa.focus();
      } else if (a === 'jump') {
        var ln = +b.dataset.line - 1;
        r.cm.focus();
        r.cm.setCursor({ line: ln, ch: Math.max(0, +b.dataset.col - 1) });
        r.cm.scrollIntoView(null, 80);
      }
    });
    editors.push(r);
    return r;
  }

  function clearMarks(r) {
    r.marks.forEach(function (m) { r.cm.removeLineClass(m.line, 'background', m.cls); });
    r.marks = [];
  }
  function markLine(r, line, cls) {
    var ln = line - 1;
    if (ln < 0 || ln >= r.cm.lineCount()) return;
    r.cm.addLineClass(ln, 'background', cls);
    r.marks.push({ line: ln, cls: cls });
  }

  function stripAnsi(s) { return String(s || '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\x1b\[K/g, ''); }

  function runRunner(r) {
    if (r.busy) return;
    r.busy = true;
    var btn = $('[data-r="run"]', r.el);
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.querySelector('span').textContent = 'Running';
    r.el.classList.add('is-running');
    clearMarks(r);
    r.out.hidden = false;
    r.out.innerHTML = '<div class="out-status out-wait"><span class="spinner" aria-hidden="true"></span>Compiling and running with g++ 14.2</div>';

    var body = {
      source: r.cm.getValue(),
      options: {
        userArguments: '-std=c++17 -O1 -Wall',
        executeParameters: { stdin: r.stdinTa.value },
        compilerOptions: { executorRequest: true },
        filters: { execute: true }
      }
    };
    var ctrl = window.AbortController ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () { timedOut = true; if (ctrl) ctrl.abort(); }, 20000);

    fetch(GODBOLT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('The compiler service answered ' + res.status + '.');
      return res.json();
    }).then(function (d) {
      showResult(r, d);
    }).catch(function (err) {
      var msg;
      if (timedOut) msg = 'No answer from the compiler after 20 seconds. The service may be busy: wait a moment and press Run again.';
      else if (navigator.onLine === false) msg = 'You look offline. Running code needs the internet, because it compiles on Compiler Explorer. Reading and the editor still work.';
      else msg = 'Could not reach the compiler. ' + (err && err.message ? esc(err.message) + ' ' : '') + 'Check your connection and press Run again.';
      r.out.innerHTML = '<div class="out-status out-bad">' + ICON.cross + '<span>' + msg + '</span></div>';
    }).then(function () {
      clearTimeout(timer);
      r.busy = false;
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      btn.querySelector('span').textContent = 'Run';
      r.el.classList.remove('is-running');
    });
  }

  function diagLines(r, arr) {
    var errs = 0, warns = 0;
    var html = (arr || []).map(function (o) {
      var text = stripAnsi(o.text).replace(/<source>/g, 'main.cpp');
      var tag = o.tag;
      var cls = 'diag';
      if (tag && tag.severity >= 3) { cls += ' diag-err'; errs++; markLine(r, tag.line, 'cm-line-err'); }
      else if (tag && tag.severity === 2) { cls += ' diag-warn'; warns++; markLine(r, tag.line, 'cm-line-warn'); }
      else if (/\berror\b/.test(text)) cls += ' diag-err';
      else if (/\bnote:/.test(text)) cls += ' diag-note';
      if (tag && tag.line) {
        return '<button type="button" class="' + cls + ' diag-jump" data-r="jump" data-line="' + tag.line + '" data-col="' + (tag.column || 1) + '">' +
          '<span class="diag-line">Line ' + tag.line + '</span>' + esc(text) + '</button>';
      }
      return '<span class="' + cls + '">' + esc(text) + '</span>';
    }).join('');
    return { html: html, errs: errs, warns: warns };
  }

  function showResult(r, d) {
    var build = d.buildResult || {};
    var compiled = d.didExecute || build.code === 0;
    var html = '';
    if (!d.didExecute) {
      var diag = diagLines(r, (build.stderr || []).concat(d.stderr || []));
      if (!compiled || diag.errs) {
        html += '<div class="out-status out-bad">' + ICON.cross + '<span>Did not compile: ' +
          (diag.errs === 1 ? '1 error' : (diag.errs || 'some') + ' errors') + '. Fix the first one, then run again.</span></div>';
      } else {
        html += '<div class="out-status out-bad">' + ICON.cross + '<span>The program could not be run.</span></div>';
      }
      html += '<pre class="out-diag">' + diag.html + '</pre>';
      r.out.innerHTML = html;
      return;
    }
    var stdout = (d.stdout || []).map(function (o) { return o.text; }).join('\n');
    var stderr = (d.stderr || []).map(function (o) { return stripAnsi(o.text); }).join('\n');
    var code = d.code;
    var statusCls = code === 0 ? 'out-ok' : 'out-warn';
    var statusText = 'Exit code ' + code;
    if (d.timedOut) { statusCls = 'out-bad'; statusText = 'Stopped: the program ran too long (infinite loop?)'; }
    var match = '';
    if (r.spec.expected != null && code === 0) {
      var norm = function (s) { return s.replace(/\s+$/gm, '').replace(/\s+$/, ''); };
      match = norm(stdout) === norm(r.spec.expected)
        ? '<span class="out-match">' + ICON.check + 'Matches the expected output</span>'
        : '<span class="out-diff">Differs from the expected output</span>';
    }
    html += '<div class="out-status ' + statusCls + '">' + (code === 0 && !d.timedOut ? ICON.check : ICON.trap) + '<span>' + statusText + '</span>' + match + '</div>';
    html += '<div class="out-label">Output</div><pre class="out-stdout">' + (stdout ? esc(stdout) : '<span class="out-empty">(no output)</span>') + '</pre>';
    if (stderr) html += '<div class="out-label out-label-err">Error output (std::cerr)</div><pre class="out-stderr">' + esc(stderr) + '</pre>';
    if (d.truncated) html += '<p class="out-note">Output was cut short because it was very long.</p>';
    var warn = diagLines(r, build.stderr || []);
    if (warn.html) {
      html += '<details class="out-warnings"><summary>' + (warn.warns === 1 ? '1 compiler warning' : (warn.warns || 'Compiler') + ' warnings') + '</summary><pre class="out-diag">' + warn.html + '</pre></details>';
    }
    r.out.innerHTML = html;
  }

  /* =====================================================================
     MCQs
     ===================================================================== */
  function qOptions(q) {
    if (q.type === 'true-false') return ['True', 'False'];
    if (q.type === 'multiple-choice') return q.answers;
    return null;
  }
  // Real exam marking. Returns a fraction 0..1.
  function gradeMcq(q, picked, typed) {
    if (q.type === 'multiple-choice') {
      var correct = q.correct.slice();
      var right = 0, wrong = 0;
      picked.forEach(function (j) { if (correct.indexOf(j) >= 0) right++; else wrong++; });
      if (!q.multi) return (picked.length === 1 && right === 1) ? 1 : 0;
      var totalWrong = q.answers.length - correct.length;
      return Math.max(0, right / correct.length - (totalWrong ? wrong / totalWrong : 0));
    }
    if (q.type === 'true-false') {
      if (picked.length !== 1) return 0;
      return ((picked[0] === 0) === (q.correct === true)) ? 1 : 0;
    }
    var want = String(q.correct).trim();
    var got = String(typed || '').trim();
    if (q.type === 'numerical') {
      var a = parseFloat(got), b = parseFloat(want);
      if (!isNaN(a) && !isNaN(b)) return Math.abs(a - b) < 1e-9 ? 1 : 0;
      return got === want ? 1 : 0;
    }
    var norm = function (s) { return s.replace(/\s+/g, '').replace(/;+$/, ''); };
    return norm(got) === norm(want) ? 1 : 0;
  }
  function correctText(q) {
    if (q.type === 'multiple-choice') return q.correct.map(function (j) { return String.fromCharCode(97 + j); }).join(', ');
    if (q.type === 'true-false') return q.correct ? 'True' : 'False';
    return String(q.correct);
  }
  function kindLabel(q) {
    if (q.type === 'multiple-choice') return q.multi ? 'Select all that apply' : 'Select one';
    if (q.type === 'true-false') return 'True or false';
    if (q.type === 'numerical') return 'Type a number';
    return 'Type the answer';
  }
  var TOPIC_NAMES = {
    basics: 'Basics', functions: 'Functions', classes: 'Classes', memory: 'Memory and pointers', stl: 'STL',
    inheritance: 'Inheritance', exceptions: 'Exceptions', io: 'Streams and files', operators: 'Operators',
    polymorphism: 'Polymorphism', templates: 'Templates'
  };

  function mcqHtml(q, num, total, mode) {
    var ctx = { runners: [], defaultCpp: true };
    var opts = qOptions(q);
    var name = 'q' + q.id + '-' + uid('m');
    var body;
    if (opts) {
      var type = (q.type === 'multiple-choice' && q.multi) ? 'checkbox' : 'radio';
      body = '<fieldset class="mcq-opts"><legend class="sr-only">Answers</legend>' + opts.map(function (a, j) {
        return '<label class="opt" data-j="' + j + '"><input type="' + type + '" name="' + name + '" value="' + j + '">' +
          '<span class="opt-key" aria-hidden="true">' + String.fromCharCode(97 + j) + '</span>' +
          '<span class="opt-text">' + mdInline(a) + '</span>' +
          '<span class="opt-mark" aria-hidden="true"></span></label>';
      }).join('') + '</fieldset>';
    } else {
      body = '<div class="mcq-typed"><label for="' + name + '">Your answer</label>' +
        '<input id="' + name + '" class="text-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"' +
        (q.type === 'numerical' ? ' inputmode="decimal"' : '') + '></div>';
    }
    var mastered = state.mcq[q.id];
    return '<article class="mcq" data-qid="' + q.id + '">' +
      '<header class="mcq-meta">' +
        (num ? '<span class="mcq-num">' + num + (total ? ' of ' + total : '') + '</span>' : '') +
        '<span>' + esc(q.lesson) + '</span>' +
        (TOPIC_NAMES[q.topic] ? '<span>' + TOPIC_NAMES[q.topic] + '</span>' : '') +
        '<span class="mcq-kind">' + kindLabel(q) + '</span>' +
        (mastered && mode !== 'mock' ? '<span class="pill pill-done">' + ICON.check + 'Got it before</span>' : '') +
      '</header>' +
      '<div class="mcq-q prose">' + renderMarkdown(q.q, ctx) + '</div>' + body +
      (mode === 'mock' ? '' : '<div class="mcq-actions"><button class="btn btn-ink" type="button" data-act="mcq-check">Check</button>' +
        '<button class="btn btn-quiet" type="button" data-act="mcq-retry" hidden>Try again</button></div>') +
      '<div class="mcq-result" aria-live="polite" hidden></div>' +
      '</article>';
  }

  function readPicked(card) {
    return $$('input[type=checkbox]:checked, input[type=radio]:checked', card).map(function (i) { return +i.value; });
  }
  function revealMcq(card, q) {
    var picked = readPicked(card);
    var typedEl = $('.text-input', card);
    var typed = typedEl ? typedEl.value : '';
    var score = gradeMcq(q, picked, typed);
    $$('input', card).forEach(function (i) { i.disabled = true; });
    var correct = q.type === 'multiple-choice' ? q.correct : q.type === 'true-false' ? [q.correct ? 0 : 1] : [];
    $$('.opt', card).forEach(function (o) {
      var j = +o.dataset.j;
      var isRight = correct.indexOf(j) >= 0, isPicked = picked.indexOf(j) >= 0;
      if (isRight) o.classList.add('is-right');
      if (isPicked && !isRight) o.classList.add('is-wrong');
      $('.opt-mark', o).innerHTML = isRight ? ICON.check : (isPicked ? ICON.cross : '');
    });
    if (typedEl) typedEl.classList.add(score === 1 ? 'is-right' : 'is-wrong');
    var res = $('.mcq-result', card);
    var head = score === 1 ? 'Correct' : score > 0 ? 'Part marks: ' + score.toFixed(2) + ' of 1' : 'Not quite';
    var cls = score === 1 ? 'res-ok' : score > 0 ? 'res-part' : 'res-bad';
    res.className = 'mcq-result ' + cls;
    res.innerHTML = '<p class="res-head">' + (score === 1 ? ICON.check : ICON.cross) + '<strong>' + head + '</strong>' +
      (score < 1 ? '<span class="res-answer">Answer: <code>' + esc(correctText(q)) + '</code></span>' : '') + '</p>' +
      (q.why ? '<div class="res-why prose">' + mdBlock(q.why) + '</div>' : '');
    res.hidden = false;
    state.mcqTried[q.id] = 1;
    if (score === 1) state.mcq[q.id] = 1;
    save();
    refreshSidebar();
    return score;
  }
  function resetMcq(card) {
    $$('input', card).forEach(function (i) { i.disabled = false; if (i.type === 'text') i.value = ''; else i.checked = false; i.classList.remove('is-right', 'is-wrong'); });
    $$('.opt', card).forEach(function (o) { o.classList.remove('is-right', 'is-wrong'); $('.opt-mark', o).innerHTML = ''; });
    var res = $('.mcq-result', card); res.hidden = true; res.innerHTML = '';
  }
  // Delegated MCQ handling for lesson and practice views.
  function wireMcqs(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act="mcq-check"], [data-act="mcq-retry"]');
      if (!b) return;
      var card = b.closest('.mcq');
      var q = BANK.find(function (x) { return String(x.id) === card.dataset.qid; });
      if (!q) return;
      if (b.dataset.act === 'mcq-check') {
        var typed = $('.text-input', card);
        if (!readPicked(card).length && !(typed && typed.value.trim())) { toast('Pick an answer first'); return; }
        revealMcq(card, q);
        b.hidden = true;
        $('[data-act="mcq-retry"]', card).hidden = false;
      } else {
        resetMcq(card);
        b.hidden = true;
        $('[data-act="mcq-check"]', card).hidden = false;
      }
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('text-input')) {
        var card = e.target.closest('.mcq');
        var c = $('[data-act="mcq-check"]', card);
        if (c && !c.hidden) c.click();
      }
    });
  }

  /* =====================================================================
     Progress ring
     ===================================================================== */
  function ring(done, total, label, sub) {
    var r = 30, c = 2 * Math.PI * r;
    var frac = total ? Math.min(1, done / total) : 0;
    return '<div class="ring">' +
      '<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle class="ring-track" cx="36" cy="36" r="' + r + '"/>' +
      '<circle class="ring-fill" cx="36" cy="36" r="' + r + '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - frac)).toFixed(2) + '" transform="rotate(-90 36 36)"/></svg>' +
      '<div class="ring-text"><span class="ring-num">' + done + '<small>/' + total + '</small></span>' +
      '<span class="ring-label">' + esc(label) + '</span>' + (sub ? '<span class="ring-sub">' + sub + '</span>' : '') + '</div></div>';
  }

  /* =====================================================================
     Plan data (Sat 5 Dec to Wed 9 Dec)
     ===================================================================== */
  function L(n) { var x = LESSONS.find(function (l) { return l.n === n; }); return x ? '#/lesson/' + x.slug : '#/'; }
  var PLAN = [
    { date: '2026-12-05', d: 'Saturday 5 December', t: 'Weeks 1 and 2 fast, then exceptions and streams', items: [
      ['sat-00', 'Read lesson 00: the exam and how to use this site', 10, function () { return L(0); }],
      ['sat-01', 'Lessons 01 to 03: first program, loops and functions, references (quick: you did these for the midterm)', 50, function () { return L(1); }],
      ['sat-02', 'Lessons 04 and 05: classes, pointers and the heap', 45, function () { return L(4); }],
      ['sat-03', 'Lesson 09: exceptions', 35, function () { return L(9); }],
      ['sat-04', 'Drills 01 and 02 (exceptions)', 40, '#/drills'],
      ['sat-05', 'Lesson 10: streams, formatting, files, stringstream', 40, function () { return L(10); }],
      ['sat-06', 'Drills 03, 04 and 05 (iomanip, stringstream, files)', 60, '#/drills'],
      ['sat-07', 'Ed lab redo: Lab 8 Unsafe stack, Piping, Loading bar', 40],
      ['sat-08', 'Ed: Tutorial 8 Terminal', 25],
      ['sat-09', 'Paper: Final sample 1 Q1 Temperature Range (10 min)', 15, '#/papers'],
      ['sat-10', 'Paper: Final sample 2 Q1 Run-Length Decoder, Q3 Robot Waypoint Distance', 35, '#/papers'],
      ['sat-11', 'MCQs: Labs 1 and 2 quizzes (basics, functions)', 30, '#/practice'],
      ['sat-12', 'MCQs: exceptions and streams topics', 15, '#/practice']
    ] },
    { date: '2026-12-06', d: 'Sunday 6 December', t: 'STL and inheritance, then operators and polymorphism', items: [
      ['sun-00', 'Lessons 06 to 08: enum class and containers, inheritance, iterators and algorithms', 75, function () { return L(6); }],
      ['sun-01', 'Lesson 11: operator overloading', 40, function () { return L(11); }],
      ['sun-02', 'Drills 06 and 07 (Vec2, Counter)', 45, '#/drills'],
      ['sun-03', 'Lesson 12: polymorphism', 40, function () { return L(12); }],
      ['sun-04', 'Drills 08, 09 and 10 (Shapes, adapter, payroll)', 60, '#/drills'],
      ['sun-05', 'Ed lab redo: Lab 8 Complex operators, Doubler; Lab 9 Simple upcast, Legacy robot adapter', 50],
      ['sun-06', 'Ed: Tutorial 9 Employees', 25],
      ['sun-07', 'Paper: Final sample 1 Q2 Sensor Calibration, Q4 Duration, Q6 Sparse Vector', 50, '#/papers'],
      ['sun-08', 'Paper: Final sample 2 Q2 2D Vector, Q5 Actuator Controller, Q6 Moving Window', 50, '#/papers'],
      ['sun-09', 'Paper: 2026 midterm coding, Vector Swapper and FootballMatch', 25],
      ['sun-10', 'MCQs: Labs 3, 4, 5 and Lab 8 quizzes', 30, '#/practice']
    ] },
    { date: '2026-12-07', d: 'Monday 7 December', t: 'Templates, STL and Q7', items: [
      ['mon-00', 'Lesson 13: templates', 40, function () { return L(13); }],
      ['mon-01', 'Drills 11 to 14 (templates)', 75, '#/drills'],
      ['mon-02', 'Lesson 14: Q7 skills, BFS and ordering', 30, function () { return L(14); }],
      ['mon-03', 'Drills 18 and 20 (map and set, algorithms)', 35, '#/drills'],
      ['mon-04', 'Ed lab redo: Lab 9 Function templates, Weak compare, SmartPointer; Tutorial 9 Union', 50],
      ['mon-05', 'Paper: Final sample 1 Q3 Bounded Buffer, Q5 Command Frequency, Q7 Grandmaster', 60, '#/papers'],
      ['mon-06', 'Paper: Final sample 2 Q4 Frequency Table, Q7 Prerequisites', 50, '#/papers'],
      ['mon-07', 'Paper: 2026 midterm coding, TravellingRobot, Primes, HolidayPlanner', 40],
      ['mon-08', 'MCQs: Lab 9 quiz, Midterm theory sample, 2026 midterm MCQs', 30, '#/practice']
    ] },
    { date: '2026-12-08', d: 'Tuesday 8 December', t: 'Exam technique and the full rehearsal', items: [
      ['tue-00', 'Lesson 15: exam technique, reading a spec to a full-mark answer', 35, function () { return L(15); }],
      ['tue-01', 'Reread the cheat sheets of lessons 01 to 08 and the W10 Kahoot list', 30],
      ['tue-02', 'Drills 15, 16, 17 and 19 (Weeks 1 to 5 refreshers)', 60, '#/drills'],
      ['tue-03', 'Final theory sample: 15 questions in 20 minutes, closed book', 20, '#/practice'],
      ['tue-04', 'Mock final: 7 questions, 2 hours, no notes', 120, '#/drills'],
      ['tue-05', 'Mark it (./test.sh mock-final/q*/) and redo every miss', 45, '#/drills'],
      ['tue-06', 'MCQs: finish every question left in the bank', 40, '#/practice'],
      ['tue-07', 'Timed MCQ mock, until you score 13 or more out of 15 twice', 30, '#/practice'],
      ['tue-08', 'Redo any sample paper question you failed', 30, '#/papers'],
      ['tue-09', 'Pack: UNSW ID, phone, pen', 5]
    ] },
    { date: '2026-12-09', d: 'Wednesday 9 December', t: 'Exam day, start 1:10 pm', exam: true, items: [
      ['wed-00', 'Reread every red trap box in the lessons', 30],
      ['wed-01', 'One timed MCQ mock to warm up', 20, '#/practice'],
      ['wed-02', 'Leave early: J17 room 203, seat 52, by 1:00 pm', 0],
      ['wed-03', 'Reading time: read all 7 coding questions and plan your order', 0]
    ] }
  ];
  function planItemHref(it) { var h = it[3]; return typeof h === 'function' ? h() : h; }
  function planTotals() {
    var n = 0, done = 0, mins = 0, minsDone = 0;
    PLAN.forEach(function (day) {
      day.items.forEach(function (it) {
        n++; mins += it[2];
        if (state.plan[it[0]]) { done++; minsDone += it[2]; }
      });
    });
    return { n: n, done: done, mins: mins, minsDone: minsDone };
  }
  function sydneyDate() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function todayIndex() {
    var t = sydneyDate();
    for (var i = 0; i < PLAN.length; i++) if (PLAN[i].date === t) return i;
    if (t < PLAN[0].date) return 0;
    return -1;
  }
  function planItemHtml(it) {
    var id = 'plan-' + it[0];
    var href = planItemHref(it);
    return '<li class="check-item' + (state.plan[it[0]] ? ' is-done' : '') + '">' +
      '<input type="checkbox" id="' + id + '" data-plan="' + it[0] + '"' + (state.plan[it[0]] ? ' checked' : '') + '>' +
      '<label for="' + id + '"><span class="check-box" aria-hidden="true">' + ICON.check + '</span><span class="check-text">' + esc(it[1]) + '</span></label>' +
      '<span class="check-meta">' + (it[2] ? '<span class="mins">' + it[2] + ' min</span>' : '') +
      (href ? '<a class="open-link" href="' + href + '">Open<span class="sr-only">: ' + esc(it[1]) + '</span></a>' : '') + '</span></li>';
  }
  function wirePlanChecks(root, after) {
    root.addEventListener('change', function (e) {
      var id = e.target.dataset && e.target.dataset.plan;
      if (!id) return;
      if (e.target.checked) state.plan[id] = 1; else delete state.plan[id];
      e.target.closest('.check-item').classList.toggle('is-done', e.target.checked);
      save();
      if (after) after();
    });
  }

  /* =====================================================================
     Drills
     ===================================================================== */
  var DRILLS = [
    ['01', '01-exceptions-safe-divide', 'Exceptions: safe divide and parse age', 'throw, try, catch, rethrowing std::stoi errors', 'Sat'],
    ['02', '02-exceptions-bounded-stack', 'Exceptions in a class: BoundedStack', 'invalid_argument, length_error, out_of_range', 'Sat'],
    ['03', '03-iomanip-format-table', 'iomanip: table and loading bar', 'setw, left, right, fixed, setprecision', 'Sat'],
    ['04', '04-stringstream-parsing', 'stringstream: split, average, join', 'getline with a delimiter, >> until it fails', 'Sat'],
    ['05', '05-file-io-lines', 'File I/O: write, read, count', 'ofstream, ifstream, ios::app, runtime_error', 'Sat'],
    ['06', '06-operators-vec2', 'Operators: Vec2', 'member += -= *=, unary -, non-member + -, friend == != <<', 'Sun'],
    ['07', '07-operators-counter', 'Operators: wrap-around Counter', 'prefix and postfix ++, <, ==, <<', 'Sun'],
    ['08', '08-polymorphism-shapes', 'Polymorphism: Shapes', 'abstract class, override, vector<Shape*>, dynamic_cast', 'Sun'],
    ['09', '09-polymorphism-sensor-adapter', 'Polymorphism: Sensor adapter', 'adapter with a reference member (Lab 9 style)', 'Sun'],
    ['10', '10-polymorphism-payroll', 'Polymorphism: Payroll', 'const Base&, virtual destructor (Tutorial 9)', 'Sun'],
    ['11', '11-templates-functions', 'Function templates', 'two type parameters, auto, non-type int N', 'Mon'],
    ['12', '12-templates-specialisation', 'Template specialisation', 'template <>, pointer overloads (Lab 9 weakCompare)', 'Mon'],
    ['13', '13-templates-class-fixedarray', 'Class templates: Box, FixedArray', 'out-of-class Box<T>:: definitions', 'Mon'],
    ['14', '14-templates-class-registry', 'Class template, two types: Registry', 'template <typename K, typename V> over std::map', 'Mon'],
    ['15', '15-refresh-vector-functions', 'Refresh: vector functions', 'Weeks 1 to 5, function-only vector task', 'Tue'],
    ['16', '16-refresh-enum-traffic-light', 'Refresh: header-only class, enum class', 'Weeks 1 to 5', 'Tue'],
    ['17', '17-refresh-pointers-heap', 'Refresh: pointers and the heap', 'new[], delete[], pointer into an array, nullptr', 'Tue'],
    ['18', '18-refresh-stl-containers', 'Refresh: map, set, tuple', 'Weeks 1 to 5', 'Mon'],
    ['19', '19-refresh-inheritance-ctor-order', 'Refresh: inheritance and ctor order', 'protected, constructor chaining, ctor and dtor order', 'Tue'],
    ['20', '20-refresh-algorithms', 'Refresh: algorithm, numeric, iterators', 'sort with a comparator, find, count, erase-remove, accumulate', 'Mon']
  ];
  var MOCK_QS = [
    ['Q1', 'q1-battery-drain', 'Battery Drain', '2.7', 'function in a .cpp, ifstream >>, runtime_error, invalid_argument'],
    ['Q2', 'q2-motion-profiles', 'Motion Profiles', '2.7', 'abstract base and 2 derived, pure virtual, const Base&'],
    ['Q3', 'q3-charging-stations', 'Nearest Charging Station', '2.7', 'getline parsing, skip blank and # lines, std::stod, ties'],
    ['Q4', 'q4-heading', 'Heading', '2.7', 'header-only operators + += -- - == <, zero-padded <<'],
    ['Q5', 'q5-slowest-tasks', 'Slowest Tasks', '2.7', 'map, std::sort with a comparator, tie-breaks, top k'],
    ['Q6', 'q6-matrix2', '2x2 Matrix', '2.7', 'operators + * *= == <<, out_of_range, logic_error'],
    ['Q7', 'q7-dock-network', 'Dock Network', '2.8', 'map<string, set<string>>, + == <<, breadth-first search']
  ];

  /* =====================================================================
     Sidebar
     ===================================================================== */
  function buildSidebar() {
    var groups = [], byWeek = {};
    LESSONS.forEach(function (l) {
      if (!byWeek[l.week]) { byWeek[l.week] = []; groups.push(l.week); }
      byWeek[l.week].push(l);
    });
    $('#nav-lessons').innerHTML = groups.map(function (w) {
      return '<div class="nav-group"><p class="nav-week">' + esc(w) + '</p>' + byWeek[w].map(function (l) {
        return '<a class="nav-link nav-lesson" href="#/lesson/' + l.slug + '" data-route="lesson/' + l.slug + '">' +
          '<span class="nav-num">' + pad2(l.n) + '</span><span class="nav-title">' + esc(l.title) + '</span>' +
          '<span class="nav-tick" data-tick="' + l.slug + '" aria-hidden="true"></span></a>';
      }).join('') + '</div>';
    }).join('');
    $('.nav-home').innerHTML = ICON.home + '<span class="nav-title">Home</span>';
    var tools = { practice: ['practice', 'Practice questions'], papers: ['papers', 'Past papers'], plan: ['plan', '4-day plan'], drills: ['drills', 'Laptop drills'] };
    Object.keys(tools).forEach(function (k) {
      $('.nav-link[data-route="' + k + '"]').innerHTML = ICON[tools[k][0]] + '<span class="nav-title">' + tools[k][1] + '</span><span class="nav-count" data-count="' + k + '"></span>';
    });
    refreshSidebar();
  }
  function refreshSidebar() {
    LESSONS.forEach(function (l) {
      var t = $('[data-tick="' + l.slug + '"]');
      if (!t) return;
      var done = !!state.lessons[l.slug];
      t.innerHTML = done ? ICON.check : '';
      t.classList.toggle('done', done);
      var link = t.closest('a');
      link.setAttribute('aria-label', 'Lesson ' + pad2(l.n) + ': ' + l.title + (done ? ', done' : ''));
    });
    var m = BANK.filter(function (q) { return state.mcq[q.id]; }).length;
    var pc = $('[data-count="practice"]'); if (pc) pc.textContent = m + '/' + BANK.length;
    var ps = WALK.filter(function (w) { var s = state.papers[w.paper + '-' + w.q]; return s && s.solved; }).length;
    var pp = $('[data-count="papers"]'); if (pp) pp.textContent = ps + '/' + WALK.length;
    var pt = planTotals();
    var pl = $('[data-count="plan"]'); if (pl) pl.textContent = pt.done + '/' + pt.n;
    var dd = Object.keys(state.drills).filter(function (k) { return state.drills[k]; }).length;
    var dr = $('[data-count="drills"]'); if (dr) dr.textContent = dd + '/' + (DRILLS.length + MOCK_QS.length);
    var sc = $('#side-count');
    if (sc) sc.textContent = countdownShort();
  }
  function countdownShort() {
    var ms = EXAM_START - new Date();
    if (ms <= 0) return 'Exam day: good luck';
    var d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000);
    return d > 0 ? d + (d === 1 ? ' day ' : ' days ') + h + ' h to the exam' : h + ' h ' + Math.floor(ms % 3600000 / 60000) + ' min to the exam';
  }
  function setActiveNav(key) {
    $$('.nav-link').forEach(function (a) {
      var on = a.dataset.route === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ---------- mobile menu ---------- */
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    $('#menu-btn').setAttribute('aria-expanded', String(open));
    $('#scrim').hidden = !open;
    if (open) {
      var a = $('.nav-link.active') || $('.nav-link');
      if (a) { a.scrollIntoView({ block: 'center' }); a.focus({ preventScroll: true }); }
    }
  }

  /* =====================================================================
     Views
     ===================================================================== */
  // Replace #view with a fresh node so delegated listeners never pile up across routes.
  function setView(html, cls) {
    var old = $('#view');
    var v = old.cloneNode(false);
    v.className = 'view ' + (cls || '');
    v.innerHTML = html;
    old.parentNode.replaceChild(v, old);
    return v;
  }
  function focusHeading() {
    var h = $('#view h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  /* ---------- Home ---------- */
  function viewHome() {
    document.title = 'MTRN2500 Final: C++ study notebook';
    var lessonsDone = LESSONS.filter(function (l) { return state.lessons[l.slug]; }).length;
    var mcqDone = BANK.filter(function (q) { return state.mcq[q.id]; }).length;
    var papersDone = WALK.filter(function (w) { var s = state.papers[w.paper + '-' + w.q]; return s && s.solved; }).length;
    var last = state.last && LESSONS.find(function (l) { return l.slug === state.last.slug; });
    var next = LESSONS.find(function (l) { return !state.lessons[l.slug]; });
    var cont;
    if (last) {
      var pct = Math.round((state.last.frac || 0) * 100);
      cont = '<a class="card card-link continue" href="#/lesson/' + last.slug + '" data-resume="1">' +
        '<span class="card-kicker">Continue where you left off</span>' +
        '<span class="continue-num">' + pad2(last.n) + '</span><span class="continue-title">' + esc(last.title) + '</span>' +
        '<span class="bar"><span style="width:' + pct + '%"></span></span><span class="card-foot">' + pct + '% read · ' + esc(last.week) + '</span></a>';
    } else {
      var first = next || LESSONS[0];
      cont = '<a class="card card-link continue" href="#/lesson/' + first.slug + '">' +
        '<span class="card-kicker">Start here</span><span class="continue-num">' + pad2(first.n) + '</span>' +
        '<span class="continue-title">' + esc(first.title) + '</span><span class="card-foot">' + first.minutes + ' min</span></a>';
    }
    var ti = todayIndex();
    var today = ti >= 0 ? PLAN[ti] : null;
    var todayHtml = today
      ? '<section class="card today"><div class="card-head"><h2>Today: ' + esc(today.d) + '</h2><a class="text-link" href="#/plan">Full plan</a></div>' +
        '<p class="muted">' + esc(today.t) + '</p><ul class="checklist">' + today.items.map(planItemHtml).join('') + '</ul></section>'
      : '<section class="card today"><div class="card-head"><h2>The plan is finished</h2><a class="text-link" href="#/plan">Full plan</a></div><p class="muted">Keep practising mixed questions.</p></section>';

    var v = setView(
      '<header class="home-head">' +
        '<p class="eyebrow">MTRN2500 final exam · Wednesday 9 December, 1:10 pm</p>' +
        '<h1 class="display">Learn C++ from zero, <span class="hl">then pass the final.</span></h1>' +
        '<div class="countdown" id="countdown" aria-live="off"></div>' +
        '<p class="home-where">J17 room 203, seat 52. Arrive by 1:00 pm with your UNSW ID and phone.</p>' +
      '</header>' +
      timelineHtml() +
      '<div class="home-grid">' +
        '<div class="home-col">' + cont +
          '<section class="card rings"><h2 class="sr-only">Progress</h2>' +
            ring(lessonsDone, LESSONS.length, 'Lessons', '<a href="#/lesson/' + (next || LESSONS[0]).slug + '">Next lesson</a>') +
            ring(mcqDone, BANK.length, 'MCQs mastered', '<a href="#/practice">Practise</a>') +
            ring(papersDone, WALK.length, 'Paper questions', '<a href="#/papers">Open papers</a>') +
          '</section>' +
        '</div>' +
        '<div class="home-col">' + todayHtml + '</div>' +
      '</div>', 'view-wide');
    var cd = $('#countdown', v);
    function tick() {
      var ms = EXAM_START - new Date();
      if (ms <= 0) { cd.innerHTML = '<span class="cd-done">Exam time. You have got this.</span>'; return; }
      var d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
      cd.innerHTML = [[d, d === 1 ? 'day' : 'days'], [h, 'hours'], [m, 'min'], [s, 'sec']].map(function (p) {
        return '<span class="cd-unit"><span class="cd-n">' + pad2(p[0]) + '</span><span class="cd-l">' + p[1] + '</span></span>';
      }).join('');
      cd.setAttribute('aria-label', d + ' days, ' + h + ' hours and ' + m + ' minutes until the exam');
    }
    tick();
    var iv = setInterval(tick, 1000);
    cleanup.push(function () { clearInterval(iv); });
    wirePlanChecks(v, refreshSidebar);
    $('[data-resume]', v) && $('[data-resume]', v).addEventListener('click', function () { resumeScroll = true; });
  }

  function timelineHtml() {
    var total = 155;
    var seg = function (cls, mins, name) {
      return '<div class="tl-seg ' + cls + '" style="flex-grow:' + mins + '"><span class="tl-seg-label">' + name + '</span></div>';
    };
    var w = function (m) { return (m / total * 100).toFixed(3) + '%'; };
    return '<section class="card timeline" aria-labelledby="tl-h">' +
      '<div class="card-head"><h2 id="tl-h">The exam, drawn to scale</h2><span class="muted">155 minutes, 30 marks</span></div>' +
      '<div class="tl-row"><span class="tl-axis">Time</span><div class="tl-bar">' +
        seg('tl-read', 15, '15') + seg('tl-theory', 20, '20') + seg('tl-code', 120, 'Coding, 120 min') +
      '</div></div>' +
      '<div class="tl-ticks" aria-hidden="true"><span style="left:0">0</span><span style="left:' + w(15) + '">15</span><span style="left:' + w(35) + '">35</span><span style="left:100%">155 min</span></div>' +
      '<div class="tl-row"><span class="tl-axis">Marks</span><div class="tl-bar tl-bar-marks">' +
        '<div class="tl-seg tl-theory" style="flex-grow:11"><span class="tl-seg-label">11</span></div>' +
        '<div class="tl-seg tl-code" style="flex-grow:19"><span class="tl-seg-label">19 marks</span></div>' +
      '</div></div>' +
      '<ul class="tl-legend">' +
        '<li><span class="key tl-read"></span><span><strong>Reading, 15 min.</strong> Shared by both sections. Read all 7 coding questions and plan your order.</span></li>' +
        '<li><span class="key tl-theory"></span><span><strong>Theory, 20 min, 11 marks.</strong> 15 multiple-choice questions on paper, closed book. About 80 seconds each.</span></li>' +
        '<li><span class="key tl-code"></span><span><strong>Coding, 120 min, 19 marks.</strong> 7 questions on Ed in Safe Exam Browser. Q1 to Q6 are 2.7 marks, Q7 is 2.8.</span></li>' +
      '</ul></section>';
  }

  /* ---------- Lesson ---------- */
  var resumeScroll = false;
  function fetchText(url) {
    if (mdCache[url] != null) return Promise.resolve(mdCache[url]);
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) { mdCache[url] = t; return t; });
  }

  function viewLesson(slug) {
    var idx = LESSONS.findIndex(function (l) { return l.slug === slug; });
    var lesson = LESSONS[idx];
    var isFixture = !lesson && /^_/.test(slug);
    if (!lesson && !isFixture) { viewNotFound(); return; }
    lesson = lesson || { n: 99, slug: slug, title: 'Fixture', week: 'Test', minutes: 0, topic: 'basics' };
    setView('<p class="loading">Loading lesson</p>', 'view-lesson');
    var token = routeToken;
    fetchText('lessons/' + slug + '.md').then(function (src) {
      if (token !== routeToken) return;
      renderLesson(lesson, idx, src);
    }, function () {
      if (token !== routeToken) return;
      renderLesson(lesson, idx, null);
    });
  }

  function renderLesson(lesson, idx, src) {
    var ctx = { runners: [], defaultCpp: false };
    var title = lesson.title, body;
    if (src != null) {
      var m = src.match(/^\s*#\s+(.+)\s*$/m);
      if (m) { title = m[1].trim(); src = src.replace(m[0], ''); }
      body = renderMarkdown(src, ctx);
    } else {
      body = '<div class="callout callout-tip"><div class="callout-head"><span class="callout-icon">' + ICON.tip + '</span><span class="callout-label">Not here yet</span></div>' +
        '<div class="callout-body"><p>This lesson is still being written. Check back soon, or carry on with the next one.</p></div></div>';
    }
    document.title = 'Lesson ' + pad2(lesson.n) + ': ' + title + ' · MTRN2500 Final';
    var prev = idx > 0 ? LESSONS[idx - 1] : null;
    var next = idx >= 0 && idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;
    var done = !!state.lessons[lesson.slug];

    // Check yourself: up to 6 bank questions on this lesson's topic.
    var qs = lesson.topic && lesson.topic !== 'none' ? BANK.filter(function (q) { return q.topic === lesson.topic; }) : [];
    qs = qs.slice().sort(function (a, b) { return (state.mcq[a.id] ? 1 : 0) - (state.mcq[b.id] ? 1 : 0); });
    var pick = qs.slice(0, 6);
    var check = pick.length
      ? '<section class="check-yourself" aria-labelledby="cy-h"><h2 id="cy-h">Check yourself</h2>' +
        '<p class="muted">' + pick.length + ' real course questions on ' + esc(TOPIC_NAMES[lesson.topic] || lesson.topic).toLowerCase() +
        ', marked the way the exam marks them. <a href="#/practice">All ' + BANK.length + ' questions</a></p>' +
        pick.map(function (q, i) { return mcqHtml(q, i + 1, pick.length, 'lesson'); }).join('') + '</section>'
      : '';

    var v = setView(
      '<div class="lesson-layout"><article class="lesson">' +
        '<header class="lesson-head">' +
          '<p class="lesson-meta"><span class="lesson-n">Lesson ' + pad2(lesson.n) + '</span><span>' + esc(lesson.week) + '</span><span>' + lesson.minutes + ' min</span>' +
          (done ? '<span class="pill pill-done">' + ICON.check + 'Done</span>' : '') + '</p>' +
          '<h1>' + mdInline(title) + '</h1>' +
        '</header>' +
        '<div class="prose lesson-body">' + body + '</div>' + check +
        '<footer class="lesson-foot">' +
          '<button class="btn ' + (done ? 'btn-quiet' : 'btn-yellow') + ' done-btn" type="button" data-act="lesson-done" aria-pressed="' + done + '">' +
            ICON.check + '<span>' + (done ? 'Lesson done (undo)' : 'Mark lesson as done') + '</span></button>' +
          '<nav class="pager" aria-label="Lessons">' +
            (prev ? '<a class="pager-link prev" href="#/lesson/' + prev.slug + '">' + ICON.arrowL + '<span><small>Previous</small>' + pad2(prev.n) + ' ' + esc(prev.title) + '</span></a>' : '<span></span>') +
            (next ? '<a class="pager-link next" href="#/lesson/' + next.slug + '"><span><small>Next</small>' + pad2(next.n) + ' ' + esc(next.title) + '</span>' + ICON.arrowR + '</a>' : '<a class="pager-link next" href="#/practice"><span><small>Next</small>Practice questions</span>' + ICON.arrowR + '</a>') +
          '</nav>' +
        '</footer>' +
      '</article><aside class="toc" aria-label="On this page"></aside></div>', 'view-lesson');

    enhance(v, ctx);
    wireReveals(v, ctx);
    wireMcqs(v);

    // headings: ids + table of contents
    var hs = $$('.lesson-body > h2, .check-yourself > h2', v);
    var used = {};
    hs.forEach(function (h) {
      var id = slugify(h.textContent) || 'section';
      while (used[id]) id += '-x';
      used[id] = 1;
      h.id = id;
    });
    var toc = $('.toc', v);
    if (hs.length > 2) {
      toc.innerHTML = '<p class="toc-title">On this page</p><ol>' + hs.map(function (h) {
        return '<li><button type="button" data-goto="' + h.id + '">' + esc(h.textContent) + '</button></li>';
      }).join('') + '</ol>';
      toc.addEventListener('click', function (e) {
        var b = e.target.closest('[data-goto]');
        if (!b) return;
        var t = document.getElementById(b.dataset.goto);
        if (t) { t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
      });
      var spy = function () {
        var cur = hs[0];
        hs.forEach(function (h) { if (h.getBoundingClientRect().top < 140) cur = h; });
        $$('[data-goto]', toc).forEach(function (b) { b.classList.toggle('active', b.dataset.goto === cur.id); });
      };
      window.addEventListener('scroll', spy, { passive: true });
      cleanup.push(function () { window.removeEventListener('scroll', spy); });
      spy();
    } else toc.remove();

    v.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act="lesson-done"]');
      if (!b) return;
      var now = !state.lessons[lesson.slug];
      if (now) state.lessons[lesson.slug] = 1; else delete state.lessons[lesson.slug];
      save(); refreshSidebar();
      b.setAttribute('aria-pressed', String(now));
      b.className = 'btn ' + (now ? 'btn-quiet' : 'btn-yellow') + ' done-btn';
      b.querySelector('span').textContent = now ? 'Lesson done (undo)' : 'Mark lesson as done';
      toast(now ? 'Lesson ' + pad2(lesson.n) + ' marked done' : 'Marked not done');
    });

    // remember position for "continue where you left off"
    if (lesson.n !== 99) {
      var prevFrac = state.last && state.last.slug === lesson.slug ? state.last.frac || 0 : 0;
      state.last = { slug: lesson.slug, frac: prevFrac };
      save();
      if (resumeScroll && prevFrac > 0.02) {
        requestAnimationFrame(function () {
          window.scrollTo(0, prevFrac * (document.documentElement.scrollHeight - window.innerHeight));
        });
      }
      var saveT = null;
      var onScroll = function () {
        clearTimeout(saveT);
        saveT = setTimeout(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          state.last = { slug: lesson.slug, frac: max > 0 ? Math.min(1, window.scrollY / max) : 1 };
          save();
        }, 400);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanup.push(function () { window.removeEventListener('scroll', onScroll); clearTimeout(saveT); });
    }
    resumeScroll = false;
  }

  function wireReveals(root, ctx) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act="reveal"]');
      if (b) {
        var t = document.getElementById(b.getAttribute('aria-controls'));
        if (!t) return;
        var open = t.hidden;
        t.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        b.textContent = open ? b.dataset.hide : b.dataset.show;
        if (open) {
          mountRunners(t, ctx);
          editors.forEach(function (r) { if (t.contains(r.el)) r.cm.refresh(); });
        }
        return;
      }
      var c = e.target.closest('[data-act="copy-ro"]');
      if (c) copyText($('pre', c.parentElement).textContent);
    });
  }

  /* ---------- Practice ---------- */
  var practiceFilter = { status: 'todo', source: 'all', topic: 'all' };
  var mock = null;
  function isPaperSource(q) { return /Sample|Midterm/.test(q.lesson); }

  function viewPractice() {
    document.title = 'Practice questions · MTRN2500 Final';
    if (mock && mock.active) { renderMockView(); return; }
    var sources = [], topics = [];
    BANK.forEach(function (q) {
      if (sources.indexOf(q.lesson) < 0) sources.push(q.lesson);
      if (topics.indexOf(q.topic) < 0) topics.push(q.topic);
    });
    sources.sort(function (a, b) {
      var pa = /^Lab/.test(a) ? 1 : 0, pb = /^Lab/.test(b) ? 1 : 0;
      if (pa !== pb) return pa - pb;
      return a.localeCompare(b, undefined, { numeric: true });
    });
    var mastered = BANK.filter(function (q) { return state.mcq[q.id]; }).length;
    var mocks = state.mocks.slice(-3).reverse();
    var v = setView(
      '<header class="page-head"><h1>Practice questions</h1>' +
        '<p class="lede">Every theory question from the labs, the sample papers and the midterm. Marked with the real rule: single-select needs exactly one tick, multi-select scores max(0, right/total right - wrong/total wrong).</p></header>' +
      '<div class="practice-top">' +
        '<section class="card rings rings-one">' + ring(mastered, BANK.length, 'Mastered', 'Answered correctly at least once') + '</section>' +
        '<section class="card mock-card"><h2>Timed mock</h2><p>15 questions in 20 minutes, like the theory section: about 7 from the sample papers and midterm, 8 from the labs. It submits itself when time runs out.</p>' +
          '<button class="btn btn-yellow" type="button" data-act="mock-start">' + ICON.timer + '<span>Start the 20 minute mock</span></button>' +
          (mocks.length ? '<p class="mock-history">Recent: ' + mocks.map(function (m) { return '<span>' + m.score.toFixed(1) + '/15 (' + (m.score / 15 * 11).toFixed(1) + '/11)</span>'; }).join('') + '</p>' : '') +
        '</section>' +
      '</div>' +
      '<form class="filters" aria-label="Filter questions" onsubmit="return false">' +
        '<div class="seg" role="radiogroup" aria-label="Show">' +
          ['todo', 'all'].map(function (k) {
            return '<label class="seg-opt"><input type="radio" name="pf-status" value="' + k + '"' + (practiceFilter.status === k ? ' checked' : '') + '><span>' + (k === 'todo' ? 'Not yet correct' : 'All questions') + '</span></label>';
          }).join('') + '</div>' +
        '<label class="select"><span>Source</span><select name="pf-source"><option value="all">All sources</option>' +
          sources.map(function (s) { return '<option' + (practiceFilter.source === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label>' +
        '<label class="select"><span>Topic</span><select name="pf-topic"><option value="all">All topics</option>' +
          topics.map(function (t) { return '<option value="' + t + '"' + (practiceFilter.topic === t ? ' selected' : '') + '>' + esc(TOPIC_NAMES[t] || t) + '</option>'; }).join('') + '</select></label>' +
      '</form>' +
      '<p class="filter-count" id="pf-count" aria-live="polite"></p>' +
      '<div class="mcq-list" id="pf-list"></div>', 'view-mid');

    function draw() {
      var list = BANK.filter(function (q) {
        if (practiceFilter.status === 'todo' && state.mcq[q.id]) return false;
        if (practiceFilter.source !== 'all' && q.lesson !== practiceFilter.source) return false;
        if (practiceFilter.topic !== 'all' && q.topic !== practiceFilter.topic) return false;
        return true;
      });
      $('#pf-count', v).textContent = list.length === 1 ? '1 question' : list.length + ' questions';
      $('#pf-list', v).innerHTML = list.length
        ? list.map(function (q, i) { return mcqHtml(q, i + 1, list.length, 'practice'); }).join('')
        : '<div class="empty card"><p><strong>Nothing left here.</strong> Every question in this filter is answered correctly. Switch to All questions to review, or try the timed mock.</p></div>';
    }
    draw();
    $('.filters', v).addEventListener('change', function (e) {
      var n = e.target.name;
      if (n === 'pf-status') practiceFilter.status = e.target.value;
      if (n === 'pf-source') practiceFilter.source = e.target.value;
      if (n === 'pf-topic') practiceFilter.topic = e.target.value;
      draw();
    });
    wireMcqs(v);
    v.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="mock-start"]')) startMock();
    });
  }

  function startMock() {
    var paper = shuffle(BANK.filter(isPaperSource));
    var labs = shuffle(BANK.filter(function (q) { return !isPaperSource(q); }));
    var qs = shuffle(paper.slice(0, 7).concat(labs.slice(0, 8)));
    mock = { active: true, qs: qs, end: Date.now() + 20 * 60 * 1000, submitted: false };
    window.scrollTo(0, 0);
    renderMockView();
  }

  function renderMockView() {
    var v = setView(
      '<header class="page-head"><h1>Timed mock: theory section</h1>' +
        '<p class="lede">15 questions, 20 minutes. No Check buttons: answer everything, then submit. Scored out of 15 and scaled to 11 marks.</p></header>' +
      '<div class="mock-bar" role="region" aria-label="Mock timer"><span class="mock-time" id="mock-time">' + ICON.timer + '<span>20:00</span></span>' +
        '<span class="mock-answered" id="mock-answered">0 of 15 answered</span>' +
        '<button class="btn btn-ink" type="button" data-act="mock-submit">Submit</button></div>' +
      '<div class="mock-result" id="mock-result" hidden></div>' +
      '<div class="mcq-list">' + mock.qs.map(function (q, i) { return mcqHtml(q, i + 1, 15, 'mock'); }).join('') + '</div>' +
      '<div class="mock-foot"><button class="btn btn-yellow" type="button" data-act="mock-submit">Submit the mock</button>' +
        '<button class="btn btn-quiet" type="button" data-act="mock-quit">Leave without scoring</button></div>', 'view-mid');
    var timeEl = $('#mock-time span', v);
    function tick() {
      if (mock.submitted) return;
      var left = Math.max(0, (mock.end - Date.now()) / 1000);
      timeEl.textContent = fmtClock(left);
      $('#mock-time', v).classList.toggle('low', left < 120);
      if (left <= 0) submitMock(v, true);
    }
    tick();
    var iv = setInterval(tick, 500);
    cleanup.push(function () { clearInterval(iv); });
    function answered() {
      var n = $$('.mcq', v).filter(function (c) { var t = $('.text-input', c); return readPicked(c).length || (t && t.value.trim()); }).length;
      $('#mock-answered', v).textContent = n + ' of 15 answered';
    }
    v.addEventListener('change', answered);
    v.addEventListener('input', answered);
    v.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="mock-submit"]')) {
        if (mock.submitted) return;
        submitMock(v, false);
      } else if (e.target.closest('[data-act="mock-quit"]')) {
        mock = null; viewPractice(); window.scrollTo(0, 0);
      } else if (e.target.closest('[data-act="mock-done"]')) {
        mock = null; viewPractice(); window.scrollTo(0, 0);
      }
    });
  }

  function submitMock(v, auto) {
    mock.submitted = true;
    var total = 0;
    $$('.mcq', v).forEach(function (card, i) { total += revealMcq(card, mock.qs[i]); });
    state.mocks.push({ at: Date.now(), score: total });
    save();
    var scaled = total / 15 * 11;
    var res = $('#mock-result', v);
    res.innerHTML = '<div class="card mock-score"><p class="muted">' + (auto ? 'Time is up. Submitted automatically.' : 'Submitted.') + '</p>' +
      '<p class="score-big"><span>' + total.toFixed(1) + '</span><small> / 15</small></p>' +
      '<p>That is <strong>' + scaled.toFixed(1) + ' of 11 marks</strong> in the theory section. ' + (total >= 13 ? 'Strong. Do it again tomorrow to make sure.' : 'Read the explanations below, then try another mock.') + '</p>' +
      '<button class="btn btn-ink" type="button" data-act="mock-done">Back to practice</button></div>';
    res.hidden = false;
    $$('[data-act="mock-submit"]', v).forEach(function (b) { b.disabled = true; });
    $('#mock-time span', v).textContent = 'Done';
    mock.active = false;
    res.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    refreshSidebar();
  }

  /* ---------- Papers ---------- */
  var paperTab = 1;
  function viewPapers() {
    document.title = 'Past papers · MTRN2500 Final';
    var v = setView(
      '<header class="page-head"><h1>Past papers: the two coding samples</h1>' +
        '<p class="lede">Both official sample papers, question by question. Sit each one with the timer first, then open the plan, the traps and the tested solution.</p></header>' +
      '<section class="card where"><h2>Where the starter files are</h2>' +
        '<ul class="where-list">' +
          '<li>' + ICON.folder + '<span>On your laptop: <code>~/Desktop/UNSW-T3-2026/MTRN2500/final-samples/sample-1</code> and <code>sample-2</code>, one folder per question.</span></li>' +
          '<li>' + ICON.papers + '<span>On Ed: <strong>[PRACTICE] Final Exam - Coding: Sample 1</strong> and <strong>Sample 2</strong>. Use Ed for the real Test button and its hidden tests.</span></li>' +
        '</ul></section>' +
      '<div class="tabs" role="tablist" aria-label="Paper">' +
        [1, 2].map(function (p) {
          return '<button class="tab" role="tab" type="button" id="tab-p' + p + '" aria-controls="panel-p' + p + '" aria-selected="' + (paperTab === p) + '"' + (paperTab === p ? '' : ' tabindex="-1"') + ' data-paper="' + p + '">' +
            'Paper ' + p + '<span class="tab-count" data-pcount="' + p + '"></span></button>';
        }).join('') + '</div>' +
      [1, 2].map(function (p) {
        return '<div class="tab-panel" role="tabpanel" id="panel-p' + p + '" aria-labelledby="tab-p' + p + '"' + (paperTab === p ? '' : ' hidden') + '>' +
          WALK.filter(function (w) { return w.paper === p; }).sort(function (a, b) { return a.q - b.q; }).map(paperCard).join('') + '</div>';
      }).join(''), 'view-mid');

    function counts() {
      [1, 2].forEach(function (p) {
        var qs = WALK.filter(function (w) { return w.paper === p; });
        var s = qs.filter(function (w) { var x = state.papers[p + '-' + w.q]; return x && x.solved; }).length;
        $('[data-pcount="' + p + '"]', v).textContent = s + ' of ' + qs.length + ' solved';
      });
    }
    counts();

    var tabs = $$('.tab', v);
    function select(p, focus) {
      paperTab = p;
      tabs.forEach(function (t) {
        var on = +t.dataset.paper === p;
        t.setAttribute('aria-selected', String(on));
        if (on) t.removeAttribute('tabindex'); else t.setAttribute('tabindex', '-1');
        if (on && focus) t.focus();
      });
      [1, 2].forEach(function (k) { $('#panel-p' + k, v).hidden = k !== p; });
    }
    $('.tabs', v).addEventListener('click', function (e) { var t = e.target.closest('.tab'); if (t) select(+t.dataset.paper); });
    $('.tabs', v).addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select(paperTab === 1 ? 2 : 1, true); }
    });

    var timers = {};
    cleanup.push(function () { Object.keys(timers).forEach(function (k) { clearInterval(timers[k].iv); }); });
    v.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pact]');
      if (!b) return;
      var card = b.closest('.paper-card');
      var key = card.dataset.key;
      var w = WALK.find(function (x) { return x.paper + '-' + x.q === key; });
      var act = b.dataset.pact;
      if (act === 'timer') {
        var t = timers[key] || (timers[key] = { left: w.minutes * 60, iv: null });
        var disp = $('.timer-display', card);
        if (t.iv) {
          clearInterval(t.iv); t.iv = null;
          b.querySelector('span').textContent = 'Resume timer';
        } else {
          var last = Date.now();
          t.iv = setInterval(function () {
            var now = Date.now(); t.left -= (now - last) / 1000; last = now;
            paintTimer(disp, t.left);
          }, 250);
          b.querySelector('span').textContent = 'Pause timer';
          var st = state.papers[key] || (state.papers[key] = {});
          if (!st.attempted) { st.attempted = 1; save(); syncPaperChecks(card, st); }
        }
        $('[data-pact="timer-reset"]', card).hidden = false;
        paintTimer(disp, t.left);
      } else if (act === 'timer-reset') {
        var tt = timers[key];
        if (tt) { clearInterval(tt.iv); tt.iv = null; tt.left = w.minutes * 60; }
        paintTimer($('.timer-display', card), w.minutes * 60);
        $('[data-pact="timer"] span', card).textContent = 'Start timer';
        b.hidden = true;
      } else if (act === 'file') {
        $$('[data-pact="file"]', card).forEach(function (f) { f.setAttribute('aria-pressed', String(f === b)); });
        $$('.file-panel', card).forEach(function (p) { p.hidden = p.dataset.file !== b.dataset.file; });
      } else if (act === 'copy') {
        var vis = $$('.file-panel', card).find(function (p) { return !p.hidden; });
        if (vis) copyText($('pre', vis).textContent);
      }
    });
    v.addEventListener('change', function (e) {
      var k = e.target.dataset.pstate;
      if (!k) return;
      var card = e.target.closest('.paper-card');
      var st = state.papers[card.dataset.key] || (state.papers[card.dataset.key] = {});
      st[k] = e.target.checked ? 1 : 0;
      if (k === 'solved' && e.target.checked) st.attempted = 1;
      save(); syncPaperChecks(card, st); counts(); refreshSidebar();
    });
  }
  function paintTimer(el, left) {
    el.textContent = (left < 0 ? '+' : '') + fmtClock(left) + (left < 0 ? ' over' : '');
    el.classList.toggle('over', left < 0);
  }
  function syncPaperChecks(card, st) {
    $('[data-pstate="attempted"]', card).checked = !!st.attempted;
    $('[data-pstate="solved"]', card).checked = !!st.solved;
    card.classList.toggle('is-solved', !!st.solved);
  }
  function paperCard(w) {
    var key = w.paper + '-' + w.q;
    var st = state.papers[key] || {};
    var files = Object.keys(w.files || {});
    var id = 'pc-' + key;
    return '<article class="paper-card card' + (st.solved ? ' is-solved' : '') + '" data-key="' + key + '" aria-labelledby="' + id + '">' +
      '<header class="pc-head"><span class="pc-q">Q' + w.q + '</span><div class="pc-title"><h2 id="' + id + '">' + esc(w.title) + '</h2>' +
        '<p class="pc-meta"><span>' + w.marks + ' marks</span><span>' + w.minutes + ' min target</span></p></div></header>' +
      '<p class="pc-topics">' + (w.topics || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</p>' +
      '<div class="pc-spec prose"><p>' + mdInline(w.spec) + '</p></div>' +
      '<div class="pc-controls">' +
        '<div class="timer"><span class="timer-display" aria-live="off">' + fmtClock(w.minutes * 60) + '</span>' +
          '<button class="btn btn-ink" type="button" data-pact="timer">' + ICON.timer + '<span>Start timer</span></button>' +
          '<button class="mini-btn" type="button" data-pact="timer-reset" hidden>' + ICON.reset + '<span>Reset</span></button></div>' +
        '<div class="pc-state">' +
          '<label class="toggle"><input type="checkbox" data-pstate="attempted"' + (st.attempted ? ' checked' : '') + '><span>Attempted</span></label>' +
          '<label class="toggle"><input type="checkbox" data-pstate="solved"' + (st.solved ? ' checked' : '') + '><span>Solved</span></label>' +
        '</div></div>' +
      '<details class="reveal"><summary>Plan</summary><ol class="reveal-body">' + (w.plan || []).map(function (s) { return '<li>' + mdInline(s) + '</li>'; }).join('') + '</ol></details>' +
      '<details class="reveal reveal-trap"><summary>Where marks are lost</summary><ul class="reveal-body">' + (w.traps || []).map(function (s) { return '<li>' + mdInline(s) + '</li>'; }).join('') + '</ul></details>' +
      '<details class="reveal"><summary>Tested solution</summary><div class="reveal-body">' +
        '<div class="file-tabs" role="group" aria-label="Files">' + files.map(function (f, i) {
          return '<button type="button" class="file-tab" data-pact="file" data-file="' + esc(f) + '" aria-pressed="' + (i === 0) + '">' + esc(f) + '</button>';
        }).join('') + '<button class="mini-btn" type="button" data-pact="copy">' + ICON.copy + '<span>Copy</span></button></div>' +
        files.map(function (f, i) {
          return '<div class="file-panel code-ro" data-file="' + esc(f) + '"' + (i ? ' hidden' : '') + '><pre class="cm-s-nb"><code>' + highlight(w.files[f]) + '</code></pre></div>';
        }).join('') +
      '</div></details>' +
      '</article>';
  }

  /* ---------- Plan ---------- */
  function viewPlan() {
    document.title = '4-day plan · MTRN2500 Final';
    var ti = todayIndex();
    var v = setView(
      '<header class="page-head"><h1>Your 4-day plan</h1>' +
        '<p class="lede">Every lesson, drill, lab redo, past-paper question and quiz is scheduled once. Each day: learn the topic, drill it, then sit the past-paper questions on it with a timer. Tuesday is a full rehearsal. Ticks are saved in this browser.</p></header>' +
      '<section class="card plan-total" aria-live="polite" id="plan-total"></section>' +
      '<div class="plan-days">' + PLAN.map(function (day, i) {
        var mins = day.items.reduce(function (a, it) { return a + it[2]; }, 0);
        return '<section class="card plan-day' + (i === ti ? ' is-today' : '') + (day.exam ? ' is-exam' : '') + '" data-day="' + i + '" aria-labelledby="pd-' + i + '">' +
          '<header class="plan-day-head"><div><h2 id="pd-' + i + '">' + esc(day.d) + (i === ti ? ' <span class="pill pill-today">Today</span>' : '') + '</h2>' +
          '<p class="muted">' + esc(day.t) + (mins ? ' · about ' + fmtMinutes(mins) : '') + '</p></div><span class="day-count" data-daycount="' + i + '"></span></header>' +
          '<ul class="checklist">' + day.items.map(planItemHtml).join('') + '</ul></section>';
      }).join('') + '</div>', 'view-mid');
    function paint() {
      var t = planTotals();
      var pct = t.n ? Math.round(t.done / t.n * 100) : 0;
      $('#plan-total', v).innerHTML = '<div class="plan-total-row"><p><strong>' + t.done + ' of ' + t.n + '</strong> items done · ' + fmtMinutes(t.minsDone) + ' of ' + fmtMinutes(t.mins) + '</p><span class="pct">' + pct + '%</span></div>' +
        '<span class="bar bar-lg"><span style="width:' + pct + '%"></span></span>';
      PLAN.forEach(function (day, i) {
        var d = day.items.filter(function (it) { return state.plan[it[0]]; }).length;
        $('[data-daycount="' + i + '"]', v).textContent = d + '/' + day.items.length;
      });
      refreshSidebar();
    }
    paint();
    wirePlanChecks(v, paint);
  }

  /* ---------- Drills ---------- */
  function viewDrills() {
    document.title = 'Laptop drills · MTRN2500 Final';
    var base = '~/Desktop/UNSW-T3-2026/MTRN2500/final';
    function cmd(text) {
      return '<span class="cmd"><code>' + esc(text) + '</code><button class="mini-btn icon-only" type="button" data-copy="' + esc(text) + '" aria-label="Copy command: ' + esc(text) + '">' + ICON.copy + '</button></span>';
    }
    function doneBox(key, label) {
      return '<label class="toggle"><input type="checkbox" data-drill="' + key + '"' + (state.drills[key] ? ' checked' : '') + '><span>Done<span class="sr-only">: ' + esc(label) + '</span></span></label>';
    }
    var v = setView(
      '<header class="page-head"><h1>Laptop drills and the mock final</h1>' +
        '<p class="lede">20 short drills, one skill each, and a 7-question mock paper in the shape of the real one. Each folder has a README (the spec), starter files with TODOs, a main.cpp you can change and hidden-style tests.</p></header>' +
      '<section class="card where"><h2>Before you start</h2>' +
        '<p>Open a terminal in the practice folder. Every command below runs from there.</p>' + cmd('cd ' + base) +
        '<p class="muted small">Run compiles every .cpp in the folder with main.cpp. Test ignores main.cpp, like Ed, and prints PASS or FAIL per test with a score. Add <code>SANITIZE=1</code> in front of a test command to also check memory.</p></section>' +
      '<h2 class="section-title">The 20 drills</h2>' +
      '<div class="table-wrap" tabindex="0" role="region" aria-label="Drills"><table class="drill-table"><thead><tr><th scope="col">#</th><th scope="col">Drill</th><th scope="col">Plan day</th><th scope="col">Run and test</th><th scope="col">Status</th></tr></thead><tbody>' +
        DRILLS.map(function (d) {
          var path = 'drills/' + d[1];
          return '<tr class="' + (state.drills['d' + d[0]] ? 'is-done' : '') + '"><td class="num" data-l="#">' + d[0] + '</td>' +
            '<td data-l="Drill"><strong>' + esc(d[2]) + '</strong><span class="sub">' + esc(d[3]) + '</span></td>' +
            '<td data-l="Day">' + d[4] + '</td>' +
            '<td data-l="Commands" class="cmds">' + cmd('./run.sh ' + path) + cmd('./test.sh ' + path) + '</td>' +
            '<td data-l="Status">' + doneBox('d' + d[0], 'drill ' + d[0]) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
      '<h2 class="section-title">Mock final: 7 questions, 19 marks, 2 hours</h2>' +
      '<p class="muted">Sit it on Tuesday with a 2 hour timer. Do not open <code>tests/</code> or <code>_solutions/</code> until the time is up. Score the whole paper at the end:</p>' + cmd('./test.sh mock-final/q*/') +
      '<div class="table-wrap" tabindex="0" role="region" aria-label="Mock final"><table class="drill-table"><thead><tr><th scope="col">Q</th><th scope="col">Question</th><th scope="col">Marks</th><th scope="col">Run and test</th><th scope="col">Status</th></tr></thead><tbody>' +
        MOCK_QS.map(function (q) {
          var path = 'mock-final/' + q[1];
          return '<tr class="' + (state.drills['m' + q[0]] ? 'is-done' : '') + '"><td class="num" data-l="Q">' + q[0] + '</td>' +
            '<td data-l="Question"><strong>' + esc(q[2]) + '</strong><span class="sub">' + esc(q[4]) + '</span></td>' +
            '<td data-l="Marks">' + q[3] + '</td>' +
            '<td data-l="Commands" class="cmds">' + cmd('./run.sh ' + path) + cmd('./test.sh ' + path) + '</td>' +
            '<td data-l="Status">' + doneBox('m' + q[0], 'mock ' + q[0]) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
      '<p class="muted small">Reference answers live in <code>final/_solutions/</code>. Check one against its tests with <code>./test.sh --solutions drills/06-operators-vec2</code>.</p>', 'view-mid');
    v.addEventListener('click', function (e) { var b = e.target.closest('[data-copy]'); if (b) copyText(b.dataset.copy); });
    v.addEventListener('change', function (e) {
      var k = e.target.dataset.drill;
      if (!k) return;
      if (e.target.checked) state.drills[k] = 1; else delete state.drills[k];
      e.target.closest('tr').classList.toggle('is-done', e.target.checked);
      save(); refreshSidebar();
    });
  }

  function viewNotFound() {
    document.title = 'Not found · MTRN2500 Final';
    setView('<header class="page-head"><h1>That page does not exist</h1><p class="lede">The link may be out of date. <a href="#/">Go to the home page</a>.</p></header>', 'view-mid');
  }

  /* =====================================================================
     Router
     ===================================================================== */
  var routeToken = 0;
  function route() {
    routeToken++;
    cleanup.forEach(function (f) { try { f(); } catch (e) {} });
    cleanup = [];
    editors = [];
    if (mock && !mock.active) mock = null;
    setMenu(false);
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    var parts = h.split('/');
    var page = parts[0] || 'home';
    var keep = resumeScroll;
    if (!keep) window.scrollTo(0, 0);
    if (page === 'lesson' && parts[1]) { setActiveNav('lesson/' + parts[1]); viewLesson(parts[1]); }
    else if (page === 'home') { setActiveNav('home'); viewHome(); }
    else if (page === 'practice') { setActiveNav('practice'); viewPractice(); }
    else if (page === 'papers') { setActiveNav('papers'); viewPapers(); }
    else if (page === 'plan') { setActiveNav('plan'); viewPlan(); }
    else if (page === 'drills') { setActiveNav('drills'); viewDrills(); }
    else { setActiveNav(''); viewNotFound(); }
    updateReadbar();
    if (route.started) focusHeading();
    route.started = true;
  }

  function updateReadbar() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    $('#readbar').style.transform = 'scaleX(' + f + ')';
  }

  /* =====================================================================
     Boot
     ===================================================================== */
  function getJSON(url, fallback) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).catch(function () { return fallback; });
  }

  function boot() {
    paintThemeButtons();
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onMq = function () { paintThemeButtons(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="theme"]')) toggleTheme();
    });
    $('#menu-btn').addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $('#scrim').addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); $('#menu-btn').focus(); }
    });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; updateReadbar(); });
    }, { passive: true });
    window.addEventListener('resize', updateReadbar);
    setInterval(function () { var sc = $('#side-count'); if (sc) sc.textContent = countdownShort(); }, 60000);

    Promise.all([
      getJSON('lessons/index.json', []),
      getJSON('data/mcq_bank.json', []),
      getJSON('data/walkthroughs.json', [])
    ]).then(function (res) {
      LESSONS = res[0]; BANK = res[1]; WALK = res[2];
      buildSidebar();
      window.addEventListener('hashchange', route);
      route();
    });
  }

  if (!window.CodeMirror || !window.marked) {
    document.addEventListener('DOMContentLoaded', function () {
      $('#view').innerHTML = '<div class="page-head"><h1>Could not load the page tools</h1><p class="lede">The code editor and Markdown libraries come from cdnjs. Check your connection and reload.</p></div>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // Exposed for tests in the console.
  window.__mtrn = { parseBlocks: parseBlocks, gradeMcq: gradeMcq, renderMarkdown: renderMarkdown };
})();
