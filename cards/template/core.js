/* Random-exercise renderer (shared by every deck). Inlined by cardtype.py into front.html and back.html
   at the CORE marker comment (Anki has no module loading). ES5 only (AnkiDroid webviews).
   Expects a free variable MCAT_MODE = "front" | "back". item.figure / item.answer_figure are full Anki media file names,
   used verbatim (each deck's build writes it into the Items JSON). */
(function (MODE) {
  var root = document.getElementById('mcat-root');
  var itemsEl = document.getElementById('mcat-items');
  if (!root || !itemsEl) { return; }
  var concept = root.getAttribute('data-concept') || '';
  var items;
  try { items = JSON.parse(itemsEl.textContent); } catch (e) {
    root.textContent = 'Card error: could not read the exercises.'; return;
  }
  if (!items || !items.length) { root.textContent = 'Card error: no exercises.'; return; }

  var K_STATE = 'mcat:state:' + concept;
  var K_BAG = 'mcat:bag:' + concept;
  var K_INTRO = 'mcat:intro:' + concept;
  var K_PEND = 'mcat:lesson-pending:' + concept;   /* the first-time lesson is on screen and its exercise has not been picked */
  var LETTERS = 'ABCDEFGHIJKL';
  var KINDS = { qa: 'Question', cloze: 'Fill in the blank', mcq: 'Multiple choice',
    categorize: 'Categorize', match: 'Match', find_error: 'Find the error', multi_select: 'Select all',
    sequence: 'Put in order', best_worst: 'Best and worst', calculation: 'Calculate', odd_one_out: 'Odd one out', passage: 'Passage', missing_step: 'Missing step', name_note: 'Name the note' };
  var HINTS = { mcq: 'Pick one.', find_error: 'Tap the step that is wrong.', multi_select: 'Pick all that apply.',
    odd_one_out: 'Pick the one that does not fit.', passage: 'Pick one.', missing_step: 'Pick the line that fits the gap.', name_note: 'Pick one.' };

  /* ---------- icons: Lucide (https://lucide.dev), lucide-static v1.67.0, ISC license: "Copyright (c) 2026 Lucide Icons and
     Contributors. Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
     granted, provided that the above copyright notice and this permission notice appear in all copies." (THE SOFTWARE IS PROVIDED
     "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES.) check, x, minus, plus, arrow-*, square, headphones and music derive from
     Feather (MIT, Copyright (c) 2013-present Cole Bemis). Inner SVG source copied unchanged from the package; svg() adds the
     Lucide default wrapper (24px viewBox, fill none, stroke currentColor, stroke-width 2, round caps and joins). ---------- */
  var ICONS = {
    qa: '<circle cx="12" cy="12" r="10"/> <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/> <path d="M12 17h.01"/>',
    cloze: '<path d="M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6"/> <path d="M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7"/> <path d="M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1"/> <path d="M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1"/> <path d="M9 6v12"/>',
    mcq: '<circle cx="12" cy="12" r="1"/> <circle cx="12" cy="12" r="10"/>',
    categorize: '<rect width="18" height="18" x="3" y="3" rx="2"/> <path d="M12 3v18"/>',
    match: '<path d="M8 3 4 7l4 4"/> <path d="M4 7h16"/> <path d="m16 21 4-4-4-4"/> <path d="M20 17H4"/>',
    find_error: '<path d="m13.5 8.5-5 5"/> <path d="m8.5 8.5 5 5"/> <circle cx="11" cy="11" r="8"/> <path d="m21 21-4.3-4.3"/>',
    multi_select: '<path d="M13 5h8"/> <path d="M13 12h8"/> <path d="M13 19h8"/> <path d="m3 17 2 2 4-4"/> <path d="m3 7 2 2 4-4"/>',
    sequence: '<path d="M11 5h10"/> <path d="M11 12h10"/> <path d="M11 19h10"/> <path d="M4 4h1v5"/> <path d="M4 9h2"/> <path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"/>',
    best_worst: '<path d="m21 16-4 4-4-4"/> <path d="M17 20V4"/> <path d="m3 8 4-4 4 4"/> <path d="M7 4v16"/>',
    calculation: '<rect width="16" height="20" x="4" y="2" rx="2"/> <line x1="8" x2="16" y1="6" y2="6"/> <line x1="16" x2="16" y1="14" y2="18"/> <path d="M16 10h.01"/> <path d="M12 10h.01"/> <path d="M8 10h.01"/> <path d="M12 14h.01"/> <path d="M8 14h.01"/> <path d="M12 18h.01"/> <path d="M8 18h.01"/>',
    odd_one_out: '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/> <rect x="3" y="14" width="7" height="7" rx="1"/> <circle cx="17.5" cy="17.5" r="3.5"/>',
    missing_step: '<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>',
    passage: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/> <path d="M14 2v5a1 1 0 0 0 1 1h5"/> <path d="M10 9H8"/> <path d="M16 13H8"/> <path d="M16 17H8"/>',
    name_note: '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/> <circle cx="18" cy="16" r="3"/> <circle cx="6" cy="19" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
    dash: '<path d="M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14"/> <path d="M12 5v14"/>',
    'arrow-up': '<path d="m5 12 7-7 7 7"/> <path d="M12 19V5"/>',
    'arrow-down': '<path d="M12 5v14"/> <path d="m19 12-7 7-7-7"/>',
    'arrow-right': '<path d="M5 12h14"/> <path d="m12 5 7 7-7 7"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    stop: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
    slow: '<path d="m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z"/> <path d="M4.82 7.9 8 10"/> <path d="M15.18 7.9 12 10"/> <path d="M16.93 10H20a2 2 0 0 1 0 4H2"/>',
    listen: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/> <path d="M12 9v4"/> <path d="M12 17h.01"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
  };
  function svg(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor"' +
      ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || '') + '</svg>';
  }
  /* a key badge: text, or a Lucide icon when k is '@name' (plus optional text after it) */
  function keyEl(k, text) {
    var b = document.createElement('span');
    b.className = 'key';
    if (k.charAt(0) === '@') { b.innerHTML = svg(k.slice(1), 14); if (text) { b.appendChild(document.createTextNode(text)); } } else { b.textContent = k; }
    return b;
  }
  function cbox(on) {
    var b = document.createElement('span');
    b.className = 'cbox' + (on ? ' on' : '');
    if (on) { b.innerHTML = svg('check', 16); }
    return b;
  }
  function icon(name, label, cls, size) {
    var s = document.createElement('span');
    s.className = cls || 'ico';
    s.innerHTML = svg(name, size || 18);
    if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); s.setAttribute('title', label); }
    return s;
  }

  /* ---------- storage (always guarded) ---------- */
  function sget(store, key) {
    try { var v = window[store].getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function sset(store, key, val) {
    try { window[store].setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function sdel(store, key) {
    try { window[store].removeItem(key); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  /* rand is Math.random, or a seeded generator while newState() builds a review from the card's id + reps */
  var rand = Math.random;
  function seeded(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 16777619); }
    return function () {   /* mulberry32 */
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function range(n) { var r = [], i; for (i = 0; i < n; i++) { r.push(i); } return r; }
  function shuffleNotIdentity(n) {
    var o = shuffle(range(n)), tries = 0, same = function () {
      for (var i = 0; i < n; i++) { if (o[i] !== i) { return false; } } return true; };
    while (n > 1 && same() && tries++ < 8) { o = shuffle(range(n)); }
    return o;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined && text !== null) { e.textContent = text; }
    return e;
  }

  /* ---------- rich text: {A|blue} figure-label chips; \(..\) and \[..\] math stays as text for typeset() ---------- */
  var MATH_RE = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;
  var CHIP_RE = /\{([^{}|]{1,14})(?:\|(blue|verm|green|orange|sky|purple|ink))?\}/g;
  var FR_RE = /\[fr: ([^\]\n]+)\]/g;
  function rich(parent, text) {
    text = String(text === undefined || text === null ? '' : text);
    var lastM = 0, m;
    function plain(seg) {
      var last = 0, c;
      CHIP_RE.lastIndex = 0;
      while ((c = CHIP_RE.exec(seg)) !== null) {
        if (c.index > last) { frText(seg.slice(last, c.index)); }
        parent.appendChild(el('span', 'flabel fl-' + (c[2] || 'ink'), c[1]));
        last = c.index + c[0].length;
      }
      if (last < seg.length) { frText(seg.slice(last)); }
    }
    /* [fr: texte] -> a French gloss (music decks, see music/README.md): a span.fr-gloss with lang="fr" */
    function frText(t) {
      var f = 0, k;
      FR_RE.lastIndex = 0;
      while ((k = FR_RE.exec(t)) !== null) {
        if (k.index > f) { parent.appendChild(document.createTextNode(t.slice(f, k.index))); }
        var g = el('span', 'fr-gloss', k[1]);
        g.setAttribute('lang', 'fr');
        parent.appendChild(g);
        f = k.index + k[0].length;
      }
      if (f < t.length) { parent.appendChild(document.createTextNode(t.slice(f))); }
    }
    MATH_RE.lastIndex = 0;
    while ((m = MATH_RE.exec(text)) !== null) {
      if (m.index > lastM) { plain(text.slice(lastM, m.index)); }
      parent.appendChild(document.createTextNode(m[0]));
      lastM = m.index + m[0].length;
    }
    if (lastM < text.length) { plain(text.slice(lastM)); }
    return parent;
  }
  function rel(tag, cls, text) { return rich(el(tag, cls), text); }
  /* labels of the chips in a list of strings (math skipped) */
  function chipLabels(strs) {
    var out = [];
    strs.forEach(function (s) {
      var t = String(s || '').replace(MATH_RE, ''), c;
      CHIP_RE.lastIndex = 0;
      while ((c = CHIP_RE.exec(t)) !== null) { out.push(c[1]); }
    });
    return out;
  }
  function hasChip(strs, re) {
    return chipLabels(strs).some(function (l) { return re.test(l); });
  }
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  function letterKey(i) { return LETTERS.charAt(i); }
  function digitKey(i) { return String(i + 1); }
  function romanKey(i) { return ROMAN[i] || String(i + 1); }

  /* ---------- math typesetting: MathJax when present, small ES5 fallback otherwise ---------- */
  var GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
    kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ',
    chi: 'χ', psi: 'ψ', omega: 'ω' };
  var GREEK_UP = { Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
  var SYM = { cdot: '·', times: '×', to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', rightleftharpoons: '⇌',
    approx: '≈', le: '≤', leq: '≤', ge: '≥', geq: '≥', pm: '±', infty: '∞', propto: '∝', ne: '≠', neq: '≠', ll: '≪', gg: '≫',
    ddagger: '‡', dagger: '†', prime: '′', ldots: '…', dots: '…', cdots: '⋯', circ: '°', degree: '°', partial: '∂',
    sim: '∼', equiv: '≡', mp: '∓', div: '÷', cdotp: '·' };
  var REL = { '=': 1, '<': 1, '>': 1, '≈': 1, '≤': 1, '≥': 1, '≠': 1, '∝': 1, '→': 1, '←': 1, '↔': 1, '⇌': 1, '≪': 1, '≫': 1, '∼': 1, '≡': 1 };
  var BIN = { '+': 1, '−': 1, '±': 1, '∓': 1, '×': 1, '·': 1, '÷': 1 };
  var FUNCS = { ln: 1, log: 1, exp: 1, sin: 1, cos: 1, max: 1, min: 1 };

  function texToNodes(src, display) {
    var pos = 0, n = src.length;
    if (src.indexOf('\\displaystyle') === 0) { display = true; }
    function mk(tag, cls, txt) { return el(tag, cls, txt); }
    function skipWs() { while (pos < n && /\s/.test(src.charAt(pos))) { pos++; } }
    /* one argument: {group} or a single token */
    function argNodes(textMode) {
      skipWs();
      if (pos >= n) { return []; }
      if (src.charAt(pos) === '{') { pos++; var r = seq(textMode, '}'); if (src.charAt(pos) === '}') { pos++; } return r; }
      var save = []; one(save, textMode); return save;
    }
    function wrapNodes(tag, cls, nodes) {
      var w = mk(tag, cls); nodes.forEach(function (x) { w.appendChild(x); }); return w;
    }
    function isOpNode(nd) { return nd && nd.nodeType === 1 && (nd.className === 'tx-rel' || nd.className === 'tx-bin'); }
    function one(out, textMode) {
      var c = src.charAt(pos), prev = out.length ? out[out.length - 1] : null, name, t, a, b, w;
      if (c === '{') { pos++; var inner = seq(textMode, '}'); if (src.charAt(pos) === '}') { pos++; }
        inner.forEach(function (x) { out.push(x); }); return; }
      if (c === '_' || c === '^') {
        pos++; var arg = argNodes(false), sc = wrapNodes(c === '_' ? 'sub' : 'sup', 'tx-s', arg);
        out.push(sc); return;
      }
      if (c === '\\') {
        pos++;
        if (pos >= n) { return; }
        name = src.charAt(pos);
        if (/[A-Za-z]/.test(name)) {
          var j = pos; while (j < n && /[A-Za-z]/.test(src.charAt(j))) { j++; }
          name = src.slice(pos, j); pos = j;
        } else { pos++; }
        if (name === ',' || name === ':' || name === ';' || name === 'thinspace') { out.push(document.createTextNode(' ')); return; }
        if (name === '!') { return; }
        if (name === ' ' || name === 'nobreakspace') { out.push(document.createTextNode(' ')); return; }
        if (name === 'quad') { out.push(document.createTextNode(' ')); return; }
        if (name === 'qquad') { out.push(document.createTextNode('  ')); return; }
        if (name === 'displaystyle' || name === 'textstyle' || name === 'limits' || name === 'nolimits') { return; }
        if (name === 'left' || name === 'right') { if (src.charAt(pos) === '.') { pos++; } return; }
        if (name === 'mathrm' || name === 'text' || name === 'textrm' || name === 'operatorname' || name === 'mathit' || name === 'textit' || name === 'mathbf' || name === 'textbf' || name === 'mathsf') {
          var inn = argNodes(true), cls = 'tx-rm';
          if (name === 'mathbf' || name === 'textbf') { cls = 'tx-bf'; }
          if (name === 'mathit' || name === 'textit') { cls = 'tx-it'; }
          out.push(wrapNodes('span', cls, inn)); return;
        }
        if (name === 'frac' || name === 'dfrac' || name === 'tfrac') {
          a = argNodes(false); b = argNodes(false);
          if (display) {
            w = mk('span', 'tx-frac');
            w.appendChild(wrapNodes('span', 'tx-num', a)); w.appendChild(wrapNodes('span', 'tx-den', b));
            out.push(w);
          } else {
            var paren = function (nodes) { var needs = nodes.length > 1; return needs ? [document.createTextNode('(')].concat(nodes, [document.createTextNode(')')]) : nodes; };
            w = mk('span', 'tx-fi');
            paren(a).forEach(function (x) { w.appendChild(x); });
            w.appendChild(document.createTextNode('/'));
            paren(b).forEach(function (x) { w.appendChild(x); });
            out.push(w);
          }
          return;
        }
        if (name === 'sqrt') { a = argNodes(false); out.push(document.createTextNode('√')); out.push(document.createTextNode('(')); a.forEach(function (x) { out.push(x); }); out.push(document.createTextNode(')')); return; }
        if (name === 'overline' || name === 'bar') { out.push(wrapNodes('span', 'tx-over', argNodes(false))); return; }
        if (name === '%' || name === '_' || name === '{' || name === '}' || name === '&' || name === '#' || name === '$') { out.push(document.createTextNode(name)); return; }
        if (GREEK[name]) { out.push(mk('i', null, GREEK[name])); return; }
        if (GREEK_UP[name]) { out.push(document.createTextNode(GREEK_UP[name])); return; }
        if (FUNCS[name]) { out.push(mk('span', 'tx-rm', name)); return; }
        if (SYM.hasOwnProperty(name)) {
          t = SYM[name];
          if (REL[t]) { out.push(mk('span', 'tx-rel', t)); }
          else if (BIN[t]) { out.push(mk('span', isOpNode(prev) || !prev ? 'tx-un' : 'tx-bin', t)); }
          else { out.push(document.createTextNode(t)); }
          return;
        }
        out.push(document.createTextNode(name));   /* unknown command: show its name, never throw */
        return;
      }
      pos++;
      if (c === '~') { out.push(document.createTextNode(' ')); return; }
      if (/\s/.test(c)) { if (textMode) { out.push(document.createTextNode(' ')); } return; }
      if (c === '=' || c === '<' || c === '>') { out.push(mk('span', 'tx-rel', c)); return; }
      if (c === '+' || c === '-') {
        t = c === '-' ? '−' : '+';
        out.push(mk('span', (!prev || isOpNode(prev) || (prev.nodeType === 3 && /[(\[,]$/.test(prev.nodeValue))) ? 'tx-un' : 'tx-bin', t)); return;
      }
      if (c === "'") { out.push(document.createTextNode('′')); return; }
      if (/[A-Za-z]/.test(c) && !textMode) { out.push(mk('i', null, c)); return; }
      out.push(document.createTextNode(c));
    }
    function seq(textMode, stop) {
      var out = [];
      while (pos < n && src.charAt(pos) !== stop) { one(out, textMode); }
      return out;
    }
    return seq(false, null);
  }
  function texToSpan(src, display) {
    var box;
    try {
      box = el(display ? 'div' : 'span', display ? 'tex tex-block' : 'tex');
      texToNodes(src, display).forEach(function (x) { box.appendChild(x); });
    } catch (e) {
      box = el(display ? 'div' : 'span', 'tex', src.replace(/\\/g, ''));
    }
    return box;
  }
  function fallbackTypeset(node) {
    var walker = [], stack = [node], cur, i;
    while (stack.length) {
      cur = stack.pop();
      if (cur.nodeType === 3) { walker.push(cur); continue; }
      if (cur.nodeType !== 1) { continue; }
      var tn = cur.tagName.toLowerCase();
      if (tn === 'script' || tn === 'style' || tn === 'textarea' || (cur.className && String(cur.className).indexOf('tex') === 0)) { continue; }
      for (i = cur.childNodes.length - 1; i >= 0; i--) { stack.push(cur.childNodes[i]); }
    }
    walker.forEach(function (tnode) {
      var txt = tnode.nodeValue;
      if (txt.indexOf('\\(') < 0 && txt.indexOf('\\[') < 0) { return; }
      var re = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g, last = 0, m, frag = document.createDocumentFragment();
      while ((m = re.exec(txt)) !== null) {
        if (m.index > last) { frag.appendChild(document.createTextNode(txt.slice(last, m.index))); }
        frag.appendChild(m[1] !== undefined ? texToSpan(m[1], false) : texToSpan(m[2], true));
        last = m.index + m[0].length;
      }
      if (last < txt.length) { frag.appendChild(document.createTextNode(txt.slice(last))); }
      tnode.parentNode.replaceChild(frag, tnode);
    });
  }
  /* Pre-rendered math: the build turns every \( \) / \[ \] into MathML (mathml.py). Exercise text is placed as text,
     so "<math ...>...</math>" arrives as text here: turn it into elements. Returns true if TeX is left over. */
  var MML_RE = /<math[\s>][\s\S]*?<\/math>/g;
  function mathml(node) {
    var texts = [], stack = [node], cur, i, tn, left = false;
    while (stack.length) {
      cur = stack.pop();
      if (cur.nodeType === 3) {
        if (cur.nodeValue.indexOf('<math') >= 0) { texts.push(cur); }
        if (cur.nodeValue.indexOf('\\(') >= 0 || cur.nodeValue.indexOf('\\[') >= 0) { left = true; }
        continue;
      }
      if (cur.nodeType !== 1) { continue; }
      tn = cur.tagName.toLowerCase();
      if (tn === 'script' || tn === 'style' || tn === 'textarea' || tn === 'math') { continue; }
      for (i = cur.childNodes.length - 1; i >= 0; i--) { stack.push(cur.childNodes[i]); }
    }
    texts.forEach(function (tnode) {
      var txt = tnode.nodeValue, last = 0, m, frag = document.createDocumentFragment(), box;
      MML_RE.lastIndex = 0;
      while ((m = MML_RE.exec(txt)) !== null) {
        if (m.index > last) { frag.appendChild(document.createTextNode(txt.slice(last, m.index))); }
        box = document.createElement('span');
        box.className = /display="block"/.test(m[0]) ? 'mml mml-block' : 'mml';
        box.innerHTML = m[0];
        frag.appendChild(box);
        last = m.index + m[0].length;
      }
      if (last < txt.length) { frag.appendChild(document.createTextNode(txt.slice(last))); }
      tnode.parentNode.replaceChild(frag, tnode);
    });
    return left;
  }
  /* pre-rendered inline math: full-size fractions, and a formula wider than its line scrolls inside its own row
     (inline MathML never wraps, so the end of a long equality would be cut off) */
  function fitMath(node) {
    var ms = node.querySelectorAll('.mml:not(.mml-block) math'), i;
    for (i = 0; i < ms.length; i++) { if (ms[i].querySelector('mfrac')) { ms[i].setAttribute('displaystyle', 'true'); } }
    setTimeout(function () {
      var all = node.querySelectorAll('.mml:not(.mml-block)'), k, host, w;
      for (k = 0; k < all.length; k++) {
        if (/(^|\s)mml-wide(\s|$)/.test(all[k].className)) { continue; }
        for (host = all[k].parentNode; host && host.nodeType === 1 && !host.clientWidth; host = host.parentNode) {}
        w = all[k].getBoundingClientRect().width;
        if (host && host.clientWidth && w > host.clientWidth + 1) { all[k].className += ' mml-wide'; }
      }
    }, 0);
  }
  function typeset(node, again) {
    if (!node) { return; }
    if (!again) {
      var left = mathml(node);
      fitMath(node);
      if (!left) { return; }   /* all math pre-rendered: MathJax not needed */
    }
    var mj = window.MathJax;
    if (mj && mj.typesetPromise) {
      try {
        if (mj.typesetClear) { mj.typesetClear([node]); }
        mj.typesetPromise([node]).catch(function () {});
      } catch (e) {}
      return;
    }
    if (!again && mj && mj.startup && mj.startup.promise && mj.startup.promise.then) {
      /* MathJax is still starting: wait for it, but fall back after 1.5 s */
      var done = false;
      mj.startup.promise.then(function () { if (!done) { done = true; typeset(node, true); } }, function () {});
      setTimeout(function () { if (!done) { done = true; fallbackTypeset(node); } }, 1500);
      return;
    }
    fallbackTypeset(node);
  }

  function byId(id) {
    for (var i = 0; i < items.length; i++) { if (items[i].id === id) { return items[i]; } }
    return null;
  }

  /* ---------- picking: every exercise is seen before any repeats ---------- */
  /* With the card's id and review count (desktop add-on, AnkiDroid API) the bag is derived from them: review
     number `reps` is position reps % n of round floor(reps / n), each round a permutation seeded by card + round.
     Undo restores reps, so an undone card shows the same exercise in the same order. */
  function seededPickId(ids, info) {
    var n = ids.length, round = Math.floor(info.reps / n);
    function perm(r) {
      rand = seeded(concept + ':' + info.id + ':round:' + r);
      var p = shuffle(ids);
      if (r > 0 && n > 1) {   /* do not start a round with the exercise that ended the previous one */
        var lastPrev = perm(r - 1)[n - 1];
        if (p[0] === lastPrev) { var t = p[0]; p[0] = p[1]; p[1] = t; }
      }
      return p;
    }
    return perm(round)[info.reps % n];
  }
  /* bag state {bag, last} of a concept: localStorage, mirrored in window.__mcatBags for when storage is unavailable */
  function readBag(c) {
    window.__mcatBags = window.__mcatBags || {};
    return sget('localStorage', 'mcat:bag:' + c) || window.__mcatBags[c] || null;
  }
  function writeBag(c, v) {
    window.__mcatBags = window.__mcatBags || {};
    if (v) { window.__mcatBags[c] = v; sset('localStorage', 'mcat:bag:' + c, v); }
    else { delete window.__mcatBags[c]; sdel('localStorage', 'mcat:bag:' + c); }
  }
  function pickId(info) {
    var ids = items.map(function (x) { return x.id; });
    if (window.__mcatForce && ids.indexOf(window.__mcatForce) >= 0) { return window.__mcatForce; }
    if (info) { return seededPickId(ids, info); }
    /* no card info (AnkiMobile, previews): shuffled bag in localStorage */
    var st = readBag(concept) || {};
    var bag = (st.bag || []).filter(function (id) { return ids.indexOf(id) >= 0; });
    if (!bag.length) {
      bag = shuffle(ids);
      /* bag is popped from the end: do not start a new round with the last shown exercise */
      if (ids.length > 1 && bag[bag.length - 1] === st.last) {
        var t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t;
      }
    }
    var id = bag.pop();
    writeBag(concept, { bag: bag, last: id });
    return id;
  }

  /* length of the per-review shuffle for an item type, -1 when the type needs none */
  function orderSize(item) {
    var t = item.type;
    return t === 'name_note' ? 4
      : t === 'mcq' || t === 'passage' || t === 'missing_step' || t === 'multi_select' || t === 'best_worst' ? item.options.length
      : t === 'odd_one_out' ? item.items.length
      : t === 'categorize' ? item.entries.length
      : t === 'sequence' ? item.steps.length
      : t === 'match' ? item.pairs.length + (item.extra ? item.extra.length : 0) : -1;
  }

  /* Options with a natural order are not shuffled: numbers (with one shared unit) ascend, "Note 1, Note 2, ..." keep their
     numbers in order; "None ...", "All of ...", "Both ...", "Neither ..." always come last. Everything else is shuffled as before
     (the shuffle runs first, so the seeded stream is the same). */
  var PIN_RE = /^\s*(none|all of|both|neither)\b/i;
  function numParts(t) {   /* text with exactly one number: {prefix, value, suffix} */
    var m = /^([^\d]*?)([-\u2212]?)(\d+(?:\.\d+)?)([^\d]*)$/.exec(String(t).replace(/(\d),(?=\d{3}(?!\d))/g, '$1'));
    return m ? { p: m[1].replace(/\s+$/, ''), u: m[4].replace(/^\s+/, ''), v: (m[2] ? -1 : 1) * parseFloat(m[3]) } : null;
  }
  function natural(texts, idx) {   /* idx sorted by number when every text has the same prefix and unit, else null */
    var parts = [], i, q;
    if (idx.length < 2) { return null; }
    for (i = 0; i < idx.length; i++) {
      q = numParts(texts[idx[i]]);
      if (!q || (i && (q.p !== parts[0].p || q.u !== parts[0].u))) { return null; }
      parts.push({ i: idx[i], v: q.v, k: i, p: q.p, u: q.u });
    }
    parts.sort(function (a, b) { return a.v - b.v || a.k - b.k; });
    return parts.map(function (x) { return x.i; });
  }
  function optOrder(texts, shuf) {
    var pin = [], rest = [], i, nat, all;
    for (i = 0; i < texts.length; i++) { (PIN_RE.test(texts[i]) ? pin : rest).push(i); }
    nat = natural(texts, rest);
    if (nat) { return nat.concat(pin); }
    all = shuf();
    return all.filter(function (x) { return pin.indexOf(x) < 0; }).concat(all.filter(function (x) { return pin.indexOf(x) >= 0; }));
  }

  function newState(info) {
    var firstSeen = !info && !readBag(concept);   /* no card info: the bag does not exist until the first exercise was picked */
    var item = byId(pickId(info)), order = null;
    rand = info ? seeded(concept + ':' + info.id + ':' + info.reps + ':order') : Math.random;
    if (item.type === 'name_note') { order = shuffleNotIdentity(4); }
    else if (item.type === 'mcq' || item.type === 'passage' || item.type === 'missing_step') {
      order = optOrder(item.options, function () {
        /* Excluding the original order would always reverse a two-choice question. */
        return item.options.length === 2 ? shuffle([0, 1]) : shuffleNotIdentity(item.options.length);
      });
    }
    else if (item.type === 'odd_one_out') { order = optOrder(item.items, function () { return shuffleNotIdentity(item.items.length); }); }
    else if (item.type === 'categorize') { order = shuffle(range(item.entries.length)); }
    else if (item.type === 'match') { order = shuffleNotIdentity(orderSize(item)); }
    else if (item.type === 'multi_select' || item.type === 'best_worst') { order = optOrder(item.options, function () { return shuffle(range(item.options.length)); }); }
    else if (item.type === 'sequence') { order = shuffleNotIdentity(item.steps.length); }
    var au = audioChoice(item);   /* random root / timbre of a generated sound: same seed as the order, so front = back */
    var sf = staffChoice(item);   /* random pitches of a generated staff (and the options of name_note): same seed too */
    rand = Math.random;
    var st = mkState(item.id, order, au, sf);
    st.hide = decideHide(item, info, firstSeen);
    return st;
  }
  /* ---------- listen mode (language decks): item.listen = {lines: {text: {a, s, en}}, say, answer_say}, written by the build ----------
     On a review after the first, about half the time the target-language lines of the options are play buttons only (st.hide;
     seeded on concept + exercise + review count, so front and back agree; never on first sight, never for `"text": "always"`
     or cloze items). window.__mcatHide = true / false forces it (the preview's switch). */
  function listenOf(item) { return item && item.listen && item.listen.lines ? item.listen : null; }
  function decideHide(item, info, firstSeen) {
    if (!listenOf(item) || item.text === 'always' || item.type === 'cloze') { return false; }
    if (typeof window.__mcatHide === 'boolean') { return window.__mcatHide; }
    if (info) { return info.reps > 0 && seeded(concept + ':' + item.id + ':' + info.reps + ':hide')() < 0.5; }
    return !firstSeen && Math.random() < 0.5;
  }
  function mkState(id, order, au, sf) {
    return { concept: concept, id: id, order: order, au: au || null, sf: sf || null, hide: false, click: null, assign: null, pairs: {}, sel: null,
      picks: [], seq: [], best: null, worst: null };
  }
  function validState(st) {
    if (!st || st.concept !== concept) { return false; }
    var item = byId(st.id);
    if (!item) { return false; }
    var need = orderSize(item);
    if (need >= 0 && !(st.order && st.order.length === need)) { return false; }
    if (isGen(item) && !(st.au && typeof st.au.root === 'number')) { return false; }
    if (isRandStaff(item) && !(st.sf && st.sf.pitches && st.sf.pitches.length)) { return false; }
    return true;
  }
  function save(st) {
    window.__mcatState = st;
    sset('sessionStorage', K_STATE, st);
  }
  function load() {
    if (validState(window.__mcatState)) { return window.__mcatState; }
    var s = sget('sessionStorage', K_STATE);
    return validState(s) ? s : null;
  }

  /* ---------- renderers ---------- */
  var back = MODE === 'back';

  /* Front: the whole card is "tappable" (<html>, <body> and, while the lesson swaps, #mcat-root), so a tap on the question,
     the steps, the margins or the empty area below a short exercise never reveals the answer on AnkiMobile. Only the bottom
     Show Answer bar (native) and the in-card Show answer button reveal it. The front's body is at least a screen high
     (html.mcat-front in style.css) so no part of the page is outside it.
     Back: nothing is card-wide tappable, so a background tap reaches AnkiMobile's own tap zones like a native card; only real
     controls keep tap(). The webview and this JS context can be reused for the back, so the current side lives in a global
     and every front timer checks it before it adds "tappable" (a late front timer used to swallow every back tap). */
  window.__mcatMode = MODE;
  clearTimeout(window.__mcatAnsTimer);   /* a front run's pending timer must not outlive its side */
  function stripTap(n) { if (n) { n.className = n.className.replace(/\s*tappable/g, ''); } }
  function stripFront(n) { if (n) { n.className = n.className.replace(/\s*mcat-front/g, ''); } }
  var htmlEl = document.documentElement;
  stripTap(htmlEl); stripTap(document.body); stripTap(root); stripFront(htmlEl);
  if (!back) { htmlEl.className += ' mcat-front'; }
  if (back && document.body) { stripFront(document.body); }
  function untap(on) {
    var b = document.body;
    if (!b) { return; }
    if (on && window.__mcatMode !== 'front') { return; }   /* never on the back */
    stripTap(htmlEl); stripTap(b);
    if (on) { htmlEl.className += ' tappable'; b.className += ' tappable'; }
    /* the lesson's Start keeps #mcat-root tappable for a moment: a Show answer tap right after it must still pass */
    if (!on) { stripTap(document.getElementById('mcat-root')); }
  }
  if (!back) { untap(true); }
  function armAns(ms) {
    clearTimeout(window.__mcatAnsTimer);
    window.__mcatAnsTimer = setTimeout(function () { untap(true); }, ms);
  }
  function showAnswer() {
    /* AnkiMobile has no JS call for this: it decides "tap shows the answer" from the element under the finger after our
       handler ran, so drop the card-wide tappable for this one tap (and put it back if nothing happened). */
    untap(false);
    armAns(1000);
    try { if (typeof pycmd === 'function') { pycmd('ans'); return; } } catch (e) {}
    try {
      if (typeof AnkiDroidJS !== 'undefined') {
        AnkiDroidJS.init({ developer: 'study-anki-exercises', version: '0.0.3' }).ankiShowAnswer();
      }
    } catch (e2) {}
  }
  /* The button itself carries NO onclick/ontouch* handler: AnkiMobile passes a tap on an element with an onclick
     handler to the page instead of showing the answer, and it has no JS call to show it. One document-level listener
     (invisible to AnkiMobile) drops the card-wide tappable on touch, so AnkiMobile's own tap shows the answer there;
     desktop and AnkiDroid get pycmd / ankiShowAnswer on click. Bound once: the webview is reused for the back. */
  function inShowAns(ev) {
    for (var n = ev && ev.target; n && n.nodeType === 1; n = n.parentNode) {
      if ((' ' + n.className + ' ').indexOf(' showans ') >= 0) { return true; }
    }
    return false;
  }
  if (!window.__mcatShowAnsBound && document.addEventListener) {
    window.__mcatShowAnsBound = true;
    /* a touch that turns into a scroll or drag must give the card its tappable back (otherwise any later tap on the front
       would reveal the answer): restore on touchmove / touchcancel at once, on touchend after a short wait (the tap that
       follows still has to see the card as not tappable), and after a fallback delay whatever happens */
    document.addEventListener('touchstart', function (ev) {
      if (!inShowAns(ev)) { return; }
      untap(false); armAns(2500);
    }, true);
    document.addEventListener('touchmove', function (ev) { if (inShowAns(ev)) { clearTimeout(window.__mcatAnsTimer); untap(true); } }, true);
    document.addEventListener('touchend', function (ev) {
      if (inShowAns(ev)) { armAns(600); }
    }, true);
    document.addEventListener('touchcancel', function (ev) { if (inShowAns(ev)) { clearTimeout(window.__mcatAnsTimer); untap(true); } }, true);
    document.addEventListener('click', function (ev) { if (inShowAns(ev)) { showAnswer(); } }, false);
  }
  function addShowAnswer(box) {
    var b = el('div', 'btn-quiet showans', 'Show answer');   /* deliberately not tap() nor a handler: see above */
    b.setAttribute('role', 'button');   /* an attribute only: no handler, no tabindex */
    box.appendChild(b);
  }

  /* header row: exercise-type icon + topic (cards from many decks are mixed in review) */
  function addHead(box, item) {
    var head = el('div', 'head'), t = document.getElementById('mcat-topic');
    head.appendChild(icon(ICONS[item.type] ? item.type : 'qa', KINDS[item.type] || item.type));
    var topic = t ? t.textContent.replace(/^\s+|\s+$/g, '') : '';
    if (topic) { head.appendChild(el('span', 'topic', topic)); }
    box.appendChild(head);
  }
  function addQuestion(box, item) {
    addHead(box, item);
    if (item.q) { box.appendChild(rel('div', 'q', item.q)); }
  }
  /* graded row: colour class, a check / x mark on the right, optional short note under the text */
  function grade(row, cls, mark, note) {
    row.className += ' ' + cls;
    if (note) {
      var tx = row.querySelector('.otext:last-of-type') || row.querySelector('.otext, .ctext');
      if (tx) { tx.appendChild(rel('span', 'note', note)); }
    }
    row.appendChild(icon(mark, mark === 'check' ? 'Correct' : mark === 'dash' ? (cls === 'skip' ? 'Not answered' : 'Missed') : 'Wrong', 'mark', 20));
  }
  function addHint(box, type) {
    if (!back && HINTS[type]) { box.appendChild(el('div', 'hint' + (touched ? ' spent' : ''), HINTS[type])); }   /* spent: hidden, keeps the height */
  }
  var figNodes = {};   /* one <img> per figure, re-attached on every render: a new node has no height until it loads and the page jumps */
  function addFigure(box, item) { addFigureFile(box, item.figure); }
  function addFigureFile(box, file) {
    if (!file) { return; }
    var img = figNodes[file];
    if (!img) {
      img = figNodes[file] = el('img', 'fig');
      img.setAttribute('src', file);
      img.setAttribute('alt', '');
      guardImg(img);
    }
    box.appendChild(img.__ph || img);
  }
  /* a picture that cannot load is replaced by a labelled placeholder (a 12 px empty strip looked like a finished card) */
  function missingImg(img) {
    if (img.__ph || !img.parentNode) { return; }
    var src = String(img.getAttribute('src') || '').split(/[?#]/)[0], name = src.split('/').pop(), ph;
    try { name = decodeURIComponent(name); } catch (e) {}
    ph = img.__ph = el('div', 'figerr', 'Image could not be loaded' + (name ? ': ' + name : ''));
    img.parentNode.replaceChild(ph, img);
  }
  function guardImg(img) {
    if (img.__eg) { return; }
    img.__eg = true;
    img.addEventListener('error', function () { missingImg(img); });
  }

  /* images show at full width, no tap-to-enlarge (people pinch to zoom); only a failed image becomes a placeholder */
  function imgScan(scope) {
    if (!scope) { return; }
    var imgs = scope.querySelectorAll('img'), i;
    for (i = 0; i < imgs.length; i++) {
      guardImg(imgs[i]);
      if (imgs[i].complete && !imgs[i].naturalWidth && imgs[i].getAttribute('src') && !/\.svg([?#]|$)/i.test(imgs[i].getAttribute('src'))) { missingImg(imgs[i]); }   /* failed before we listened */
    }
  }

  /* overall result of a multi-part back, above the graded rows (only when something was answered) */
  function verdict(box, right, total, answered) {
    if (!back) { return; }
    if (!answered) { box.appendChild(el('div', 'hint verdict none', 'Not answered')); return; }
    box.appendChild(el('div', 'hint verdict' + (right === total ? ' allok' : ''), right === total ? 'Correct · ' + right + ' of ' + total + ' right' : right + ' of ' + total + ' right'));
  }
  /* one-answer types (mcq, passage, missing_step, name_note, odd_one_out, find_error, calculation): Correct / Not quite / Not answered */
  function verdictOne(box, picked, right) {
    if (!back) { return; }
    if (!picked) { box.appendChild(el('div', 'hint verdict none', 'Not answered')); return; }
    box.appendChild(el('div', 'hint verdict ' + (right ? 'ok' : 'bad'), right ? 'Correct' : 'Not quite'));
  }

/*@@SCENE@@*/  function rQa(box, item, st) {
    if (item.task) { rTask(box, item, st); return; }
    if (item.scene) { rScene(box, item, st); return; }
    addQuestion(box, item); addFigure(box, item);
    if (back) { box.appendChild(el('hr', 'sep')); box.appendChild(rel('div', 'ans', item.a)); }
  }

  /* one cloze line into p: text with [[blank]]s (a "[…]" on the front, the highlighted answer on the back); returns the completed plain text */
  function clozeLine(p, text) {
    var re = /\[\[(.*?)\]\]/g, last = 0, m;
    while ((m = re.exec(text)) !== null) {
      rich(p, text.slice(last, m.index));
      p.appendChild(back ? rel('span', 'fill', m[1]) : el('span', 'blank', '[…]'));
      last = m.index + m[0].length;
    }
    rich(p, text.slice(last));
  }
  /* A dialogue ("— a — b", a leading dash plus further " — " turn markers) is one row per turn, each keeping its dash; any other
     text is one row. Same split as speech.py cloze_turns (the completed turn is what the back's play button speaks). */
  function clozeTurns(text) {
    if (!/^— /.test(text)) { return [text]; }
    var parts = text.slice(2).split(/\s+—\s+/), i;
    if (parts.length < 2) { return [text]; }
    for (i = 0; i < parts.length; i++) { parts[i] = '— ' + parts[i].trim(); }
    return parts;
  }
  function rCloze(box, item) {
    addHead(box, item);
    var p = el('div', 'q cloze-text'), turns = clozeTurns(item.text), L = back ? listenOf(item) : null;
    if (turns.length < 2) { clozeLine(p, item.text); }
    else { turns.forEach(function (t) { var row = el('div', 'cloze-turn'); clozeLine(row, t); p.appendChild(row); }); }
    if (L) {   /* back only: the completed line(s) with Play / Slower, never on the front (it would give the answer away) */
      var rows = turns.length < 2 ? [p] : p.childNodes, i, plain, ln, bt;
      for (i = 0; i < rows.length; i++) {
        plain = (turns.length < 2 ? turns[0] : turns[i]).replace(/\[\[(.*?)\]\]/g, '$1').replace(/[«»]/g, '').replace(/^— /, '').trim();
        ln = L.lines[plain];
        bt = ln && ln.a ? lineBtns(rows[i], plain, ln, false, 0, L.slow) : null;
        if (bt) { rows[i].appendChild(document.createTextNode(' ')); rows[i].appendChild(bt); }
      }
    }
    box.appendChild(p);
    addFigure(box, item);
  }

  /* One-of-N choice shared by mcq, odd_one_out and passage. cfg: texts (option strings), key (index of the right one),
     expl / traps (optional, aligned with texts, shown on the back), okNote / badNote (back annotations), before (extra
     block drawn above the question (passage excerpt)), after (extra block drawn between question and options). */
  function rChoice(box, item, st, cfg) {
    addHead(box, item);
    if (cfg.before) { cfg.before(box, item); }
    addFigure(box, item);
    if (item.q) { box.appendChild(rel('div', 'q', item.q)); }
    if (cfg.after) { cfg.after(box, item); }
    verdictOne(box, st.click !== null && st.click !== undefined, st.click === cfg.key);
    var list = el('div', 'opts');
    list.setAttribute('role', 'radiogroup');
    st.order.forEach(function (idx, pos) {
      var o = el('div', 'opt'), cls = '';
      o.appendChild(el('span', 'key', digitKey(pos)));   /* the badge is the keyboard key: 1-9 */
      var tx = rel('span', 'otext', cfg.texts[idx]);
      o.appendChild(tx);
      if (back) {
        var trap = cfg.traps && cfg.traps[idx];
        if (idx === cfg.key) { grade(o, 'ok', 'check', cfg.okNote && cfg.okNote(st.click === idx)); }
        else if (idx === st.click) { grade(o, 'bad', 'x', cfg.badNote); }
        if (trap || (cfg.expl && cfg.expl[idx])) {   /* full row width under the text (not the narrow text column) */
          var det = el('div', 'detail');
          if (trap) { det.appendChild(el('span', 'trap', trap)); }
          if (cfg.expl && cfg.expl[idx]) { det.appendChild(rel('span', 'expl', cfg.expl[idx])); }
          o.appendChild(det);
        }
      } else {
        if (idx === st.click) { cls = ' sel'; }
        tap(o, function () { st.click = st.click === idx ? null : idx; save(st); render(item, st); });   /* a second tap clears the pick */
        o.setAttribute('role', 'radio'); o.setAttribute('aria-checked', idx === st.click ? 'true' : 'false');
      }
      o.className += cls;
      list.appendChild(o);
    });
    box.appendChild(list);
    addHint(box, item.type);
  }
  function mineNote(mine) { return mine ? 'Your answer' : null; }   /* label on the key when it was the pick */
  function rMcq(box, item, st) {
    rChoice(box, item, st, { texts: item.options, key: item.answer, badNote: 'Your answer', okNote: mineNote });
  }

  /* passage: an excerpt (paragraphs split on blank lines, optional source line), then a one-of-4 question with a
     per-option explanation and optional trap tag on the back. The excerpt stays shown on both sides. */
  function rPassage(box, item, st) {
    rChoice(box, item, st, { texts: item.options, key: item.answer, expl: item.explanations, traps: item.traps,
      badNote: 'Your answer', okNote: mineNote,
      before: function (bx) {
        var ex = el('div', 'passage');
        item.passage.split(/\n\s*\n/).forEach(function (para) {
          if (para.replace(/\s+/g, '')) { ex.appendChild(rel('p', null, para.replace(/^\s+|\s+$/g, ''))); }
        });
        if (item.source) { ex.appendChild(rel('div', 'psrc', item.source)); }
        bx.appendChild(ex);
      } });
  }

  /* missing_step: a short derivation as a numbered list with one blank line, then a one-of-4 choice for that line. The
     back fills the slot with the key. Same renderer, shuffle and per-option explanations as passage. */
  function rMissingStep(box, item, st) {
    rChoice(box, item, st, { texts: item.options, key: item.answer, expl: item.explanations, traps: item.traps,
      badNote: 'Your answer', okNote: mineNote,
      after: function (bx) {
        var ol = el('ol', 'dsteps');
        item.steps.forEach(function (s) {
          var li = el('li', s === null ? 'dstep gap' + (back ? ' filled' : '') : 'dstep');
          if (s !== null) { rich(li, s); }
          else if (back) { rich(li, item.options[item.answer]); }
          else { li.appendChild(el('span', 'dq', '?')); }
          ol.appendChild(li);
        });
        bx.appendChild(ol);
      } });
  }

  /* AnkiMobile turns any tap into "show answer" unless the element has class "tappable". */
  var touched = false;   /* the hint goes away after the first tap */
  function tap(node, fn) {
    node.className += ' tappable';
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');   /* keyboard: Tab reaches it, Enter / Space presses it (below); touch behaviour is unchanged */
    node.onclick = function (ev) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      touched = true;
      fn();
    };
    node.onkeydown = function (ev) {
      ev = ev || window.event;
      var k = ev.key || ev.keyCode;
      /* only when this very element has the focus; the card re-renders on a press, so the focus moves to the same place in the new card */
      if (ev.target !== node || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
      if (!(k === 'Enter' || k === ' ' || k === 'Spacebar' || k === 13 || k === 32)) { return; }
      ev.preventDefault(); ev.stopPropagation();
      var before = root.querySelectorAll('[tabindex="0"]'), at = -1, i, after;
      for (i = 0; i < before.length; i++) { if (before[i] === node) { at = i; } }
      node.click();
      after = root.querySelectorAll('[tabindex="0"]');
      if (at >= 0 && after[at] && after[at] !== node && after[at].focus) { after[at].focus(); }
    };
  }
  /* Keyboard on the front: the digits 1-9 pick the nth option / pool row / chip (the same as tapping it). Never letters
     (Anki desktop uses them as shortcuts), never Space or Enter here (Anki's show answer), and nothing on the back. */
  if (!window.__mcatKeysBound && document.addEventListener) {
    window.__mcatKeysBound = true;
    document.addEventListener('keydown', function (ev) {
      var k = ev.key, r = document.getElementById('mcat-root'), t = ev.target, tn = t && t.tagName;
      if (!k || !/^[1-9]$/.test(k) || !r || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) { return; }
      if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || (t && t.isContentEditable)) { return; }
      var box = r.querySelector('.ex.is-front');
      if (!box) { return; }
      var rows = box.querySelectorAll(box.querySelector('.pool') ? '.pool .mrow' : box.querySelector('.chips') ? '.chips .chip' : '.opts .opt'), row = rows[+k - 1];
      if (row && row.onclick) { ev.preventDefault(); row.click(); }
    }, false);
  }

  /* categorize: tap an entry to cycle its category (none -> 1st -> 2nd -> ... -> none). */
  function rCategorize(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    var nc = item.categories.length;
    if (!st.assign || st.assign.length !== item.entries.length) { st.assign = item.entries.map(function () { return null; }); }
    if (!back) {
      /* pick a category in the bar, then tap the items that belong to it; tap an item again to clear it */
      if (typeof st.cat !== 'number' || st.cat >= nc) { st.cat = 0; }
      var bar = el('div', 'catbar');
      bar.setAttribute('role', 'radiogroup');
      item.categories.forEach(function (c, i) {
        var b = el('span', 'cbtn c' + i + (st.cat === i ? ' on' : ''));
        b.appendChild(rel('span', 'clabel', c));   /* text and math share one inline context: .cbtn is flex, which eats the space before math */
        tap(b, function () { st.cat = i; save(st); render(item, st); });
        b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', st.cat === i ? 'true' : 'false');
        bar.appendChild(b);
      });
      box.appendChild(bar);
      var chips = el('div', 'chips sortable');
      st.order.forEach(function (ei) {
        var a = st.assign[ei];
        var chip = el('div', 'chip' + (a === null ? '' : ' on c' + a));
        if (a !== null) { chip.appendChild(el('span', 'cdot')); }   /* sorted: tint + coloured edge + the legend chip's dot, no category text */
        chip.appendChild(rel('span', 'ctext', item.entries[ei].text));
        tap(chip, function () {
          st.assign[ei] = st.assign[ei] === st.cat ? null : st.cat;
          save(st); render(item, st);
        });
        chips.appendChild(chip);
      });
      box.appendChild(chips);
      var left = st.assign.filter(function (x) { return x === null; }).length;
      box.appendChild(rel('div', 'hint', left ? 'Tap the items that belong in “' + item.categories[st.cat] + '”.'
        : 'All sorted. Tap an item to clear it.'));
    } else {
      var nOk = 0, nAns = 0;
      item.entries.forEach(function (e, ei) { if (st.assign[ei] !== null) { nAns++; if (st.assign[ei] === e.cat) { nOk++; } } });
      verdict(box, nOk, item.entries.length, nAns > 0);
      var cols = el('div', 'cols');
      item.categories.forEach(function (c, i) {
        var col = el('div', 'col');
        col.appendChild(rel('div', 'cat c' + i, c));
        item.entries.forEach(function (e, ei) {
          if (e.cat !== i) { return; }
          var a = st.assign[ei], chip = el('div', 'chip c' + i);
          chip.appendChild(rel('span', 'ctext', e.text));
          if (a === null) { grade(chip, 'skip', 'dash', 'Not answered'); }
          else if (a === i) { grade(chip, 'right', 'check'); } else { grade(chip, 'wrong', 'x', 'You: ' + item.categories[a]); }
          col.appendChild(chip);
        });
        cols.appendChild(col);
      });
      box.appendChild(cols);
    }
  }

  /* when the last slot is filled and Show answer is below the fold, scroll just far enough to see it (never up, never while scrolling) */
  if (!window.__mcatScrollTBound && window.addEventListener) {
    window.__mcatScrollTBound = true;
    window.addEventListener('scroll', function () { window.__mcatScrollT = Date.now(); }, false);
  }
  function showAnswerIntoView() {
    var b = root.querySelector('.showans');
    if (!b) { return; }
    var over = b.getBoundingClientRect().bottom - window.innerHeight + 16;
    if (over <= 0) { return; }
    var y = (window.pageYOffset || 0) + over;
    try {
      if (document.documentElement.style.scrollBehavior !== undefined) { window.scrollTo({ top: y, behavior: 'smooth' }); } else { window.scrollTo(0, y); }
    } catch (e) { window.scrollTo(0, y); }
  }

  /* slot picker (match, sequence, best_worst fronts): numbered slots on top, one active; tapping a pool option
     writes it into the active slot and moves to the next empty one. Used options stay in place, faded, showing
     the slot that took them ("→2"). Tap a filled slot to clear it, or a used option to move it to the active slot.
     c: { st, slots: [{key, label?, tag}], pool: [{id, key, text}], get(i), set(i, id|null), hint(i), rerender() } */
  function slotPicker(box, c) {
    var st = c.st, n = c.slots.length;
    function filled(i) { var v = c.get(i); return v !== null && v !== undefined; }
    function ownerOf(id) { for (var i = 0; i < n; i++) { if (c.get(i) === id) { return i; } } return -1; }
    function nextEmpty(from) { for (var d = 1; d <= n; d++) { var j = (from + d) % n; if (!filled(j)) { return j; } } return null; }
    function opt(id) { for (var k = 0; k < c.pool.length; k++) { if (c.pool[k].id === id) { return c.pool[k]; } } return null; }
    if (typeof st.sel !== 'number' || st.sel >= n || filled(st.sel)) { st.sel = nextEmpty(n - 1); }
    var stages = el('div', 'stages');
    c.slots.forEach(function (s, i) {
      var on = st.sel === i, full = filled(i);
      var row = el('div', 'stage' + (on ? ' active' : '') + (full ? ' filled' : '') + (s.label ? '' : ' inline'));
      var top = el('div', 'stop'), slot = el('div', 'slot' + (full ? '' : ' empty'));
      top.appendChild(keyEl(s.key));
      if (full) {
        var p = opt(c.get(i));
        if (s.label) { slot.appendChild(el('span', 'skey', p.key)); }
        slot.appendChild(rel('span', 'otext', p.text));   /* slot is flex: keep text and math in one inline context */
      } else if (on) { slot.appendChild(el('span', 'sph', 'Choose below')); }
      if (s.label) { top.appendChild(rel('span', 'otext', s.label)); row.appendChild(top); row.appendChild(slot); }
      else { top.appendChild(slot); row.appendChild(top); }
      tap(row, function () { if (full) { c.set(i, null); } st.sel = i; save(st); c.rerender(); });
      stages.appendChild(row);
    });
    box.appendChild(stages);
    var pool = el('div', 'pool');
    c.pool.forEach(function (p) {
      var who = ownerOf(p.id), row = el('div', 'mrow' + (who >= 0 ? ' used' : ''));
      row.appendChild(who >= 0 ? keyEl('@arrow-right', c.slots[who].tag) : el('span', 'key', p.key));
      row.appendChild(rel('span', 'otext', p.text));
      tap(row, function () {
        if (st.sel === null) {
          if (who >= 0) { c.set(who, null); st.sel = who; save(st); c.rerender(); }
          return;
        }
        var mid = Date.now() - (window.__mcatScrollT || 0) < 250;   /* the page is still moving under the finger */
        if (who >= 0) { c.set(who, null); }
        c.set(st.sel, p.id); st.sel = nextEmpty(st.sel);
        save(st); c.rerender();
        if (st.sel === null && !mid) { setTimeout(showAnswerIntoView, 60); }   /* the last slot is filled: the next step is Show answer */
      });
      pool.appendChild(row);
    });
    box.appendChild(pool);
    box.appendChild(el('div', 'hint', st.sel !== null ? c.hint(st.sel) : 'All set. Tap a filled slot to change it.'));
  }

  /* match: each left item has a slot; one item is active, tapping an answer fills its slot and moves on to the
     next empty item. Used answers stay in place, faded, showing which item took them. Tap a filled item to undo. */
  function rMatch(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    if (!st.pairs || typeof st.pairs !== 'object') { st.pairs = {}; }
    /* key kinds: the answers to pick are 1,2,3 (the keyboard keys); the left items are A,B,C, or I,II,III when the item has
       letter label chips */
    var allTxt = [item.q].concat(item.extra || []);
    item.pairs.forEach(function (pr) { allTxt.push(pr[0]); allTxt.push(pr[1]); });
    var lkey = hasChip(allTxt, /^[A-Za-z]/) ? romanKey : letterKey;
    var rkey = digitKey;
    var np = item.pairs.length, extra = item.extra || [];
    function rightText(pi) { return pi < np ? item.pairs[pi][1] : extra[pi - np]; }
    function paired(i) { return st.pairs[i] !== undefined && st.pairs[i] !== null; }
    var stages = el('div', 'stages');
    if (!back) {
      slotPicker(box, { st: st,
        slots: item.pairs.map(function (pr, i) { return { key: lkey(i), label: pr[0], tag: lkey(i) }; }),
        pool: st.order.map(function (pi, pos) { return { id: pi, key: rkey(pos), text: rightText(pi) }; }),
        get: function (i) { return st.pairs[i]; },
        set: function (i, v) { if (v === null) { delete st.pairs[i]; } else { st.pairs[i] = v; } },
        hint: function (i) { return 'Choose the match for ' + lkey(i) + '.'; },
        rerender: function () { render(item, st); } });
    } else {
      var mOk = 0, mAns = 0;
      item.pairs.forEach(function (pr, i) { if (paired(i)) { mAns++; if (st.pairs[i] === i) { mOk++; } } });
      verdict(box, mOk, item.pairs.length, mAns > 0);
      item.pairs.forEach(function (pr, i) {
        var mine = paired(i) ? st.pairs[i] : undefined, row = el('div', 'stage');
        var top = el('div', 'stop');
        top.appendChild(el('span', 'key', lkey(i)));
        top.appendChild(rel('span', 'otext', pr[0]));
        row.appendChild(top);
        var slot = el('div', 'slot');
        var tx = rel('span', 'otext', mine === undefined ? 'Not answered · Answer: ' : rightText(mine));
        if (mine === undefined) { rich(tx, rightText(i)); }
        slot.appendChild(tx);
        if (mine === undefined) { grade(slot, 'skip', 'dash'); }
        else if (mine === i) { grade(slot, 'right', 'check'); }
        else if (mine !== undefined) {
          grade(slot, 'wrong', 'x');
          tx.appendChild(rich(el('span', 'note answer'), 'Answer: ' + pr[1]));
        }
        row.appendChild(slot);
        stages.appendChild(row);
      });
      box.appendChild(stages);
      if (extra.length) {
        var nu = el('div', 'hint notused', 'Not used: ');
        extra.forEach(function (x, k) { if (k) { nu.appendChild(document.createTextNode(' · ')); } rich(nu, x); });
        box.appendChild(nu);
      }
    }
  }

  function rFindError(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    verdictOne(box, st.click !== null && st.click !== undefined, st.click === item.wrong);
    var list = el('div', 'opts');
    list.setAttribute('role', 'radiogroup');
    item.steps.forEach(function (s, i) {
      var o = el('div', 'opt'), cls = '';
      o.appendChild(el('span', 'key', digitKey(i)));
      o.appendChild(rel('span', 'otext', s));
      if (back) {
        /* the faulty step is the answer: green like any correct answer */
        if (i === item.wrong) { grade(o, 'ok', 'check', st.click === i ? 'The error · your pick' : 'The error'); }
        else if (i === st.click) { grade(o, 'bad', 'x', 'Your pick'); }
      } else {
        if (i === st.click) { cls = ' sel'; }
        tap(o, function () { st.click = st.click === i ? null : i; save(st); render(item, st); });
        o.setAttribute('role', 'radio'); o.setAttribute('aria-checked', i === st.click ? 'true' : 'false');
      }
      o.className += cls;
      list.appendChild(o);
    });
    box.appendChild(list);
    addHint(box, item.type);
  }

  /* multi_select: tap options to toggle them (checkbox look); the back marks every option. */
  function rMultiSelect(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    if (!st.picks) { st.picks = []; }
    if (back) {   /* "2 of 3 found · 1 wrong pick": answers found out of the answers there are, and the picks that were not answers */
      var found = 0, wrong = 0;
      st.picks.forEach(function (i) { if (item.answers.indexOf(i) >= 0) { found++; } else { wrong++; } });
      if (!st.picks.length) { box.appendChild(el('div', 'hint verdict none', 'Not answered')); }
      else if (found === item.answers.length && !wrong) { box.appendChild(el('div', 'hint verdict allok', 'Correct · ' + found + ' of ' + found + ' found')); }
      else { box.appendChild(el('div', 'hint verdict', found + ' of ' + item.answers.length + ' found' + (wrong ? ' · ' + wrong + ' wrong pick' + (wrong > 1 ? 's' : '') : ''))); }
    }
    var list = el('div', 'opts');
    list.setAttribute('role', 'group');
    st.order.forEach(function (idx) {
      var o = el('div', 'opt'), cls = '', picked = st.picks.indexOf(idx) >= 0, right = item.answers.indexOf(idx) >= 0;
      o.appendChild(cbox(picked));
      o.appendChild(rel('span', 'otext', item.options[idx]));
      if (back) {
        if (right && picked) { grade(o, 'ok', 'check'); }
        else if (right) { grade(o, 'miss', 'dash', 'Missed'); }
        else if (picked) { grade(o, 'bad', 'x', 'Your pick'); }
      } else {
        if (picked) { cls = ' sel'; }
        tap(o, function () {
          var at = st.picks.indexOf(idx);
          if (at >= 0) { st.picks.splice(at, 1); } else { st.picks.push(idx); }
          save(st); render(item, st);
        });
        o.setAttribute('role', 'checkbox'); o.setAttribute('aria-checked', picked ? 'true' : 'false');
      }
      o.className += cls;
      list.appendChild(o);
    });
    box.appendChild(list);
    addHint(box, item.type);
  }

  function ordinal(k) {
    var m = k % 100, w = (m >= 11 && m <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[k % 10] || 'th');
    return k + w;
  }
  /* sequence: tap the steps in the order you think; tap a numbered step to undo it and the later ones. */
  function rSequence(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    var n = item.steps.length;
    if (!st.seq || st.seq.length !== n) {   /* st.seq[position] = step index or null */
      var old = st.seq || []; st.seq = range(n).map(function (k) { return old[k] === undefined ? null : old[k]; });
    }
    var list = el('div', 'opts');
    if (!back) {
      slotPicker(box, { st: st,
        slots: range(n).map(function (k) { return { key: ordinal(k + 1), tag: ordinal(k + 1) }; }),   /* 1st, 2nd: the pool's badges are the keys 1, 2, 3 */
        pool: st.order.map(function (idx, pos) { return { id: idx, key: digitKey(pos), text: item.steps[idx] }; }),
        get: function (k) { return st.seq[k]; },
        set: function (k, v) { st.seq[k] = v; },
        hint: function (k) { return k === 0 ? 'Choose the first step.' : 'Choose the ' + ordinal(k + 1) + ' step.'; },
        rerender: function () { render(item, st); } });
    } else {
      var sqOk = 0, sqAns = 0;
      item.steps.forEach(function (s, i) { if (st.seq.indexOf(i) >= 0) { sqAns++; } if (st.seq[i] === i) { sqOk++; } });
      verdict(box, sqOk, n, sqAns > 0);
      item.steps.forEach(function (s, i) {
        var at = st.seq.indexOf(i), o = el('div', 'opt');
        o.appendChild(el('span', 'key', String(i + 1)));
        o.appendChild(rel('span', 'otext', s));
        if (at >= 0) { if (at === i) { grade(o, 'ok', 'check'); } else { grade(o, 'bad', 'x', 'You placed it ' + ordinal(at + 1)); } }
        list.appendChild(o);
      });
      box.appendChild(list);
    }
  }

  /* best_worst: tap an option to cycle none -> Best -> Worst -> none (one Best, one Worst at a time). */
  function rBestWorst(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    if (st.best === undefined) { st.best = null; }
    if (st.worst === undefined) { st.worst = null; }
    function okey(pos) { return digitKey(pos); }
    if (!back) {
      slotPicker(box, { st: st,
        slots: [{ key: '@arrow-up', label: 'Best', tag: 'Best' }, { key: '@arrow-down', label: 'Worst', tag: 'Worst' }],
        pool: st.order.map(function (idx, pos) { return { id: idx, key: okey(pos), text: item.options[idx] }; }),
        get: function (k) { return k === 0 ? st.best : st.worst; },
        set: function (k, v) { if (k === 0) { st.best = v; } else { st.worst = v; } },
        hint: function (k) { return k === 0 ? 'Choose the best option.' : 'Choose the worst option.'; },
        rerender: function () { render(item, st); } });
      return;
    }
    verdict(box, (st.best === item.best ? 1 : 0) + (st.worst === item.worst ? 1 : 0), 2, st.best !== null || st.worst !== null);
    var list = el('div', 'opts');
    st.order.forEach(function (idx, pos) {
      var o = el('div', 'opt');
      o.appendChild(el('span', 'key', okey(pos)));
      o.appendChild(rel('span', 'otext', item.options[idx]));
      /* the true best and worst are the answers (green); a role you gave the wrong option is red */
      var role = idx === item.best ? 'Best' : (idx === item.worst ? 'Worst' : null);
      var mine = st.best === idx ? 'Best' : (st.worst === idx ? 'Worst' : null);
      if (role) { grade(o, 'ok', 'check', role + (mine === role ? ' · your pick' : (mine ? ' · you: ' + mine : ''))); }
      else if (mine) { grade(o, 'bad', 'x', 'You: ' + mine); }
      list.appendChild(o);
    });
    box.appendChild(list);
  }

  /* odd_one_out: like multiple choice, but every item gets its own explanation on the back (each names the test). */
  function rOddOneOut(box, item, st) {
    rChoice(box, item, st, { texts: item.items, key: item.odd, expl: item.explanations, badNote: 'Your pick',
      okNote: function (mine) { return mine ? 'The odd one out · your pick' : 'The odd one out'; } });
  }

  /* calculation: a slider over a numeric range (works with touch; +/- buttons for the last step).
     The pick is stored as st.click (a number, null until the slider is used). Right = within answer.tolerance. */
  function decOf(x) {
    for (var d = 0; d < 11; d++) { if (Math.abs(Math.round(x * Math.pow(10, d)) / Math.pow(10, d) - x) <= 1e-9 * Math.max(1, Math.abs(x))) { return d; } }
    return 10;
  }
  function rCalculation(box, item, st) {
    addQuestion(box, item); addFigure(box, item);
    var r = item.range, a = item.answer, dec = Math.max(decOf(r.step), decOf(r.min), decOf(a.value));
    var span = r.max - r.min, nSteps = Math.round(span / r.step);
    function fmt(v) { return Number(v).toFixed(dec); }
    function pct(v) { return Math.max(0, Math.min(100, (v - r.min) / span * 100)); }
    function snap(v) { return r.min + Math.min(nSteps, Math.max(0, Math.round((v - r.min) / r.step))) * r.step; }
    function within(v, tol) { return Math.abs(v - a.value) <= tol + 1e-9 * Math.max(1, Math.abs(a.value)); }
    if (typeof st.click !== 'number') { st.click = null; }
    var pick = st.click;
    if (item.given && item.given.length) {
      var gl = el('ul', 'given');
      item.given.forEach(function (g) { gl.appendChild(rel('li', null, g)); });
      box.appendChild(gl);
    }
    var read = el('div', 'calc-read');
    function showRead(v) {
      while (read.firstChild) { read.removeChild(read.firstChild); }
      if (v === null) { read.className = 'calc-read idle'; read.appendChild(el('span', 'calc-hint', back ? 'No answer' : 'Slide or tap the track to choose')); return; }
      read.className = 'calc-read';
      read.appendChild(el('span', 'calc-val', fmt(v)));
      read.appendChild(el('span', 'calc-unit', ' ' + a.unit));
      typeset(read);   /* the unit is pre-rendered MathML text: turn it into elements after every re-render */
    }
    if (!back) {
      showRead(pick);
      box.appendChild(read);
      var row = el('div', 'calc-row'), input = document.createElement('input');
      input.type = 'range'; input.className = 'calc-input tappable';
      input.min = String(r.min); input.max = String(r.max); input.step = String(r.step);
      input.value = String(pick === null ? snap(r.min + span / 2) : pick);
      var unitText = document.createElement('span'); unitText.innerHTML = a.unit;   /* plain text for the label */
      input.setAttribute('aria-label', 'Your answer, ' + (unitText.textContent || '').replace(/\s+/g, ' ').trim());
      function set(v) {
        v = Number(fmt(snap(v)));
        st.click = v; save(st); touched = true; showRead(v);
        input.value = String(v);
        input.className = 'calc-input tappable moved';
      }
      if (pick !== null) { input.className += ' moved'; }
      function stop(ev) { if (ev && ev.stopPropagation) { ev.stopPropagation(); } }
      input.oninput = function () { set(parseFloat(input.value)); };
      input.onchange = input.oninput;
      input.onmouseup = input.ontouchend = function () { set(parseFloat(input.value)); };   /* a tap on the thumb counts too */
      input.onclick = input.ontouchstart = input.onmousedown = stop;
      function nudge(sign, label) {
        var b = el('span', 'calc-step'); b.innerHTML = svg(label, 20);
        b.setAttribute('aria-label', sign > 0 ? 'one step up' : 'one step down');
        tap(b, function () { set((st.click === null ? parseFloat(input.value) : st.click) + sign * r.step); });
        return b;
      }
      row.appendChild(nudge(-1, 'minus'));
      var wrap = el('div', 'calc-track');
      wrap.appendChild(input);
      if (nSteps >= 1 && nSteps <= 12) {   /* one tick per position: they are invisible until dragged otherwise */
        var ticks = el('div', 'calc-ticks'), tk;
        for (tk = 0; tk <= nSteps; tk++) { ticks.appendChild(el('span')); }
        wrap.appendChild(ticks);
      }
      row.appendChild(wrap);
      row.appendChild(nudge(1, 'plus'));
      box.appendChild(row);
      var ends = el('div', 'calc-ends');
      ends.appendChild(el('span', null, fmt(r.min)));
      ends.appendChild(el('span', null, fmt(r.max)));
      box.appendChild(ends);
      return;
    }
    /* back: static scale with the tolerance band, the right value and your pick */
    var ok = pick !== null && within(pick, a.tolerance);
    verdictOne(box, pick !== null, ok);
    var bar = el('div', 'calc-bar');
    var band = el('span', 'calc-band');
    band.style.left = pct(a.value - a.tolerance) + '%';
    band.style.width = Math.max(0.8, pct(a.value + a.tolerance) - pct(a.value - a.tolerance)) + '%';
    bar.appendChild(band);
    var pa = el('span', 'calc-pin ans'); pa.style.left = pct(a.value) + '%'; bar.appendChild(pa);
    if (pick !== null) {
      var pp = el('span', 'calc-pin ' + (ok ? 'ans' : 'wrong')); pp.style.left = pct(pick) + '%'; bar.appendChild(pp);
    }
    var o = el('div', 'opt'), ot = el('span', 'otext');
    o.appendChild(el('span', 'key', 'You'));
    showRead(pick);
    ot.appendChild(read);
    o.appendChild(ot);
    if (pick === null) { /* unanswered: no verdict on this row */ }
    else if (ok) { grade(o, 'ok', 'check'); }
    else { grade(o, 'bad', 'x'); }
    box.appendChild(o);
    box.appendChild(bar);
    var ends2 = el('div', 'calc-ends');
    ends2.appendChild(el('span', null, fmt(r.min)));
    ends2.appendChild(el('span', null, fmt(r.max)));
    box.appendChild(ends2);
    if (!ok) {
      var o2 = el('div', 'opt ok'), t2 = el('span', 'otext');
      o2.appendChild(el('span', 'key', 'Ans'));
      t2.appendChild(el('span', 'calc-val', fmt(a.value)));
      t2.appendChild(el('span', 'calc-unit', ' ' + a.unit));
      if (a.tolerance > 0) { t2.appendChild(el('span', 'note', 'Accepted within ± ' + fmt(a.tolerance) + ' ' + a.unit)); }
      o2.appendChild(t2);
      o2.appendChild(icon('check', 'Correct', 'mark', 20));
      box.appendChild(o2);
      if (pick !== null) {
        var ce = null, near = Math.max(a.tolerance, r.step / 2) + 1e-9;
        (item.common_errors || []).forEach(function (c) {
          if (Math.abs(pick - c.value) <= near && (ce === null || Math.abs(pick - c.value) < Math.abs(pick - ce.value))) { ce = c; }
        });
        if (ce) { box.appendChild(rel('div', 'calc-ce', 'Your value matches a common slip (' + fmt(ce.value) + ' ' + a.unit + '): ' + ce.explanation)); }
      }
    } else {
      var tt = a.tolerance > 0 ? ' Right answer ' + fmt(a.value) + ' ' + a.unit + ', accepted within ± ' + fmt(a.tolerance) + '.' : '';
      if (tt) { box.appendChild(el('div', 'hint', tt.replace(/^ /, ''))); }
    }
  }


  /* ---------- audio: optional `audio` on any exercise ----------
     File: "audio": "<full Anki media name>" -> <audio> element behind a big Play button.
     Generated: "audio": {notes: [[0],[4]], root: "A4" | {min, max}, timbre, instrument, dur, gap, unmute} -> WebAudio synth,
     or real samples when `instrument` is set (see the sampler below).
     The random root / timbre live in the stored state (st.au), so the back replays what the front played. */
  var SILENT_MP3 = 'data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAyAAAAAAAAAAAAAAD/83DAAAAAAAAAAAAASW5mbwAAAA8AAAAWAAAFNAAsLCwsNzc3NzdBQUFBS0tLS0tVVVVVX19fX19paWlpc3Nzc3N9fX19h4eHh4eRkZGRm5ubm5ulpaWlpa+vr6+5ubm5ucPDw8PNzc3NzdfX19fh4eHh4evr6+v19fX19f////8AAAAATGF2YzYzLjEuAAAAAAAAAAAAAAAAJAQvAAAAAAAABTTYnjsmAAAAAAAAAAAAAAAAAP/zIMQAAAADSAAAAABMQU1FNC4wVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVX/8yLEJwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVf/zIMRPAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVVX/8yDEdgAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVV//MgxJ0AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVf/zIsTEAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVVV//MgxNgAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVf/zIMTYAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVX/8yDE2AAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVV//MixNcAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVVX/8yDE2AAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVVV//MgxNgAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVf/zIMTYAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVX/8yLE1wAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVf/zIMTYAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVVX/8yDE2AAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVV//MgxNgAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zIsTXAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MgxNgAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zIMTYAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yDE2AAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MixNcAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var TIMBRES = ['piano', 'organ', 'strings', 'pluck', 'sine'];
  var INSTRUMENTS = ['piano', 'nylon', 'strings', 'epiano', 'organ'];   /* sampled instruments (media _music_smp_<inst>_<note>.mp3) */
  var INST_TIMBRE = { piano: 'piano', nylon: 'pluck', strings: 'strings', epiano: 'piano', organ: 'organ' };   /* oscillator fallback */
  function isGen(item) { return !!item && !!item.audio && typeof item.audio === 'object'; }
  function midi(name) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(String(name));
    return m ? 12 * (parseInt(m[3], 10) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : 60;
  }
  /* uses rand(): seeded while newState builds a review, Math.random otherwise */
  function audioChoice(item) {
    if (!isGen(item)) { return null; }
    var a = item.audio, lo = 0, hi = 0, r, i, j;
    if (a.staff) {
      var tb0 = a.timbre || 'piano', au0 = { root: 0, timbre: tb0 === 'random' ? TIMBRES[Math.floor(rand() * TIMBRES.length)] : tb0 };
      if (a.instrument) { au0.inst = a.instrument === 'random' ? INSTRUMENTS[Math.floor(rand() * INSTRUMENTS.length)] : a.instrument; }
      return au0;
    }
    for (i = 0; i < a.notes.length; i++) { for (j = 0; j < a.notes[i].length; j++) {
      lo = Math.min(lo, a.notes[i][j]); hi = Math.max(hi, a.notes[i][j]); } }
    if (typeof a.root === 'string') { r = midi(a.root); }
    else {   /* root in min..max with every sounding note inside C2..C7 (MIDI 36..96) */
      var mn = Math.max(midi(a.root.min), 36 - lo), mx = Math.min(midi(a.root.max), 96 - hi);
      if (mx < mn) { mx = mn; }
      r = mn + Math.floor(rand() * (mx - mn + 1));
    }
    var tb = a.timbre || 'piano';
    if (tb === 'random') { tb = TIMBRES[Math.floor(rand() * TIMBRES.length)]; }
    var au = { root: r, timbre: tb };
    /* drawn last, so decks without `instrument` keep their exact seeded roots and timbres */
    if (a.instrument) { au.inst = a.instrument === 'random' ? INSTRUMENTS[Math.floor(rand() * INSTRUMENTS.length)] : a.instrument; }
    return au;
  }
  /* force: drop the cached context (iOS leaves it "interrupted" after a call, alarm, lock or app switch, and it then stays silent
     for good) and make a new one; only call it from inside a tap, where iOS lets a context start. */
  function audioCtx(force) {
    if (force && window.__mcatAC) { try { window.__mcatAC.close(); } catch (e) {} window.__mcatAC = null; }
    if (window.__mcatAC) { return window.__mcatAC; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) { return null; }
    try { window.__mcatAC = new C(); } catch (e) { return null; }
    return window.__mcatAC;
  }
  /* iOS mutes WebAudio under the hardware silent switch unless the page holds a "playback" audio session:
     playing an <audio> element (silent, looped while the sound runs) inside the tap gets it. */
  function unmuteIOS() {
    try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; } } catch (e) {}
    try {
      var a = window.__mcatSilent;
      if (!a) {
        a = document.createElement('audio');
        a.setAttribute('playsinline', ''); a.setAttribute('webkit-playsinline', '');
        a.loop = true; a.src = SILENT_MP3;
        window.__mcatSilent = a;
      }
      var p = a.play();
      if (p && p.catch) { p.catch(function () {}); }
    } catch (e) {}
  }
  function stopSilent() { try { if (window.__mcatSilent) { window.__mcatSilent.pause(); } } catch (e) {} }
  /* One audio controller per page (on window: the front's and back's scripts share a webview on desktop, and each run of this
     script starts by silencing the one before it). cur = the button's state {key, ico, name, playing}; nodes / masters /
     files = what is sounding. addAudio only draws the button from cur, so a re-render keeps Stop. */
  var AU = window.__mcatAU || (window.__mcatAU = { cur: null, nodes: [], masters: [], files: {}, timer: null });
  if (!AU.pick || AU.pickFor !== concept) { AU.pick = {}; AU.pickFor = concept; }   /* voice picks last for one card (front + back), then reset */
  function stopSound() {
    var ac = window.__mcatAC, t = ac ? ac.currentTime : 0, k;
    clearTimeout(AU.timer); AU.timer = null;
    AU.masters.forEach(function (m) { try { m.gain.cancelScheduledValues(t); m.gain.setTargetAtTime(0, t, 0.015); } catch (e) {} });
    AU.nodes.forEach(function (n) { try { n.stop(t + 0.08); } catch (e) {} });
    for (k in AU.files) { if (Object.prototype.hasOwnProperty.call(AU.files, k)) { try { AU.files[k].pause(); } catch (e) {} } }
    AU.nodes = []; AU.masters = [];
    stopSilent();
  }
  /* Audio controls are Lucide icons only: play, square (stop, while playing), turtle (slower: the same clip at SLOW_RATE),
     headphones for Listen. The name lives in aria-label / title; a failed clip shows triangle-alert until the next press. */
  var SLOW_ICO = 'slow', SLOW_RATE = 0.75;
  var HEADPHONES = 'listen';
  function setIco(ico, name) { ico.setAttribute('data-ico', name); ico.innerHTML = svg(name, 22); }
  function paintAudio(c) {
    var b = c.ico && c.ico.parentNode, name = c.playing ? 'Stop' : (c.failed ? 'Cannot play' : (c.name || 'Play'));
    if (c.ico) { setIco(c.ico, c.playing ? 'stop' : (c.failed ? 'alert' : (c.idle || 'play'))); }   /* idle: the button's resting icon */
    if (b) { b.setAttribute('aria-label', name); b.setAttribute('title', name); }
  }
  function finAudio(c, text) {   /* the sound ended (or failed): back to a Play button, if this is still the current sound */
    if (AU.cur !== c || !c.playing) { return; }
    c.playing = false; if (text) { c.failed = true; }
    AU.nodes = []; AU.masters = []; paintAudio(c); stopSilent();
  }
  function haltAudio() {   /* stop whatever plays and put its button back */
    stopSound();
    var c = AU.cur;
    if (c && c.playing) { c.playing = false; paintAudio(c); }
  }
  stopSound();   /* a new page or side: nothing from the one before keeps sounding */
  /* what cards/sound.js uses, so that its animations share the context, the samples and the one-sound-at-a-time rule */
  window.__mcatSound = { AU: AU, ctx: audioCtx, unmute: unmuteIOS, halt: haltAudio, voice: voice, load: smpLoad, near: smpMidi, sample: smpName };
  AU.files = {}; AU.cur = null;
  if (!window.__mcatAUBound && window.addEventListener) { window.__mcatAUBound = true; window.addEventListener('pagehide', stopSound, false); }
  function voice(ac, out, f, t, d, tb) {
    function osc(type, freq, det) {
      var o = ac.createOscillator(); o.type = type; o.frequency.value = freq; if (det) { o.detune.value = det; }
      return o;
    }
    function env(g, peak, att, end, kind) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + att);
      if (kind === 'decay') { g.gain.exponentialRampToValueAtTime(0.0008, t + end); }
      else { g.gain.setValueAtTime(peak, t + Math.max(att, end - 0.12)); g.gain.exponentialRampToValueAtTime(0.0008, t + end); }
    }
    var g = ac.createGain(), stop = t + d + 0.25, nodes = [], i, o, gp, filt;
    if (tb === 'piano') {
      var amps = [1, 0.45, 0.22, 0.12, 0.06];
      for (i = 0; i < amps.length; i++) {
        o = osc(i ? 'sine' : 'triangle', f * (i + 1)); gp = ac.createGain(); gp.gain.value = amps[i] * (f * (i + 1) < 9000 ? 1 : 0);
        o.connect(gp); gp.connect(g); nodes.push(o);
      }
      env(g, 0.34, 0.006, d + 0.2, 'decay');
    } else if (tb === 'organ') {
      var ho = [1, 2, 3, 4, 6];
      for (i = 0; i < ho.length; i++) {
        o = osc('sine', f * ho[i]); gp = ac.createGain(); gp.gain.value = 0.5 / ho[i];
        o.connect(gp); gp.connect(g); nodes.push(o);
      }
      env(g, 0.3, 0.025, d + 0.1, 'hold');
    } else if (tb === 'strings') {
      filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = Math.min(2200, f * 6);
      for (i = -1; i <= 1; i += 2) { o = osc('sawtooth', f, i * 7); o.connect(filt); nodes.push(o); }
      filt.connect(g);
      env(g, 0.2, 0.16, d + 0.2, 'hold');
    } else if (tb === 'pluck') {
      filt = ac.createBiquadFilter(); filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(7000, f * 14), t); filt.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + 0.5);
      o = osc('sawtooth', f); o.connect(filt); filt.connect(g); nodes.push(o);
      env(g, 0.4, 0.003, d * 0.8 + 0.15, 'decay');
    } else {
      o = osc('sine', f); o.connect(g); nodes.push(o);
      env(g, 0.4, 0.012, d + 0.05, 'hold');
    }
    g.connect(out);
    nodes.forEach(function (n) { n.start(t); n.stop(stop); AU.nodes.push(n); });
  }
  /* returns the playing time in seconds */
  function synth(ac, a, au) {
    var dur = typeof a.dur === 'number' ? a.dur : 0.9, gap = typeof a.gap === 'number' ? a.gap : 0.15;
    var t = ac.currentTime + 0.06, t0 = t, master = ac.createGain();
    master.gain.value = 0.8; master.connect(ac.destination); AU.masters.push(master);
    a.notes.forEach(function (ev, i) {
      var out = ac.createGain(); out.gain.value = 1 / Math.sqrt(ev.length); out.connect(master);
      ev.forEach(function (off) { voice(ac, out, 440 * Math.pow(2, (au.root + off - 69) / 12), t, dur, au.timbre); });
      t += dur + gap + (a.pause_after === i + 1 ? 0.65 : 0);
    });
    return t - t0 + 0.3;
  }
  /* ---------- sampler: audio.instrument ----------
     Real instrument samples (one every 3 semitones, C2..C7) played at playbackRate 2^(d/12) from the nearest one.
     Buffers are fetched + decoded as soon as the card renders (OfflineAudioContext: no gesture needed) and cached per page
     in window.__mcatSmp; the AudioContext itself is still created and resumed inside the tap. If a sample is missing,
     fails to decode or is not ready within SMP_WAIT ms, the oscillator synth plays instead (closest timbre). */
  var SMP_WAIT = 1500, SMP_LETTER = { 0: 'C', 3: 'Ds', 6: 'Fs', 9: 'A' };
  function smpMidi(m) {   /* nearest sample midi for m, or null when it is more than 1.5 semitones away */
    var s = 36 + 3 * Math.round((m - 36) / 3);
    s = Math.max(36, Math.min(96, s));
    return Math.abs(m - s) <= 1.5 ? s : null;
  }
  function smpName(inst, sm) { return '_music_smp_' + inst + '_' + SMP_LETTER[sm % 12] + (Math.floor(sm / 12) - 1) + '.mp3'; }
  function smpNeeded(inst, play, root) {   /* distinct sample media names of one sound */
    var out = {};
    play.notes.forEach(function (ev) { ev.forEach(function (off) {
      var sm = smpMidi(root + off); if (sm !== null) { out[smpName(inst, sm)] = 1; } }); });
    return Object.keys(out);
  }
  function smpCache() { return window.__mcatSmp || (window.__mcatSmp = {}); }
  function smpLoad(name, ac) {   /* Promise<AudioBuffer>, cached (a failure is dropped so the next load retries) */
    var c = smpCache();
    if (c[name]) { return c[name]; }
    c[name] = new Promise(function (resolve, reject) {
      var url = (window.__mcatMedia && window.__mcatMedia[name]) || name;
      fetch(url).then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.arrayBuffer(); }).then(function (ab) {
        var dc = ac;
        if (!dc) {
          var O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
          if (O) { try { dc = new O(1, 1, 44100); } catch (e) { dc = null; } }
        }
        if (!dc) { throw new Error('no decoder'); }
        return new Promise(function (ok, bad) { var p = dc.decodeAudioData(ab, ok, bad); if (p && p.then) { p.then(ok, bad); } });
      }).then(function (buf) { try { buf._src = name; } catch (e) {} resolve(buf); }, reject);
    });
    c[name].catch(function () { delete c[name]; });   /* failed: the next load retries */
    return c[name];
  }
  function smpPreload(item, st) {
    try {
      var sp = playSpec(item, st);
      if (!sp.au.inst || typeof fetch !== 'function') { return; }
      smpNeeded(sp.au.inst, sp.play, sp.au.root).forEach(function (n) { smpLoad(n, null).catch(function () {}); });
    } catch (e) {}
  }
  /* all buffers of one sound, or a rejection (missing sample, decode error, or the timeout) */
  function smpBuffers(inst, play, root, ac) {
    var names = smpNeeded(inst, play, root), all = Promise.all(names.map(function (n) { return smpLoad(n, null).catch(function () { return smpLoad(n, ac); }); }));
    var timer, to = new Promise(function (res, rej) { timer = setTimeout(function () { rej(new Error('timeout')); }, SMP_WAIT); });
    return Promise.race([all, to]).then(function (bufs) { clearTimeout(timer); var m = {}; bufs.forEach(function (b, i) { m[names[i]] = b; }); return m; },
      function (e) { clearTimeout(timer); throw e; });
  }
  /* returns the playing time in seconds; notes without a sample within 1.5 semitones use the oscillator voice */
  function sampler(ac, a, au, bufs) {
    var dur = typeof a.dur === 'number' ? a.dur : 0.9, gap = typeof a.gap === 'number' ? a.gap : 0.15, REL = 0.12;
    var t = ac.currentTime + 0.06, t0 = t, master = ac.createGain();
    master.gain.value = 0.8; master.connect(ac.destination); AU.masters.push(master);
    a.notes.forEach(function (ev, i) {
      var out = ac.createGain(); out.gain.value = 1 / Math.sqrt(ev.length); out.connect(master);
      ev.forEach(function (off) {
        var m = au.root + off, sm = smpMidi(m), buf = sm === null ? null : bufs[smpName(au.inst, sm)];
        if (!buf) { voice(ac, out, 440 * Math.pow(2, (m - 69) / 12), t, dur, au.timbre); return; }
        var src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = buf; src.playbackRate.value = Math.pow(2, (m - sm) / 12);
        g.gain.setValueAtTime(1, t); g.gain.setValueAtTime(1, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + REL);
        src.connect(g); g.connect(out);
        src.start(t); src.stop(t + dur + REL + 0.02); AU.nodes.push(src);
      });
      t += dur + gap + (a.pause_after === i + 1 ? 0.65 : 0);
    });
    return t - t0 + 0.3;
  }
  /* what one showing plays: the audio spec (notes as offsets) and its chosen root / timbre / instrument */
  function playSpec(item, st) {
    var a = item.audio, au = st && st.au ? st.au : audioChoice(item), play = a;
    if (a.staff) {   /* play what the staff shows: notes from the drawn pitches, root = the lowest */
      var sa = staffAudio(item, st);
      play = { notes: sa.notes, dur: a.dur, gap: a.gap }; au = { root: sa.root, timbre: au.timbre, inst: au.inst };
    }
    if (a.instrument && !au.inst) { au = { root: au.root, timbre: au.timbre, inst: a.instrument === 'random' ? 'piano' : a.instrument }; }
    if (au.inst && !(a.timbre && a.timbre !== 'random')) { au = { root: au.root, timbre: INST_TIMBRE[au.inst] || 'piano', inst: au.inst }; }
    return { play: play, au: au };
  }
  /* the audio button (wrap > btn > icon), shared by exercises, lessons and Listen; icon only, the name is aria-label / title */
  function playButton(name, icon) {
    var wrap = el('div', 'audio'), btn = el('div', 'playbtn'), ico = el('span', 'playico');
    setIco(ico, icon || 'play'); btn.appendChild(ico);
    btn.setAttribute('aria-label', name || 'Play'); btn.setAttribute('title', name || 'Play');
    return { wrap: wrap, btn: btn };
  }
  /* alternates: a clip field may be "a.mp3|b.mp3" (language decks: the same sentence in two voices). One alternate is picked at
     random per page (kept in AU.pick[key], so a re-render and Slower agree); a plain single file name is returned unchanged. */
  function pickAlt(key, src) {
    var a = String(src).split('|'), i = AU.pick[key];
    if (a.length < 2) { return src; }
    if (typeof i !== 'number' || i >= a.length) { i = AU.pick[key] = Math.floor(Math.random() * a.length); }
    return a[i];
  }
  /* playback speed of a file clip; the pitch is kept (Slower = the same clip at SLOW_RATE) */
  function fileRate(a, r) {
    try { a.defaultPlaybackRate = r; a.playbackRate = r; a.preservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
  }
  /* a file sound: an <audio> element inside wrap */
  function fileAudio(wrap, src) {
    var a = document.createElement('audio'); a.preload = 'auto'; a.setAttribute('playsinline', '');
    a.setAttribute('src', src);
    wrap.appendChild(a);
    return a;
  }
  /* lesson sounds: lesson.py writes <span class="lplay" data-snd="<media name>">; each becomes a Play button.
     Called on the lesson shown before the first exercise and on the back's Lesson panel (fronts keep the raw HTML). */
  function wireLessonAudio(scope) {
    if (!scope) { return; }
    wireLessonSpeech(scope);   /* Listen mode */
    var spots = scope.querySelectorAll('.lplay[data-snd]'), i;
    for (i = 0; i < spots.length; i++) { wireOne(spots[i]); }
  }
  function wireOne(spot) {
    if (spot.getAttribute('data-wired')) { return; }
    spot.setAttribute('data-wired', '1');
    var src = pickAlt('l:' + spot.getAttribute('data-snd'), spot.getAttribute('data-snd'));
    var pb = playButton('Play'), a = fileAudio(pb.wrap, src), key = 'l:' + src;
    AU.files[key] = a;   /* the one audio controller: Stop while it plays, one sound at a time */
    tap(pb.btn, function () {
      var prev = AU.cur;
      if (prev && prev.playing) { haltAudio(); if (prev.key === key) { return; } }
      var c = AU.cur = { key: key, ico: pb.btn.firstChild, name: 'Play', playing: true };
      paintAudio(c);
      try { a.currentTime = 0; } catch (e) {}
      fileRate(a, 1);
      a.onended = function () { finAudio(c); };
      var p = a.play(); if (p && p.catch) { p.catch(function () { finAudio(c, 'Cannot play'); }); }
    });
    pb.wrap.appendChild(pb.btn);
    if (spot.getAttribute('data-slow')) { slowButton(pb.wrap, a, key + ':slow'); }
    spot.appendChild(pb.wrap);
  }
  /* the second button "Slower" next to a file Play button (decks that set `listen.slow` / lesson `data-slow`): the SAME clip (the
     Play button's <audio>, hence the same picked alternate) at SLOW_RATE with the pitch kept; its own key, so only one sound plays
     at a time and a re-render keeps Stop */
  function slowButton(wrap, a, key) {
    var pb = playButton('Play slower', SLOW_ICO), c0 = AU.cur && AU.cur.key === key ? AU.cur : null;
    if (c0) { c0.ico = pb.btn.firstChild; c0.idle = SLOW_ICO; paintAudio(c0); }
    if (a.parentNode !== wrap) { wrap.appendChild(a); }
    tap(pb.btn, function () {
      var prev = AU.cur;
      if (prev && prev.playing) { haltAudio(); if (prev.key === key) { return; } }
      var c = AU.cur = { key: key, ico: pb.btn.firstChild, idle: SLOW_ICO, name: 'Play slower', playing: true };
      paintAudio(c);
      try { a.currentTime = 0; } catch (e) {}
      fileRate(a, SLOW_RATE);
      a.onended = function () { finAudio(c); };
      var p = a.play(); if (p && p.catch) { p.catch(function () { finAudio(c, 'Cannot play'); }); }
    });
    wrap.appendChild(pb.btn);
    if (wrap.className.indexOf('has-slow') < 0) { wrap.className += ' has-slow'; }
  }
  /* `answer_audio` (back only): played through the same code as `audio`, on a copy of the item whose `audio` is the answer.
     It keeps the front's random root, timbre and instrument when the front plays a generated sound from offsets (the answer
     is then in the same key); otherwise it has its own fixed choice (the build requires a fixed root, no "random"). */
  function answerItem(item) {
    var o = {}, k;
    for (k in item) { if (Object.prototype.hasOwnProperty.call(item, k)) { o[k] = item[k]; } }
    o.audio = item.answer_audio;
    return o;
  }
  function answerState(item, st) {
    var a = item.answer_audio, k, s = {};
    if (typeof a !== 'object' || (isGen(item) && !item.audio.staff && !a.staff && st && st.au)) { return st; }
    for (k in st) { if (Object.prototype.hasOwnProperty.call(st, k)) { s[k] = st[k]; } }
    s.au = audioChoice(answerItem(item));
    return s;
  }
  /* the Play button, placed under the question (or, with atEnd, at the end of the box so far); `tap` keeps AnkiMobile
     from reading it as "show answer" */
  function addAudio(box, item, st, label, atEnd) {
    if (!item.audio) { return; }
    var a = item.audio, gen = isGen(item), name = label || 'Play', pb = playButton(name), wrap = pb.wrap, btn = pb.btn;
    var slow = !gen && typeof a === 'string' && !!(item.listen && item.listen.slow);   /* language decks: Pre_A1-A2 */
    if (!gen && typeof a === 'string') { a = pickAlt((atEnd ? 'a:' : 'q:') + item.id, a); }
    var key = (atEnd ? 'a:' : 'q:') + item.id, c0 = AU.cur && AU.cur.key === key ? AU.cur : null;
    if (c0) { c0.ico = btn.firstChild; paintAudio(c0); }   /* a re-render: same sound, same button state */
    if (atEnd) { wrap.className += ' answer-audio'; }
    var el2 = null;
    if (!gen) { el2 = AU.files[key] || (AU.files[key] = fileAudio(wrap, a)); if (el2.parentNode !== wrap) { wrap.appendChild(el2); } }
    else if (a.instrument) { smpPreload(item, st); }
    function fin(c, text) { finAudio(c, text); }
    tap(btn, function () {
      var prev = AU.cur;
      if (prev && prev.playing) { haltAudio(); if (prev.key === key) { return; } }   /* a second press stops, never layers */
      var c = AU.cur = { key: key, ico: btn.firstChild, name: name, playing: true };
      paintAudio(c);
      if (!gen) {
        try { el2.currentTime = 0; } catch (e) {}
        fileRate(el2, 1);
        el2.onended = function () { fin(c); };
        var p = el2.play(); if (p && p.catch) { p.catch(function () { fin(c, 'Cannot play'); }); }
        return;
      }
      var unmute = a.unmute !== false;
      if (unmute) { unmuteIOS(); }
      var ac = audioCtx();
      if (!ac) { fin(c, 'No WebAudio'); return; }
      if (ac.state !== 'running' && ac.state !== 'suspended') { ac = audioCtx(true) || ac; }   /* "interrupted" (iOS) or "closed": start over */
      var sp = playSpec(item, st), play = sp.play, au = sp.au;
      window.__mcatPlayed = { notes: play.notes, root: au.root, timbre: au.timbre, inst: au.inst || null };   /* for tests */
      function run(bufs) {
        if (AU.cur !== c || !c.playing) { return; }   /* stopped while the samples loaded */
        try {
          var secs = bufs ? sampler(ac, play, au, bufs) : synth(ac, play, au);
          AU.timer = setTimeout(function () { fin(c); }, secs * 1000);
        } catch (e) { window.__audioErr = String(e); stopSound(); fin(c, 'Cannot play'); }
      }
      /* Wait until the context is really running. A resume() that never settles or leaves it muted (iOS after an interruption)
         used to leave the button on Stop with no sound for good; now it gets one fresh context, and then plays regardless. */
      function resumed(cb, retried) {
        var done = false, t = null;
        function end(ok) {
          if (done) { return; }
          done = true; clearTimeout(t);
          if (ok || retried) { cb(); return; }
          ac = audioCtx(true);
          if (!ac) { fin(c, 'No WebAudio'); return; }
          resumed(cb, true);
        }
        try {
          if (ac.state === 'running') { end(true); return; }
          t = setTimeout(function () { end(ac.state === 'running'); }, 600);
          var r = ac.resume();
          if (r && r.then) { r.then(function () { end(ac.state === 'running'); }, function () { end(false); }); }
        } catch (e) { end(false); }
      }
      if (au.inst && typeof fetch === 'function' && typeof Promise === 'function') {
        var started = new Promise(function (res) { resumed(res); });
        Promise.all([started, smpBuffers(au.inst, play, au.root, ac).then(null, function (e) { window.__smpErr = String(e); return null; })])
          .then(function (r) { run(r[1]); });
      } else { resumed(function () { run(null); }); }
    });
    wrap.appendChild(btn);
    if (slow) { slowButton(wrap, el2, key + ':slow'); }
    if (atEnd) { box.appendChild(wrap); return; }
    var kids = box.childNodes, i, at = null;
    for (i = 0; i < kids.length; i++) {
      if (/(^|\s)q(\s|$)/.test(kids[i].className || '')) { at = kids[i]; break; }
    }
    if (!at) { for (i = 0; i < kids.length; i++) { if (/(^|\s)head(\s|$)/.test(kids[i].className || '')) { at = kids[i]; break; } } }
    if (at && at.nextSibling) { box.insertBefore(wrap, at.nextSibling); } else { box.appendChild(wrap); }
  }

  /* ---------- staff notation: optional `staff` on any exercise (VexFlow, bundled as media _music_vexflow.js) ----------
     Fixed: "staff": {clef, key, time, measures: [[...]]} (spec format: music/notationkit.py), drawn as given.
     Generated: "staff": {clef, key, random: {min, max, count, accidentals, dur}} -> random pitches per review, kept in the
     review state (st.sf) with the same seed as the option order, so front = back and Undo shows the same note.
     name_note: a staff generator + generated options (the note name and 3 traps), the key computed from the drawn note. */
  var STAFF_JS = '_music_vexflow.js';
  var L7 = 'CDEFGAB';
  var STEP7 = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  var KEYSIG = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7,
    Am: 0, Em: 1, Bm: 2, 'F#m': 3, 'C#m': 4, 'G#m': 5, 'D#m': 6, 'A#m': 7, Dm: -1, Gm: -2, Cm: -3, Fm: -4, Bbm: -5, Ebm: -6, Abm: -7 };
  var SHARPS = 'FCGDAEB', FLATS = 'BEADGCF';
  var BOTTOMPOS = { treble: 4 * 7 + 2, 'treble-8vb': 4 * 7 + 2, 'treble-8va': 4 * 7 + 2, bass: 2 * 7 + 4, alto: 3 * 7 + 3, tenor: 3 * 7 + 1, percussion: 4 * 7 + 2 };
  function isRandStaff(item) { return !!item && !!item.staff && !!item.staff.random; }
  function posOf(name) { var m = /^([A-G])(##|bb|#|b|n)?(-?\d)$/.exec(name); return m ? parseInt(m[3], 10) * 7 + STEP7[m[1]] : 0; }
  function accSym(a) { return a === '#' ? '♯' : a === 'b' ? '♭' : ''; }
  function keyAccs(key) {   /* letter -> '#' | 'b' | '' of a key signature */
    var n = KEYSIG[key] || 0, o = {}, i;
    for (i = 0; i < 7; i++) { o[L7.charAt(i)] = ''; }
    for (i = 0; i < Math.abs(n); i++) { o[(n > 0 ? SHARPS : FLATS).charAt(i)] = n > 0 ? '#' : 'b'; }
    return o;
  }
  function spell(pos, acc) { return L7.charAt(((pos % 7) + 7) % 7) + acc + Math.floor(pos / 7); }
  function validSpelling(letter, acc) { return !((acc === '#' && (letter === 'E' || letter === 'B')) || (acc === 'b' && (letter === 'C' || letter === 'F'))); }
  function posDesc(i) {   /* where a note sits, i = diatonic steps above the bottom line */
    var lines = ['the bottom line', 'the second line', 'the middle line', 'the fourth line', 'the top line'], k;
    if (i >= 0 && i <= 8) { return i % 2 === 0 ? lines[i / 2] : 'the space between lines ' + ((i + 1) / 2) + ' and ' + ((i + 1) / 2 + 1); }
    if (i === -1) { return 'the space just below the staff'; }
    if (i < 0) { k = -i; return k % 2 === 0 ? 'ledger line ' + (k / 2) + ' below the staff' : 'the space below ledger line ' + ((k - 1) / 2); }
    if (i === 9) { return 'the space just above the staff'; }
    k = i - 8; return k % 2 === 0 ? 'ledger line ' + (k / 2) + ' above the staff' : 'the space above ledger line ' + ((k - 1) / 2);
  }
  /* uses rand(): seeded while newState builds a review */
  function staffChoice(item) {
    if (!isRandStaff(item)) { return null; }
    var s = item.staff, r = s.random, clef = s.clef || 'treble', ks = keyAccs(s.key || 'C');
    var lo = posOf(r.min), hi = posOf(r.max), count = r.count || 1, withAcc = !!r.accidentals;
    var pitches = [], tries = 0, p, letter, acc, name;
    while (pitches.length < count) {
      p = lo + Math.floor(rand() * (hi - lo + 1)); letter = L7.charAt(p % 7);
      acc = withAcc ? ['', '', '#', 'b'][Math.floor(rand() * 4)] : ks[letter];
      if (withAcc && !validSpelling(letter, acc)) { acc = ''; }
      name = spell(p, acc);
      if (pitches.indexOf(name) >= 0 && count <= hi - lo + 1 && tries++ < 60) { continue; }
      pitches.push(name);
    }
    var sf = { pitches: pitches };
    if (item.type === 'name_note') { nameNoteOptions(item, sf, clef, ks, withAcc); }
    return sf;
  }
  function nameNoteOptions(item, sf, clef, ks, withAcc) {
    var oct = item.octave !== false, cp = posOf(sf.pitches[0]), cm = /^([A-G])(##|bb|#|b|n)?/.exec(sf.pitches[0]), cacc = cm[2] || '';
    var otherClef = clef === 'bass' || clef === 'tenor' ? 'treble' : 'bass';
    function label(pos, acc) { return L7.charAt(((pos % 7) + 7) % 7) + accSym(acc) + (oct ? Math.floor(pos / 7) : ''); }
    function accFor(pos) { return withAcc ? cacc : ks[L7.charAt(((pos % 7) + 7) % 7)]; }
    var out = [label(cp, cacc)], traps = [null], seen = {};
    seen[out[0]] = 1;
    function add(pos, trap) {
      var acc = accFor(pos), t;
      if (out.length >= 4 || pos === cp || !validSpelling(L7.charAt(((pos % 7) + 7) % 7), acc)) { return; }
      t = label(pos, acc);
      if (seen[t]) { return; }
      seen[t] = 1; out.push(t); traps.push(trap);
    }
    var dir = rand() < 0.5 ? 1 : -1, other = cp - BOTTOMPOS[clef] + BOTTOMPOS[otherClef];
    add(cp + 2 * dir, 'a third off');
    add(other, 'read in the other clef');
    add(cp - dir, 'a step off');
    add(cp - 2 * dir, 'a third off');
    add(cp + dir, 'a step off');
    var d;
    for (d = 3; out.length < 4 && d < 12; d++) { add(cp + d, 'a neighbouring note'); add(cp - d, 'a neighbouring note'); }
    sf.opts = out; sf.traps = traps;
    var idx = cp - BOTTOMPOS[clef], nm = out[0];
    sf.why = 'In the ' + clef.replace('-8vb', '').replace('-8va', '') + ' clef this note sits on ' + posDesc(idx) + ': ' + nm + '.';
  }
  function rNameNote(box, item, st) {
    var sf = st.sf;
    rChoice(box, item, st, { texts: sf.opts, key: 0, traps: sf.traps, badNote: 'Your answer', okNote: mineNote });
  }
  /* the spec core.js hands to MusicStaff.render */
  function staffSpec(item, st) {
    var s = item.staff;
    if (!s.random) { return s; }
    var pitches = st.sf.pitches, dur = s.random.dur || (pitches.length === 1 ? 'w' : 'q');
    var notes = pitches.map(function (p, i) {
      var lab = back && item.type === 'name_note' && st.sf.opts ? '@' + st.sf.opts[0] : '';
      return p + '/' + dur + (i === 0 ? lab : '');
    });
    return { clef: s.clef || 'treble', key: s.key || 'C', time: s.time, measures: [notes], width: s.width || 240, scale: s.scale,
      reserve_label: item.type === 'name_note' };   /* same height on front and back */
  }
  /* pitches of the staff for `audio.staff`: events of semitone offsets from the lowest pitch */
  function staffAudio(item, st) {
    var names = [], harm = item.audio.staff === 'harmonic', evs = [], lowest = 1e9, i;
    function addTok(t) {
      var ks = [];
      if (typeof t === 'string') { var m = /^(.+?)\//.exec(t); if (m && m[1] !== 'r') { ks = m[1].split('+'); } }
      else if (t && t.triplet) { t.triplet.forEach(addTok); return; }
      else if (t && t.tuplet) { t.tuplet.forEach(addTok); return; }
      else if (t && !t.rest) { ks = t.keys || (t.key ? [t.key] : []); }
      if (ks.length) { evs.push(ks); }
    }
    if (item.staff.random) { st.sf.pitches.forEach(function (p) { evs.push([p]); }); }
    else {
      var sts = item.staff.staves || [item.staff];
      (sts[0].measures || [sts[0].notes]).forEach(function (m) { m.forEach(addTok); });
    }
    evs = evs.map(function (e) { return e.map(function (n) { return midi(n.replace('n', '')); }); });
    evs.forEach(function (e) { e.forEach(function (x) { lowest = Math.min(lowest, x); }); });
    if (harm) { var all = []; evs.forEach(function (e) { all = all.concat(e); }); evs = [all]; }
    return { root: lowest, notes: evs.map(function (e) { return e.map(function (x) { return x - lowest; }); }) };
  }
  var staffWaiters = null;
  function ensureStaffLib(cb) {
    if (window.MusicStaff && window.Vex) { cb(true); return; }
    if (staffWaiters) { staffWaiters.push(cb); return; }
    staffWaiters = [cb];
    var s = document.createElement('script');
    function flush(ok) { var w = staffWaiters; staffWaiters = null; w.forEach(function (f) { f(ok); }); }
    s.onload = function () { flush(!!(window.MusicStaff && window.Vex)); };
    s.onerror = function () { flush(false); };
    s.src = (window.__mcatMedia && window.__mcatMedia[STAFF_JS]) || STAFF_JS;
    document.head.appendChild(s);
  }
  /* draws one spec into a new .staff wrapper: the shared path of `staff` and `why_staff` */
  function drawStaff(wrap, spec) {
    wrap.style.minHeight = (spec.staves && spec.staves.length > 1 ? 108 * spec.staves.length + 10 : 108) + 'px';   /* the usual drawn height (76-154 with ledger lines), held until the notation file arrives */
    ensureStaffLib(function (ok) {
      if (!ok) { wrap.textContent = 'The notation file (' + STAFF_JS + ') could not be loaded.'; return; }
      try { window.MusicStaff.render(window.Vex.Flow || window.Vex, wrap, spec, { color: 'currentColor', fit: true, maxWidth: 520 }); wrap.style.minHeight = ''; }
      catch (e) { window.__staffErr = String(e); wrap.textContent = 'Notation error: ' + e; }
    });
  }
  function addStaff(box, item, st) {
    if (!item.staff) { return; }
    var wrap = el('div', 'staff');
    var kids = box.childNodes, i, at = null;
    for (i = 0; i < kids.length; i++) { if (/(^|\s)q(\s|$)/.test(kids[i].className || '')) { at = kids[i]; break; } }
    if (!at) { for (i = 0; i < kids.length; i++) { if (/(^|\s)head(\s|$)/.test(kids[i].className || '')) { at = kids[i]; break; } } }
    if (at && at.nextSibling) { box.insertBefore(wrap, at.nextSibling); } else { box.appendChild(wrap); }
    drawStaff(wrap, staffSpec(item, st));
  }
  /* back only: `why_staff` [{caption, staff}] drawn after the why text, each under a small caption */
  function addWhyStaff(box, item) {
    if (!item.why_staff) { return; }
    var group = el('div', 'why-staves');
    item.why_staff.forEach(function (e) {
      var fig = el('div', 'why-staff');
      fig.appendChild(rel('div', 'why-cap', e.caption));
      var wrap = el('div', 'staff');
      fig.appendChild(wrap);
      group.appendChild(fig);
      drawStaff(wrap, e.staff);
    });
    box.appendChild(group);
  }

  var RENDER = { qa: rQa, cloze: rCloze, mcq: rMcq, categorize: rCategorize, match: rMatch, find_error: rFindError,
    multi_select: rMultiSelect, sequence: rSequence, best_worst: rBestWorst,
    calculation: rCalculation, odd_one_out: rOddOneOut, passage: rPassage, missing_step: rMissingStep, name_note: rNameNote };

  /* back: open on the verdict, not the top of a long passage. The anchor gets id="answer" (Anki desktop scrolls to it
     itself); elsewhere scroll only when it starts in the lower half of the screen, and never after the user scrolled. */
  var rendered = false;
  if (!window.__mcatScrollBound && window.addEventListener) {
    window.__mcatScrollBound = true;
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (n) { window.addEventListener(n, function () { window.__mcatUserScrolled = true; }, true); });
  }
  window.__mcatUserScrolled = false;
  function anchorAnswer(box, item) {
    var a = item.scene || item.task ? box.querySelector('.q') : (item.type === 'passage' || item.type === 'missing_step') ? box.querySelector('.q')
      : box.querySelector('.verdict, .opts, .cols, .stages, hr.sep, .opt');
    if (!a) { return; }
    a.id = 'answer';
    function go() {
      if (window.__mcatUserScrolled) { return; }
      var top = a.getBoundingClientRect().top;
      if (top > window.innerHeight * 0.5) { window.scrollTo(0, window.pageYOffset + top - 16); }
    }
    setTimeout(go, 0);
    setTimeout(go, 300);
    Array.prototype.forEach.call(box.querySelectorAll('img'), function (im) { if (!im.complete) { im.addEventListener('load', go); } });
  }


  /* ---------- listen mode: play buttons on every «…» segment, English layer on the back ---------- */
  var LSEL = '.otext, .ctext, .ans, .clabel, .cat, .dstep, .note.answer';   /* text nodes that can hold target-language lines */
  var SEG_ONE = /^\s*«([^«»]+)»\s*$/, SEG_ALL = /«([^«»]+)»/g;
  var lineN = 0;   /* count of lines in this render */
  /* shared: the Play button's <audio>, for the slow button (the same clip at `rate`); returns the <audio> */
  function lineClip(holder, btn, ico, key, src, rate, shared, ekey) {
    /* ekey: registry key of THIS button's own <audio> (lineBtns passes a unique one, so a line that shows twice, in a slot and in
       its used pool row, never shares one element that gets moved between rows); key is the clip's identity (toggle / Stop). */
    var a = shared || AU.files[ekey || key] || (AU.files[ekey || key] = fileAudio(holder, src)), c0 = AU.cur && AU.cur.key === key ? AU.cur : null;
    var idle = ico.getAttribute('data-ico') || 'play', name = btn.getAttribute('aria-label') || 'Play';   /* play, or slow on a slow button */
    if (a.parentNode !== holder) { holder.appendChild(a); }
    if (c0) { c0.ico = ico; c0.idle = idle; c0.name = name; paintAudio(c0); }
    tap(btn, function () {
      var prev = AU.cur;
      if (prev && prev.playing) { haltAudio(); if (prev.key === key) { return; } }   /* one sound at a time; a second press stops */
      var c = AU.cur = { key: key, ico: ico, idle: idle, name: name, playing: true };
      paintAudio(c);
      if (a.getAttribute('src') !== src) { a.setAttribute('src', src); }   /* always this button's own clip */
      try { a.currentTime = 0; } catch (e) {}
      fileRate(a, rate || 1);
      a.onended = function () { finAudio(c); };
      var p = a.play(); if (p && p.catch) { p.catch(function () { finAudio(c, 'Cannot play'); }); }
    });
    return a;
  }
  /* every render rebuilds the rows, so the line <audio> elements of the last render go: stopped, forgotten, and a sound that was
     playing from one of them is reset to a Play button (a removed <audio> is paused by the browser anyway). */
  function dropLineAudio() {
    var k;
    for (k in AU.files) { if (Object.prototype.hasOwnProperty.call(AU.files, k) && k.indexOf('L#') === 0) { try { AU.files[k].pause(); } catch (e) {} delete AU.files[k]; } }
    if (AU.cur && AU.cur.playing && /^L:/.test(AU.cur.key)) { finAudio(AU.cur); }
  }
  function lbt(cls, ico, label) {
    var b = el('span', 'lbt ' + cls);
    if (ico) { var li = el('span', 'lico'); li.setAttribute('data-ico', ico); li.innerHTML = svg(ico, 16); b.appendChild(li); }
    if (label) { b.appendChild(el('span', 'ltx', label)); }
    return b;
  }
  /* the buttons of one segment: play (+ slow). hidden: the text is gone, so the play button carries the number
     (only where the row has no numbered key of its own). Returns a span, or null when the line has nothing to show. */
  function lineBtns(node, text, ln, hidden, num, slow) {
    if (!ln || !ln.a) { return null; }
    var wrap = el('span', 'lbtns' + (hidden ? ' hid' : '')), n = lineN++, src, a, b, key;
    if (ln.a) {
      src = pickAlt('L:' + text, ln.a); key = 'L:' + src;   /* keyed by the clip, not the position: a pick / undo reorders rows and a positional key reused another line's <audio> */
      b = lbt('play' + (hidden ? ' big' : ''), 'play', num ? String(num) : '');
      b.setAttribute('aria-label', 'Play'); b.setAttribute('title', 'Play');
      a = lineClip(wrap, b, b.firstChild, key, src, 1, null, 'L#' + (AU.seq = (AU.seq || 0) + 1));   /* own <audio> per button */
      wrap.appendChild(b);
      if (slow) {
        b = lbt('slow', SLOW_ICO, '');
        b.setAttribute('aria-label', 'Play slower'); b.setAttribute('title', 'Play slower');
        lineClip(wrap, b, b.firstChild, key + ':s', src, SLOW_RATE, a);
        wrap.appendChild(b);
      }
    }
    return wrap;
  }
  /* decorate one text holder: every «…» segment of its own text nodes gets buttons; a whole-string line of an option row is
     replaced by its play button on a hidden review. seen[text] = true for what was decorated. */
  function listenNode(node, L, hide, seen, counter) {
    var kids = Array.prototype.slice.call(node.childNodes), k, tn, m, one, frag, last, ln, bt, text;
    for (k = 0; k < kids.length; k++) {
      tn = kids[k];
      if (tn.nodeType !== 3 || tn.data.indexOf('«') < 0) { continue; }
      one = SEG_ONE.exec(tn.data);
      if (hide && one && /(^|\s)(otext|ctext)(\s|$)/.test(node.className) && L.lines[one[1].trim()] && L.lines[one[1].trim()].a) {
        text = one[1].trim();
        bt = lineBtns(node, text, L.lines[text], true, counter && counter.chip ? ++counter.n : 0, L.slow);
        if (bt) { seen[text] = true; node.replaceChild(bt, tn); continue; }
      }
      frag = document.createDocumentFragment(); last = 0; SEG_ALL.lastIndex = 0;
      while ((m = SEG_ALL.exec(tn.data)) !== null) {
        text = m[1].trim(); ln = L.lines[text];
        frag.appendChild(document.createTextNode(tn.data.slice(last, m.index + m[0].length)));
        last = m.index + m[0].length;
        bt = lineBtns(node, text, ln, false, 0, L.slow);
        if (bt) { seen[text] = true; frag.appendChild(bt); }
      }
      if (last < tn.data.length) { frag.appendChild(document.createTextNode(tn.data.slice(last))); }
      node.replaceChild(frag, tn);
    }
  }
  function listenize(box, item, st) {
    var L = listenOf(item), seen = {}, nodes, i, hide = !back && !!st.hide, n = 0;
    GL.items = []; GL.L = L;
    if (!L) { return seen; }
    lineN = 0;
    nodes = box.querySelectorAll(LSEL);
    for (i = 0; i < nodes.length; i++) {
      var inChip = false, p = nodes[i];
      while (p && p !== box) { if (/(^|\s)chip(\s|$)/.test(p.className || '')) { inChip = true; } p = p.parentNode; }
      var cnt = { chip: inChip, n: n };
      listenNode(nodes[i], L, hide, seen, cnt);
      n = cnt.n;
    }
    return seen;
  }
  /* back: the heard `say` line and the `answer_say` line as text with play (the English is the layer), unless an option already shows them */
  function addSayLines(box, item, seen) {
    var L = listenOf(item), rows = L ? [['Heard', L.say], ['Answer', L.answer_say]] : [], i, row, tx, sm = {};
    for (i = 0; i < rows.length; i++) {
      if (!rows[i][1] || seen[rows[i][1]] || sm[rows[i][1]]) { continue; }
      sm[rows[i][1]] = true;
      row = el('div', 'lsay'); row.appendChild(el('span', 'lcap', rows[i][0]));
      tx = el('span', 'ltxt', '«' + rows[i][1] + '»'); row.appendChild(tx);
      listenNode(tx, L, false, {}, null);
      box.appendChild(row);
    }
  }

  /* ================= Listen mode (self-contained; inert for items without `speak`) =================
     item.speak = {front: [clip], options: [clip per SOURCE option], back: [clip], nums: [clip "One." ... "Six."]} (media file names
     written by the build from the deck's spoken/<concept>.json, never from the on-screen text). A clip entry may list alternates
     "a.ogg|b.ogg" (Dutch nl-BE|nl-NL): one accent is drawn per tap and used for the whole play. The Lesson field may start with
     <div class="lspeak" hidden data-clips="a.ogg|b.ogg">: the lesson's clips in order (no alternates). Listen plays the clips in turn
     through ONE <audio> element on the shared controller AU (key "sp:..."): one sound at a time, a second tap stops, never autoplay.
     Front: stem, then for each option in the DISPLAYED order (st.order, restored on the back) its number clip and its clip.
     Back: `speak.back` as built (the correct option's own clip after a shared "The answer:" clip, then the why).
     Speed 1x / 1.25x / 1.5x is remembered in localStorage. Buttons go through tap() (AnkiMobile). */
  var SPEEDS = [1, 1.25, 1.5], K_SPEED = 'mcat:speed';
  function speedGet() {
    var v = sget('localStorage', K_SPEED);
    if (SPEEDS.indexOf(v) < 0) { v = window.__mcatSpeed; }
    return SPEEDS.indexOf(v) >= 0 ? v : 1;
  }
  function setRate(a) {
    fileRate(a, speedGet());
  }
  function cycleSpeed() {
    var v = SPEEDS[(SPEEDS.indexOf(speedGet()) + 1) % SPEEDS.length], k, btns = document.querySelectorAll('.speedbtn'), i;
    window.__mcatSpeed = v; sset('localStorage', K_SPEED, v);
    for (k in AU.files) { if (Object.prototype.hasOwnProperty.call(AU.files, k) && k.indexOf('sp:') === 0) { setRate(AU.files[k]); } }
    for (i = 0; i < btns.length; i++) { btns[i].textContent = v + '×'; }
  }
  /* ---- the shared NoLACE decoder: Opus 1.5.2 + OSCE neural enhancement as WebAssembly (anki-exercises/opus/), media files
     _opus_nolace.js (emscripten loader) + _opus_nolace.wasm, the same in every deck so Anki stores them once. Each clip is fetched,
     its Ogg pages parsed here, the packets decoded at complexity 7 (NoLACE) to 16 kHz PCM, wrapped as a WAV blob URL and played by
     the <audio> element (so playbackRate keeps the pitch). Any failure (no WebAssembly, fetch, decode) falls back to the plain .ogg
     in the same <audio> element. ---- */
  var DEC_JS = '_opus_nolace.js', DEC_WASM = '_opus_nolace.wasm', decP = null, CLIP_CACHE = {};
  function mediaUrl(n) { return (window.__mcatMedia && window.__mcatMedia[n]) || n; }
  function decoder() {
    if (decP) { return decP; }
    decP = new Promise(function (res) {
      if (!window.WebAssembly || !window.fetch || !window.Promise) { res(null); return; }
      function go() {
        fetch(mediaUrl(DEC_WASM)).then(function (r) { if (!r.ok) { throw new Error('wasm'); } return r.arrayBuffer(); }).then(function (buf) {
          return window.OpusDec({ instantiateWasm: function (info, cb) {
            WebAssembly.instantiate(buf, info).then(function (r) { cb(r.instance, r.module); }, function () { res(null); }); return {}; } });
        }).then(res, function () { res(null); });
      }
      if (window.OpusDec) { go(); return; }
      var s = document.createElement('script');
      s.onload = go; s.onerror = function () { res(null); }; s.src = mediaUrl(DEC_JS);
      document.head.appendChild(s);
    });
    return decP;
  }
  function oggPackets(u8) {   /* {pk: [Uint8Array audio packets], skip: pre-skip at 48 kHz, end: last granule position or -1} */
    var p = 0, acc = [], all = [], skip = 0, end = -1, i, nseg, dp, q, len, tot, j, buf, off;
    function join() { tot = 0; for (j = 0; j < acc.length; j++) { tot += acc[j].length; } buf = new Uint8Array(tot); off = 0; for (j = 0; j < acc.length; j++) { buf.set(acc[j], off); off += acc[j].length; } acc = []; return buf; }
    while (p + 27 <= u8.length) {
      if (u8[p] !== 79 || u8[p + 1] !== 103 || u8[p + 2] !== 103 || u8[p + 3] !== 83) { throw new Error('ogg'); }
      nseg = u8[p + 26]; dp = p + 27 + nseg; q = dp;
      end = u8[p + 6] + u8[p + 7] * 256 + u8[p + 8] * 65536 + u8[p + 9] * 16777216 + (u8[p + 10] + u8[p + 11] * 256) * 4294967296;
      for (i = 0; i < nseg; i++) {
        len = u8[p + 27 + i]; acc.push(u8.subarray(q, q + len)); q += len;
        if (len < 255) { all.push(join()); }
      }
      p = q;
    }
    if (all.length < 3 || String.fromCharCode.apply(null, all[0].subarray(0, 8)) !== 'OpusHead') { throw new Error('opus'); }
    skip = all[0][10] + all[0][11] * 256;
    return { pk: all.slice(2), skip: skip, end: end };
  }
  function wavUrl(M, u8) {
    var o = oggPackets(u8), pk = o.pk, n = 0, i, p, ip, op, cnt, pcm, samples, from, to, w, dv, blob;
    for (i = 0; i < pk.length; i++) { if (pk[i].length > 255) { throw new Error('packet'); } n += pk[i].length + 1; }
    ip = M._alloc_u8(n); op = M._alloc_i16(pk.length * 960 + 16);
    for (i = 0, p = ip; i < pk.length; i++) { M.HEAPU8[p++] = pk[i].length; M.HEAPU8.set(pk[i], p); p += pk[i].length; }
    cnt = M._decode_all(ip, n, op, pk.length * 960 + 16, 7);   /* complexity 7 = NoLACE */
    if (cnt < 0) { M._free_ptr(ip); M._free_ptr(op); throw new Error('decode ' + cnt); }
    pcm = new Int16Array(M.HEAP16.buffer, op, cnt);
    from = Math.round(o.skip / 3); to = o.end >= o.skip ? Math.min(cnt, Math.round((o.end - o.skip) / 3) + from) : cnt;
    samples = pcm.slice(from, Math.max(from, to));   /* copy out of the wasm heap */
    M._free_ptr(ip); M._free_ptr(op);
    w = new ArrayBuffer(44 + samples.length * 2); dv = new DataView(w);
    function str(at, t) { for (var k = 0; k < t.length; k++) { dv.setUint8(at + k, t.charCodeAt(k)); } }
    str(0, 'RIFF'); dv.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true); dv.setUint32(24, 16000, true); dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, samples.length * 2, true);
    new Int16Array(w, 44).set(samples);
    blob = new Blob([w], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }
  /* playable URL of a clip (blob: decoded, else the plain media name); `after` = the previous clip's promise, so decoding runs in order */
  function chainClip(after, name) {
    function run() {
      if (CLIP_CACHE[name]) { return CLIP_CACHE[name]; }
      return (CLIP_CACHE[name] = decoder().then(function (M) {
        if (!M) { return mediaUrl(name); }
        return fetch(mediaUrl(name)).then(function (r) { if (!r.ok) { throw new Error('clip'); } return r.arrayBuffer(); })
          .then(function (b) { return wavUrl(M, new Uint8Array(b)); });
      }).then(null, function () { return mediaUrl(name); }));
    }
    return after ? after.then(run, run) : run();
  }
  /* wrap > Listen button + speed button; clipsFn() is read at tap time (the displayed option order is known by then) */
  function listenButton(key, clipsFn) {
    var pb = playButton('Listen', HEADPHONES), wrap = pb.wrap, btn = pb.btn, sp = el('div', 'speedbtn', speedGet() + '×');
    var a = AU.files[key], c0 = AU.cur && AU.cur.key === key ? AU.cur : null;
    if (!a) { a = AU.files[key] = document.createElement('audio'); a.preload = 'auto'; a.setAttribute('playsinline', ''); }
    wrap.appendChild(a);
    wrap.className += ' has-slow listen';
    if (c0) { c0.ico = btn.firstChild; c0.idle = HEADPHONES; paintAudio(c0); }   /* a re-render keeps Stop */
    tap(btn, function () {
      var prev = AU.cur;
      if (prev && prev.playing) { haltAudio(); if (prev.key === key) { return; } }
      var v = Math.random() < 0.5 ? 0 : 1, list = clipsFn().map(function (x) { var ps = String(x).split('|'); return ps[v % ps.length]; }), i = 0, urls = [], k;
      if (!list.length) { return; }
      var c = AU.cur = { key: key, ico: btn.firstChild, idle: HEADPHONES, name: 'Listen', playing: true };
      paintAudio(c); unmuteIOS();
      /* decode every clip in order in the background (the next while the current one plays); a cached clip resolves at once */
      for (k = 0; k < list.length; k++) { urls.push(chainClip(k ? urls[k - 1] : null, list[k])); }
      function next() {
        if (AU.cur !== c || !c.playing) { return; }
        if (i >= list.length) { finAudio(c); return; }
        var n = i++, name = list[n];
        urls[n].then(function (u) {
          if (AU.cur !== c || !c.playing) { return; }
          var tried = false;
          function native() { tried = true; a.setAttribute('src', mediaUrl(name)); setRate(a); var q = a.play(); if (q && q.catch) { q.catch(function () { finAudio(c, 'Cannot play'); }); } }
          a.onerror = function () { if (!tried && String(u).indexOf('blob:') === 0) { native(); } else { finAudio(c, 'Cannot play'); } };
          a.setAttribute('src', u); setRate(a);
          var p = a.play();
          if (p && p.catch) { p.catch(function () { if (!tried && String(u).indexOf('blob:') === 0) { native(); } else { finAudio(c, 'Cannot play'); } }); }
        });
      }
      a.onended = next;
      next();
    });
    tap(sp, cycleSpeed);
    sp.setAttribute('aria-label', 'Speed'); sp.setAttribute('title', 'Speed');
    wrap.appendChild(btn); wrap.appendChild(sp);
    return wrap;
  }
  function speakOf(item) { return item.speak && !item.figure && item.speak.front ? item.speak : null; }
  function frontClips(item, st) {
    var sp = item.speak, out = sp.front.slice(), n = sp.options ? sp.options.length : 0, pos, idx;
    for (pos = 0; pos < n; pos++) {
      idx = st.order && st.order.length === n ? st.order[pos] : pos;
      out.push(sp.nums[pos]); out.push(sp.options[idx]);
    }
    return out;
  }
  function addSpeech(box, item, st) {
    var sp = speakOf(item);
    if (!sp) { return; }
    var wrap = listenButton('sp:' + (back ? 'b:' : 'f:') + item.id, function () { return back ? sp.back.slice() : frontClips(item, st); }), head = box.querySelector('.head');
    box.insertBefore(wrap, head ? head.nextSibling : box.firstChild);
  }
  function wireLessonSpeech(scope) {
    var spots = scope.querySelectorAll('.lspeak[data-clips]'), i;
    function wire(spot) {
      var clips = spot.getAttribute('data-clips').split('|');
      spot.setAttribute('data-wired', '1'); spot.removeAttribute('hidden');
      spot.appendChild(listenButton('sp:lesson', function () { return clips.slice(); }));
    }
    for (i = 0; i < spots.length; i++) { if (!spots[i].getAttribute('data-wired')) { wire(spots[i]); } }
  }
  /* ================= end Listen mode ================= */

  /* ---------- English layer (back only): a «…» line with a translation opens a bottom sheet with the English, Play / Slower and
     previous / next through the translated lines of the card. Built lazily per render inside #mcat-root (a render clears it). ---------- */
  var GL = { items: [], L: null, dlg: null, at: -1, opener: null };
  function glSeen() {
    var v = window.__glSeen;
    try { v = v || window.localStorage.getItem('mcat-gl-seen') === '1'; } catch (e) {}
    return !!v;
  }
  function glMark(sp, text, ln) {
    var i = GL.items.length;
    GL.items.push({ el: sp, text: text, ln: ln });
    sp.className += ' has-en';
    tap(sp, function () { glOpen(i); });
    sp.setAttribute('aria-label', text + ', show English');
  }
  function glBtn(cls, ico, label) {
    var b = el('button', 'gbtn ' + cls), s = el('span', 'lico');
    b.setAttribute('type', 'button'); b.setAttribute('aria-label', label); b.setAttribute('title', label);
    s.setAttribute('data-ico', ico); s.innerHTML = svg(ico, 20); b.appendChild(s);
    return b;
  }
  function glBuild() {
    var d = el('dialog', 'gl tappable'), sh = el('div', 'gsheet'), head = el('div', 'ghead'), x, kids, i;
    d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'gl-tl'); d.setAttribute('aria-describedby', 'gl-en');
    sh.setAttribute('tabindex', '-1');
    sh.appendChild(el('div', 'ggrab'));
    head.appendChild(el('span', 'gpos', ''));
    x = glBtn('bare', 'x', 'Close'); tap(x, glClose); head.appendChild(x);
    sh.appendChild(head);
    var tl = el('p', 'gtl', ''), en = el('p', 'gen', '');
    tl.id = 'gl-tl'; en.id = 'gl-en'; en.setAttribute('lang', 'en');
    sh.appendChild(tl); sh.appendChild(en); sh.appendChild(el('div', 'gbar'));
    d.appendChild(sh);
    d.addEventListener('click', function (ev) { if (ev.target === d) { glClose(); } }, false);
    d.addEventListener('cancel', function (ev) { if (ev.preventDefault) { ev.preventDefault(); } glClose(); }, false);
    d.addEventListener('keydown', function (ev) { if ((ev.key || ev.keyCode) === 'Escape' || ev.keyCode === 27) { glClose(); } }, false);
    root.appendChild(d);
    kids = d.getElementsByTagName('*');
    for (i = 0; i < kids.length; i++) { if (!/(^|\s)tappable(\s|$)/.test(kids[i].getAttribute('class') || '')) { kids[i].className += (kids[i].className ? ' ' : '') + 'tappable'; } }
    return d;
  }
  function glShow(i) {
    var d = GL.dlg, it = GL.items[i], n = GL.items.length, tl, bar, b, lang = deckLang(), k, key;
    if (!it) { return; }
    if (AU.cur && AU.cur.playing && /^G:/.test(AU.cur.key)) { haltAudio(); }
    for (k = 0; k < n; k++) { GL.items[k].el.className = GL.items[k].el.className.replace(/\s*\bcur\b/, ''); }
    it.el.className += ' cur'; GL.at = i;
    d.querySelector('.gpos').textContent = (i + 1) + ' / ' + n;
    tl = d.querySelector('.gtl'); while (tl.firstChild) { tl.removeChild(tl.firstChild); }
    tl.appendChild(el('span', 'tl-q', '«')); tl.appendChild(document.createTextNode(it.text)); tl.appendChild(el('span', 'tl-q', '»'));
    if (lang) { tl.setAttribute('lang', lang); }
    d.querySelector('.gen').textContent = it.ln.en;
    bar = d.querySelector('.gbar'); while (bar.firstChild) { bar.removeChild(bar.firstChild); }
    b = glBtn('', 'chevron-left', 'Previous line'); if (i === 0) { b.setAttribute('disabled', ''); } else { tap(b, function () { glShow(i - 1); }); }
    bar.appendChild(b);
    if (it.ln.a) {
      var src = pickAlt('L:' + it.text, it.ln.a), pb = glBtn('pri', 'play', 'Play'), a;
      key = 'G:' + i + ':' + it.text;
      a = lineClip(bar, pb, pb.firstChild, key, src);
      bar.appendChild(pb);
      if (GL.L && GL.L.slow) {
        var sb = glBtn('', SLOW_ICO, 'Play slower');
        lineClip(bar, sb, sb.firstChild, key + ':s', src, SLOW_RATE, a);
        bar.appendChild(sb);
      }
    }
    b = glBtn('', 'chevron-right', 'Next line'); if (i === n - 1) { b.setAttribute('disabled', ''); } else { tap(b, function () { glShow(i + 1); }); }
    bar.appendChild(b);
    var kids = bar.getElementsByTagName('*');
    for (k = 0; k < kids.length; k++) { if (!/(^|\s)tappable(\s|$)/.test(kids[k].getAttribute('class') || '')) { kids[k].className += (kids[k].className ? ' ' : '') + 'tappable'; } }
  }
  function glOpen(i) {
    var d = GL.dlg || (GL.dlg = glBuild()), h;
    GL.opener = GL.items[i] ? GL.items[i].el : null;
    glShow(i);
    if (!d.hasAttribute('open')) {
      if (d.showModal) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } else { d.setAttribute('open', ''); }
    }
    document.documentElement.className += ' gl-lock';
    window.__glSeen = true; try { window.localStorage.setItem('mcat-gl-seen', '1'); } catch (e) {}
    h = root.querySelector('.gl-hint'); if (h && h.parentNode) { h.parentNode.removeChild(h); }
    var sh = d.querySelector('.gsheet'); if (sh && sh.focus) { sh.focus(); }
  }
  function glClose() {
    var d = GL.dlg, k, op = GL.opener;
    if (!d) { return; }
    if (AU.cur && AU.cur.playing && /^G:/.test(AU.cur.key)) { haltAudio(); }
    if (d.close && d.hasAttribute('open')) { try { d.close(); } catch (e) {} }
    d.removeAttribute('open');
    document.documentElement.className = document.documentElement.className.replace(/\s*\bgl-lock\b/, '');
    for (k = 0; k < GL.items.length; k++) { GL.items[k].el.className = GL.items[k].el.className.replace(/\s*\bcur\b/, ''); }
    GL.opener = null;
    if (op && op.focus) { try { op.focus(); } catch (e) {} }
  }

  /* ---------- target-language words: «…» becomes «<span class=tl>…</span>» (colour only; guillemets muted) ----------
     ONE pass over the text nodes of `scope`, run after the Listen decoration (listenNode matches «…» in raw text). Skips script, style,
     inputs, code, the listen buttons (.lbtns) and what is already marked. lang: the deck's language code, when known. */
  var TL_SKIP = /^(script|style|textarea|input|code|pre|svg)$/i, TL_RE = /«([^«»]+)»/g, TL_LANG = null;
  function deckLang() {
    var i;
    if (TL_LANG === null) {
      TL_LANG = '';
      for (i = 0; i < items.length; i++) { if (items[i].listen && items[i].listen.lang) { TL_LANG = items[i].listen.lang; break; } }
    }
    return TL_LANG;
  }
  function tlMark(scope, lang, L) {
    if (!scope) { return; }
    lang = lang || deckLang();
    var texts = [], walker, n, k, p, bad, m, frag, last, sp;
    walker = document.createTreeWalker(scope, 4, null, false);   /* 4 = NodeFilter.SHOW_TEXT */
    while ((n = walker.nextNode())) { if (n.data.indexOf('«') >= 0) { texts.push(n); } }
    for (k = 0; k < texts.length; k++) {
      n = texts[k]; bad = false;
      for (p = n.parentNode; p && p !== scope.parentNode; p = p.parentNode) {
        if (p.nodeType === 1 && (TL_SKIP.test(p.nodeName) || /(^|\s)(lbtns|tl|tl-q)(\s|$)/.test(p.getAttribute('class') || ''))) { bad = true; break; }
      }
      if (bad) { continue; }
      frag = document.createDocumentFragment(); last = 0; TL_RE.lastIndex = 0;
      while ((m = TL_RE.exec(n.data)) !== null) {
        if (m.index > last) { frag.appendChild(document.createTextNode(n.data.slice(last, m.index))); }
        frag.appendChild(el('span', 'tl-q', '«'));
        sp = el('span', 'tl', m[1]); if (lang) { sp.setAttribute('lang', lang); }
        if (L && back && L.lines[m[1].trim()] && L.lines[m[1].trim()].en) { glMark(sp, m[1].trim(), L.lines[m[1].trim()]); }
        frag.appendChild(sp);
        frag.appendChild(el('span', 'tl-q', '»'));
        last = m.index + m[0].length;
      }
      if (last === 0) { continue; }
      if (last < n.data.length) { frag.appendChild(document.createTextNode(n.data.slice(last))); }
      n.parentNode.replaceChild(frag, n);
    }
  }

  function render(item, st) {
    glClose(); GL.dlg = null;
    dropLineAudio();
    var keepY = window.pageYOffset || 0;
    while (root.firstChild) { root.removeChild(root.firstChild); }
    var box = el('div', 'ex t-' + item.type + (back ? ' is-back' : ' is-front'));
    var fn = RENDER[item.type];
    if (!fn) { box.appendChild(el('div', 'q', 'Unknown exercise type: ' + item.type)); }
    else { fn(box, item, st); }
    var seenLines = listenize(box, item, st);
    addAudio(box, item, st);
    addSpeech(box, item, st);   /* Listen mode */
    addStaff(box, item, st);
    if (!back) { addShowAnswer(box); }
    if (back) {
      if (item.answer_audio) { addAudio(box, answerItem(item), answerState(item, st), 'Play answer', true); }
      addSayLines(box, item, seenLines);
      var whyText = item.why || (item.type === 'name_note' && st.sf ? st.sf.why : '');
      if (whyText) {
        box.appendChild(rel('div', 'why', whyText));
      }
      if (item.answer_figure) { addFigureFile(box, item.answer_figure); }   /* back-only teaching image */
      addWhyStaff(box, item);
      if (item.demo) { addDemo(box, item); }
      if (item.lab) { addLab(box, item); }
      addReveal(box, item, st);
      box.appendChild(el('div', 'foot', (KINDS[item.type] || item.type) + ' · ' + (items.indexOf(item) + 1) + ' of ' + items.length));
      var t = document.getElementById('mcat-title'), s = document.getElementById('mcat-summary');
      if (s && s.textContent.replace(/\s+/g, '')) {
        var ex = el('div', 'extra');
        if (t && t.textContent) { ex.appendChild(rel('strong', null, t.textContent)); }
        rich(ex, s.textContent);
        box.appendChild(ex);
      }
    }
    tlMark(box, '', GL.L);   /* after every Listen decoration */
    if (back && GL.items.length && !glSeen()) { box.appendChild(el('div', 'hint gl-hint', 'Tap a line to see it in English.')); }
    root.appendChild(box);
    if (!back && rendered) { window.scrollTo(0, keepY); }   /* a tap re-renders the card: stay where the finger was */
    rendered = true;
    typeset(box);
    imgScan(box);
    if (back) { anchorAnswer(box, item); }
  }

  /* ---------- mnemonics: lesson.py appends them to the Lesson HTML in a hidden .mnem-src; move into their own panel ---------- */
  function setupMnemonics() {
    var panel = document.getElementById('mcat-mnem'), lesson = document.getElementById('mcat-lesson');
    if (!panel || !lesson) { return; }
    var src = lesson.querySelector('.mnem-src');
    if (!src) { return; }
    var body = panel.querySelector('.lbody');
    body.innerHTML = src.innerHTML;
    tlMark(body);
    typeset(body);
    src.parentNode.removeChild(src);
    if (body.textContent.replace(/\s+/g, '')) { panel.removeAttribute('hidden'); }
  }

  /* ---------- copy the lesson for an LLM (inlined into core.js at the LESSONCOPY marker) ----------
     One button at the top of every lesson puts the whole lesson on the clipboard as Markdown, followed by TUTOR_PROMPT
     (never shown on the card). Text only: chat boxes do not take pictures pasted along with text, so each picture goes
     in as an "[Image: caption (shows: alt text)]" line. Built from the raw Lesson field, before any wiring. */
  var TUTOR_PROMPT = [
    'You are my tutor for the lesson above. I have already read it, so do not summarize it or teach it again from the top.',
    '',
    '1. Start by asking me which parts did not click. If I cannot name one, ask one short question that makes me explain a key idea of the lesson in my own words, or apply it to a new case.',
    '2. Ask one question at a time and wait for my answer.',
    '3. From my answers, find exactly what I have misunderstood or only half understand. Probe until you are sure; do not take "I get it" as proof.',
    '4. Then explain that one gap differently from the lesson: plainer words, a concrete example or a new comparison, and say where the comparison breaks. Keep it short.',
    '5. Check the gap is closed with a fresh question before moving to the next one.',
    '6. If the lesson itself is wrong or misleading somewhere, say so.'
  ].join('\n');

  /* MathML (math is rendered at build time, the TeX is gone) -> one readable line: a/b, x^2, x_(i+1), √(x) */
  function mathText(n) {
    if (n.nodeType === 3) { return n.data; }
    if (n.nodeType !== 1) { return ''; }
    var tag = n.nodeName.toLowerCase(), k = [], i, c;
    for (i = 0; i < n.childNodes.length; i++) {
      c = n.childNodes[i];
      if (c.nodeType === 1) { k.push(mathText(c)); }
    }
    function grp(s) { s = String(s || '').trim(); return /^([A-Za-z0-9.°′%Ͱ-Ͽ]+|.)$/.test(s) ? s : '(' + s + ')'; }
    if (/^(mi|mn|mo|mtext|ms)$/.test(tag)) { return (n.textContent || '').replace(/[⁡-⁤]/g, ''); }
    if (tag === 'mspace') { return parseFloat(n.getAttribute('width') || '0') > 0.1 ? ' ' : ''; }
    if (tag === 'mphantom' || tag === 'annotation' || tag === 'annotation-xml') { return ''; }
    if (tag === 'mfrac') { return grp(k[0]) + '/' + grp(k[1]); }
    if (tag === 'msup') { return /^[′″‴°]+$/.test(k[1]) ? k[0] + k[1] : k[0] + '^' + grp(k[1]); }
    if (tag === 'msub') { return k[0] + '_' + grp(k[1]); }
    if (tag === 'msubsup') { return k[0] + '_' + grp(k[1]) + '^' + grp(k[2]); }
    if (tag === 'msqrt') { return '√(' + k.join('') + ')'; }
    if (tag === 'mroot') { return grp(k[1]) + '√(' + k[0] + ')'; }
    if (tag === 'mover') { return grp(k[0]) + '^' + grp(k[1]); }
    if (tag === 'munder') { return k[0] + '_' + grp(k[1]); }
    if (tag === 'munderover') { return k[0] + '_' + grp(k[1]) + '^' + grp(k[2]); }
    if (tag === 'mtr') {   /* an aligned derivation ("y | = x") reads straight on; matrix entries get commas */
      for (i = 1, c = k[0] || ''; i < k.length; i++) { c += (/^\s*([=<>≈≤≥→⇒∝]|$)/.test(k[i]) ? ' ' : ', ') + k[i].trim(); }
      return c + '; ';
    }
    return k.join('').replace(/;\s*$/, tag === 'mtable' ? '' : '$&');
  }

  /* the Lesson field's HTML -> Markdown */
  function lessonMarkdown(html) {
    var box = document.createElement('template');
    if (!box.content) { box = document.createElement('div'); }
    box.innerHTML = html;   /* a <template> is inert: no image or sound is fetched twice */
    function cls(n, c) { return (' ' + (n.getAttribute('class') || '') + ' ').indexOf(' ' + c + ' ') >= 0; }
    function kids(n, depth) {
      var s = '', i;
      for (i = 0; i < n.childNodes.length; i++) { s += walk(n.childNodes[i], depth); }
      return s;
    }
    function line(n) { return kids(n, 0).replace(/\s+/g, ' ').trim(); }
    function image(img, caption) {
      var alt = (img.getAttribute('alt') || '').trim(), label = caption || alt;
      return '[Image' + (label ? ': ' + label : '') + (caption && alt && alt !== caption ? ' (shows: ' + alt + ')' : '') + ']';
    }
    function table(t) {
      var rows = t.getElementsByTagName('tr'), out = [], i, j, cells;
      for (i = 0; i < rows.length; i++) {
        cells = [];
        for (j = 0; j < rows[i].children.length; j++) { cells.push(line(rows[i].children[j]).replace(/\|/g, '\\|')); }
        out.push('| ' + cells.join(' | ') + ' |');
        if (i === 0) { out.push('|' + new Array(cells.length + 1).join(' --- |')); }
      }
      return '\n\n' + out.join('\n') + '\n\n';
    }
    function walk(n, depth) {
      if (n.nodeType === 3) { return n.data.replace(/\s+/g, ' '); }
      if (n.nodeType !== 1) { return ''; }
      var tag = n.nodeName.toLowerCase(), s, i, img, cap, out;
      if (cls(n, 'lspeak') || cls(n, 'credit') || /^(script|style|audio|button)$/.test(tag)) { return ''; }
      if (cls(n, 'mnem-src')) { return '\n\n## Mnemonics\n\n' + kids(n, 0) + '\n\n'; }
      if (tag === 'math') { return mathText(n).replace(/\s+/g, ' ').trim(); }
      if (cls(n, 'mml-block')) { return '\n\n' + kids(n, depth).trim() + '\n\n'; }
      if (cls(n, 'flabel')) { return '[' + n.textContent + ']'; }
      if (cls(n, 'mtag')) { return '(' + n.textContent + ')'; }
      if (tag === 'img') { return image(n, ''); }
      if (tag === 'figure') {
        img = n.getElementsByTagName('img')[0];
        cap = n.getElementsByTagName('figcaption')[0];
        cap = cap ? line(cap) : '';
        if (img) { return '\n\n' + image(img, cap) + '\n\n'; }
        s = n.querySelector('.lsnd-tl');   /* a spoken sentence: the sentence, then its meaning */
        s = s ? line(s) : '';
        out = s && cap ? s + ' = ' + cap : s || cap;
        return out ? '\n\n' + out + '\n\n' : '';
      }
      if (tag === 'table') { return table(n); }
      if (tag === 'pre') { return '\n\n```\n' + n.textContent.replace(/\n+$/, '') + '\n```\n\n'; }
      if (tag === 'br') { return '\n'; }
      if (/^h[1-6]$/.test(tag)) { return '\n\n' + new Array(Math.max(2, +tag.charAt(1)) + 1).join('#') + ' ' + line(n) + '\n\n'; }
      if (tag === 'ul' || tag === 'ol') {
        out = [];
        for (i = 0; i < n.children.length; i++) {
          s = kids(n.children[i], depth + 1).replace(/\n{2,}/g, '\n').trim();
          out.push(new Array(depth + 1).join('   ') + (tag === 'ol' ? (i + 1) + '. ' : '- ') + s);
        }
        return (depth ? '\n' : '\n\n') + out.join('\n') + (depth ? '' : '\n\n');
      }
      if (tag === 'blockquote') { return '\n\n> ' + kids(n, depth).trim().replace(/\n+/g, '\n> ') + '\n\n'; }
      s = kids(n, depth);
      if ((tag === 'strong' || tag === 'b') && s.trim()) { return '**' + s.trim() + '**' + (/\s$/.test(s) ? ' ' : ''); }
      if ((tag === 'em' || tag === 'i') && s.trim()) { return '*' + s.trim() + '*' + (/\s$/.test(s) ? ' ' : ''); }
      if (tag === 'code') { return '`' + s + '`'; }
      if (/^(p|div|section|details|summary|figcaption)$/.test(tag)) { return '\n\n' + s.trim() + '\n\n'; }
      return s;
    }
    var text = kids(box.content || box, 0);
    /* tidy outside code fences: no stray spaces at line edges (list indents stay), one blank line at most */
    text = text.split(/(```\n[\s\S]*?\n```)/).map(function (part, i) {
      if (i % 2) { return part; }
      return part.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+(?![ \t]*(- |\d+\. ))/g, '\n').replace(/\n{3,}/g, '\n\n');
    }).join('').trim();
    return text;
  }

  function lessonClip(md) {
    function fieldText(id) { var n = document.getElementById(id); return n && n.textContent ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
    var head = '# ' + (fieldText('mcat-title') || 'Lesson'), topic = fieldText('mcat-topic');
    var note = md.indexOf('[Image') < 0 ? '' : '\n\nThe lesson\'s images are not included; each [Image] line describes one.';
    if (topic) { head += '\nTopic: ' + topic; }
    return 'Here is a lesson I have just read.\n\n<lesson>\n' + head + '\n\n' + md + '\n</lesson>' + note + '\n\n' + TUTOR_PROMPT + '\n';
  }

  /* text -> clipboard; done(true|false). execCommand first: it works inside the tap in every Anki web view; the async
     API is the fallback. */
  function copyText(text, done) {
    var t = document.createElement('textarea'), ok = false, y = window.pageYOffset || 0;
    t.value = text; t.setAttribute('readonly', ''); t.className = 'lcopy-off';
    document.body.appendChild(t);
    try { t.focus(); t.select(); t.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t);
    window.scrollTo(0, y);
    if (ok) { return done(true); }
    var c = navigator.clipboard;
    if (!c || !c.writeText) { return done(false); }
    c.writeText(text).then(function () { done(true); }, function () { done(false); });
  }

  /* the button of a lesson whose raw Lesson-field HTML is `html` */
  function lessonCopyRow(html) {
    var wrap = el('div', 'lcopy'), out = el('div'), md = lessonMarkdown(html), timer;
    var b = el('div', 'btn-quiet lcopy-btn'), ico = el('span', 'lcopy-ico'), label = el('span');
    function say(icon, msg) {
      ico.innerHTML = svg(icon, 18); label.textContent = msg;
      tapInside(b);
    }
    b.appendChild(ico); b.appendChild(label);
    say('copy', 'Copy lesson');
    tap(b, function () {
      var text = lessonClip(md);
      while (out.firstChild) { out.removeChild(out.firstChild); }
      copyText(text, function (ok) {
        clearTimeout(timer);
        timer = setTimeout(function () { say('copy', 'Copy lesson'); }, 2500);
        if (ok) { say('check', 'Copied'); return; }
        say('alert', 'Copy by hand');
        out.appendChild(el('div', 'lcopy-hint', 'This app blocked the clipboard. Select all of the text below and copy it.'));
        var t = el('textarea', 'lcopy-text'); t.value = text; t.setAttribute('readonly', ''); out.appendChild(t);
        tapInside(out);
      });
    });
    wrap.appendChild(b); wrap.appendChild(out);
    return wrap;
  }


  /* ---------- first-time lesson (front only): shown once per concept per device, before the first exercise ---------- */
  function introduced() {
    if (items[0].format) { return !!(sget('localStorage', K_INTRO + ':page') || (window.__mcatIntro || {})[concept + ':page']); }
    return !!(sget('localStorage', K_INTRO) || (window.__mcatIntro || {})[concept]
      || sget('localStorage', K_BAG) || (window.__mcatBags || {})[concept]);
  }
  function markIntroduced() {
    window.__mcatIntro = window.__mcatIntro || {}; window.__mcatIntro[concept] = true;   /* survives without storage */
    sset('localStorage', K_INTRO, 1);
    if (items[0].format) { window.__mcatIntro[concept + ':page'] = true; sset('localStorage', K_INTRO + ':page', 1); }
  }
  /* ---------- card info: {id, reps, type} of the card being reviewed, or null ----------
     Desktop: the "Random Exercises card info" add-on (addon/) puts window.__ankiCard in front of the card HTML.
     AnkiDroid: its JS API (js-api.js, loaded here on Android). AnkiMobile and previews: null. */
  function cardInfo(cb) {
    var done = false;
    function end(v) { if (!done) { done = true; cb(v); } }
    var w = window.__ankiCard;
    if (w && w.concept === concept && typeof w.reps === 'number') { return end(w); }
    if (!/Android/.test(navigator.userAgent) || typeof Promise === 'undefined') { return end(null); }
    setTimeout(function () { end(null); }, 800);
    function ask() {
      try {
        var api = AnkiDroidJS.init({ developer: 'study-anki-exercises', version: '0.0.3' });
        Promise.all([api.ankiGetCardId(), api.ankiGetCardReps(), api.ankiGetCardType()]).then(function (r) {
          end(typeof r[1] === 'number' ? { id: r[0], reps: r[1], type: r[2] } : null);
        }, function () { end(null); });
      } catch (e) { end(null); }
    }
    if (typeof AnkiDroidJS !== 'undefined') { return ask(); }
    var s = document.createElement('script');
    s.src = 'file:///android_asset/scripts/js-api.js';
    s.onload = function () { if (typeof AnkiDroidJS !== 'undefined') { ask(); } else { end(null); } };
    s.onerror = function () { end(null); };
    document.head.appendChild(s);
  }
  /* Open the exercise at its very top after the lesson. One scrollTo is not enough: the page shrinks from a long lesson
     to a short exercise, and on iOS (WKWebView) the native scroll view clamps to the new bottom after our call and wins,
     so the exercise opened scrolled to its end. Reset every scroll container, then again over the next frames while
     layout, MathJax and images settle; stop as soon as the learner touches, scrolls or types. */
  function toTop() {
    /* Own stop signal: only a real drag, wheel or key counts. The tap that got us here (Start, or the native answer
       button) fires touchstart and a late synthetic mousedown, which set __mcatUserScrolled and used to cancel the
       retries, so the page stayed scrolled down. */
    var t0 = Date.now(), stopped = false;
    try { if (window.history && 'scrollRestoration' in window.history) { window.history.scrollRestoration = 'manual'; } } catch (e) {}
    function stop() { if (Date.now() - t0 > 250) { stopped = true; } }
    if (window.addEventListener) {
      ['touchmove', 'wheel', 'keydown'].forEach(function (n) { window.addEventListener(n, stop, true); });
      setTimeout(function () { ['touchmove', 'wheel', 'keydown'].forEach(function (n) { window.removeEventListener(n, stop, true); }); }, 2500);
    }
    function zero() {
      if (stopped || Date.now() - t0 > 2500) { return; }
      try { window.scrollTo(0, 0); } catch (e) {}
      var s = document.scrollingElement;
      if (s) { s.scrollTop = 0; }
      if (document.documentElement) { document.documentElement.scrollTop = 0; }
      if (document.body) { document.body.scrollTop = 0; }
      for (var n = root.parentNode; n && n.nodeType === 1; n = n.parentNode) {   /* a reviewer that scrolls a wrapper */
        if (n.scrollTop) { n.scrollTop = 0; }
      }
    }
    zero();
    if (window.requestAnimationFrame) { requestAnimationFrame(function () { zero(); requestAnimationFrame(zero); }); }
    [50, 150, 350, 700, 1200, 2000].forEach(function (ms) { setTimeout(zero, ms); });
    if (window.ResizeObserver && document.body) {   /* MathJax, images, audio rows change the height: the native view clamps again */
      var ro = new ResizeObserver(zero); ro.observe(document.body);
      setTimeout(function () { ro.disconnect(); }, 2500);
    }
    Array.prototype.forEach.call(root.querySelectorAll('img'), function (im) {
      if (!im.complete) { im.addEventListener('load', zero); }
    });
  }
  /* Also in localStorage (with a time): AnkiMobile can open the back as a fresh page without the session storage, and a
     back that cannot see the flag would pick an exercise, which also counts the lesson as seen (the bag exists). */
  function lessonPending(on) {
    window.__mcatPend = window.__mcatPend || {}; window.__mcatPend[concept] = on;
    try { if (on) { window.sessionStorage.setItem(K_PEND, '1'); } else { window.sessionStorage.removeItem(K_PEND); } } catch (e) {}
    if (on) { sset('localStorage', K_PEND, Date.now()); } else { sdel('localStorage', K_PEND); }
  }
  function isLessonPending() {
    var t = sget('localStorage', K_PEND);
    return !!((window.__mcatPend || {})[concept] || sget('sessionStorage', K_PEND)
      || (typeof t === 'number' && Date.now() - t < 6 * 3600 * 1000));
  }
  /* Every element of the lesson carries "tappable", not only <html>/<body>: AnkiMobile may judge the tapped element itself,
     and a tap on lesson text must never show the answer (that skipped the lesson and spent an exercise). Run again once
     typesetting and images have added their own elements; never once the side or the screen has changed. */
  function tapLesson(box) {
    if (window.__mcatMode !== 'front' || !box.parentNode) { return; }
    tapInside(box);
  }
  function tapInside(box) {
    var all = [box].concat(Array.prototype.slice.call(box.getElementsByTagName('*')));
    all.forEach(function (n) {
      var c = n.getAttribute('class') || '';
      if (!/(^|\s)tappable(\s|$)/.test(c)) { n.setAttribute('class', (c ? c + ' ' : '') + 'tappable'); }
    });
  }
  /* Long Music lessons share a chapter outline. Keep the idea and listening examples in view
     on first contact. Leave short lessons, the original copy and the full back panel intact. */
  function compactMusicLesson(body) {
    var headings = body.querySelectorAll('h2');
    if (headings.length < 5 || headings[0].textContent.trim() !== 'The simple version') { return; }
    var panel = null;
    Array.prototype.slice.call(body.childNodes).forEach(function (node) {
      if (node.nodeName === 'H2') {
        var title = node.textContent.trim();
        if (title === 'How it sounds' || title === 'Listen') { panel = null; }
        if (title === 'How it works' || title === 'Across styles') {
          panel = el('details', 'music-extra');
          panel.appendChild(el('summary', '', title === 'How it works' ? title : 'Examples, tips and common mistakes'));
          body.insertBefore(panel, node);
          if (title === 'How it works') { body.removeChild(node); return; }
        }
      }
      if (panel) { panel.appendChild(node); }
    });
  }
  function showLesson(src, begin) {
    /* revealing now must not pick (and so use up) an exercise nor count the lesson as seen: no state, and a flag the back reads */
    window.__mcatState = null; try { window.sessionStorage.removeItem(K_STATE); } catch (e) {}
    lessonPending(true);
    while (root.firstChild) { root.removeChild(root.firstChild); }
    /* A tap on the lesson never shows the answer: the page (html/body, see untap) and every lesson element (tapLesson) are
       tappable. Only Start (tap()) moves on. */
    var box = el('div', 'intro'), t = document.getElementById('mcat-title');
    var tp = document.getElementById('mcat-topic'), topic = tp ? tp.textContent.replace(/^\s+|\s+$/g, '') : '';
    var head = el('div', 'intro-head');   /* topic (cards from many decks are mixed), the title below on its own */
    head.appendChild(el('span', 'topic', topic));
    box.appendChild(head);
    box.appendChild(rel('div', 'ltitle intro-title', t && t.textContent ? t.textContent : ''));
    box.appendChild(lessonCopyRow(src.innerHTML));
    /* Start exercise sits above the lesson as well as below it: a long lesson otherwise hides the only way on, and the
       Show answer bar (which skips the exercise) is the button in reach. Same handler, set up once below. */
    var topRow = el('div', 'intro-btns intro-btns-top'), goTop = el('div', 'btn-primary', 'Start exercise');
    topRow.appendChild(goTop); box.appendChild(topRow);
    var body = el('div', 'lbody'), mn = src.querySelector('.mnem-src');
    body.innerHTML = src.innerHTML;
    var inner = body.querySelector('.mnem-src');
    if (inner) { inner.parentNode.removeChild(inner); }
    if (/^Music\s*·/.test(topic)) { compactMusicLesson(body); }
    wireLessonAudio(body);
    box.appendChild(body);
    if (mn && mn.textContent.replace(/\s+/g, '')) {
      var panel = el('div', 'intro-mnem'), mb = el('div', 'lbody');
      panel.appendChild(el('div', 'intro-label', 'Mnemonics'));
      mb.innerHTML = mn.innerHTML; panel.appendChild(mb); box.appendChild(panel);
    }
    var row = el('div', 'intro-btns'), go = el('div', 'btn-primary', 'Start exercise');
    /* The exercise replaces the long lesson, so the finger ends up over empty card; the page-level tappable (html/body)
       keeps that tap from reading as "show answer", so swap on the next tick and nothing else. */
    function go2() {
      setTimeout(function () { begin(); toTop(); }, 0);
    }
    tap(go, go2); tap(goTop, go2);
    row.appendChild(go); box.appendChild(row);
    tlMark(box);
    root.appendChild(box);
    typeset(box);
    imgScan(box);
    labFigures(box); animFigures(box); tapLesson(box);
    [300, 1500].forEach(function (ms) { setTimeout(function () { tapLesson(box); }, ms); });
  }

  /* ---------- undo detection without card info (AnkiMobile) ----------
     Without card info the exercise comes from a random bag, so Undo would re-render the card with a different
     exercise. A small review log (localStorage + window mirror) spots the pattern [A front, A back, B front] followed
     by A's front again: that is an Undo of B, so A's exercise (id + option order) is reused and B's bag restored.
     Entries: {c: concept, side: 'f'|'b', t: ms, st: {id, order} (front), bag: bag state before the pick (front)}. */
  var K_LOG = 'mcat:log', LOG_CAP = 30, UNDO_MS = 15 * 60 * 1000, SAME_MS = 3000;
  function logGet() {
    var l = sget('localStorage', K_LOG);
    if (!l || !l.length) { l = window.__mcatLog; }
    return l && l.length ? l.slice() : [];
  }
  function logSet(l) {
    if (l.length > LOG_CAP) { l = l.slice(l.length - LOG_CAP); }
    window.__mcatLog = l;
    sset('localStorage', K_LOG, l);
  }
  function validPick(p) {
    var item = p && p.st ? byId(p.st.id) : null;
    if (!item) { return false; }
    var need = orderSize(item);
    if (isGen(item) && !(p.st.au && typeof p.st.au.root === 'number')) { return false; }
    if (isRandStaff(item) && !(p.st.sf && p.st.sf.pitches && p.st.sf.pitches.length)) { return false; }
    return need < 0 || !!(p.st.order && p.st.order.length === need);
  }
  /* front, no card info: reuse the previous exercise when this front is an Undo, else pick from the bag */
  function frontNoInfo() {
    var log = logGet(), n = log.length, now = Date.now(), last = log[n - 1], prev = log[n - 2], cut = -1, af, st;
    if (!window.__mcatForce && last) {
      if (last.side === 'f' && last.c !== concept && prev && prev.side === 'b' && prev.c === concept && now - prev.t < UNDO_MS) { cut = n - 2; }
      else if (last.side === 'b' && last.c === concept && now - last.t < UNDO_MS) { cut = n - 1; }
      af = cut > 0 ? log[cut - 1] : null;
      if (!af || af.side !== 'f' || af.c !== concept || !validPick(af)) { cut = -1; }
    }
    if (cut >= 0) {
      if (last.side === 'f') { writeBag(last.c, last.bag || null); }   /* give B back the exercise it had popped */
      af.t = now;
      logSet(log.slice(0, cut));
      st = mkState(af.st.id, af.st.order, af.st.au, af.st.sf);
      st.hide = !!af.st.hide;
      save(st);
      return st;
    }
    var pre = readBag(concept);
    st = newState(null);
    save(st);
    var entry = { c: concept, side: 'f', t: now, st: { id: st.id, order: st.order, au: st.au, sf: st.sf, hide: st.hide }, bag: pre };
    if (last && last.side === 'f' && last.c === concept && now - last.t < SAME_MS) {   /* same front rendered again */
      entry.bag = last.bag || null; log[n - 1] = entry;
    } else { log.push(entry); }
    logSet(log);
    return st;
  }
  function logBack() {
    var log = logGet(), last = log[log.length - 1], now = Date.now();
    if (last && last.side === 'b' && last.c === concept && now - last.t < SAME_MS) { return; }
    log.push({ c: concept, side: 'b', t: now });
    logSet(log);
  }

  /* ---------- main ---------- */
  function start(info) {
    var st;
    if (MODE === 'front') {
      lessonPending(false);
      if (info) { st = newState(info); save(st); } else { st = frontNoInfo(); }
    } else {
      if (!info) { logBack(); }
      st = load();
      if (!st && isLessonPending()) { st = null; }   /* revealed on the lesson: no exercise was shown, so none is picked here */
      else if (!st) { st = newState(info); save(st); }
    }
    if (st) { render(byId(st.id), st); }
    else {
      while (root.firstChild) { root.removeChild(root.firstChild); }
      root.appendChild(el('div', 'hint revealed', 'You revealed before the exercise. Rate Again to see an exercise next time.'));
    }
    if (back) {
      var les = document.getElementById('mcat-lesson'), mn = document.getElementById('mcat-mnem');
      var lbody = les && les.querySelector('.lbody');
      if (lbody && !lbody.querySelector('.lcopy')) {   /* from the raw field, before mnemonics move out and buttons are added */
        lbody.insertBefore(lessonCopyRow(lbody.innerHTML), lbody.firstChild);
      }
      setupMnemonics(); wireLessonAudio(les); tlMark(les); typeset(les);
      wirePanel(les, 'Lesson', 'Hide lesson'); labPanel(les); wirePanel(mn, 'Mnemonics', 'Hide mnemonics');
      if (!st && les) { les.setAttribute('data-noscroll', '1'); les.open = true; }   /* the message stays in view above the lesson */
    }
  }
  /* back panels (Lesson, Mnemonics): opening scrolls the panel's top into view and the button reads "Hide ..."; a quiet
     "Back to answer" at the end closes it and returns to the answer */
  function wirePanel(det, shut, open) {
    if (!det || !det.addEventListener) { return; }
    var lbl = det.querySelector('.lbtn');
    var back2 = el('div', 'lback'), b = el('div', 'btn-quiet', 'Back to answer');
    tap(b, function () {
      det.open = false;
      var a = document.getElementById('answer') || root, top = a.getBoundingClientRect().top;
      window.__mcatUserScrolled = true;
      window.scrollTo(0, Math.max(0, (window.pageYOffset || 0) + top - 16));
    });
    back2.appendChild(b); det.appendChild(back2);
    /* back: a tap anywhere in an open panel does nothing (it used to reach AnkiMobile's tap zones); only its summary and
       Back to answer act. Again after opening, once typesetting has added its own elements. */
    tapInside(det);
    det.addEventListener('toggle', function () {
      if (lbl) { lbl.textContent = det.open ? open : shut; }
      if (!det.open) { return; }
      /* images and wide formulas of the closed panel can only be measured once it is open */
      imgScan(det); fitMath(det); tapInside(det);
      setTimeout(function () { tapInside(det); }, 1500);
      if (det.getAttribute('data-noscroll')) { det.removeAttribute('data-noscroll'); return; }
      var sm = det.querySelector('summary');
      setTimeout(function () { window.scrollTo(0, Math.max(0, (window.pageYOffset || 0) + sm.getBoundingClientRect().top - 12)); }, 0);
    });
  }
  var lessonSrc = document.getElementById('mcat-lesson-src');
  cardInfo(function (info) {
    /* first-time lesson only for a concept never studied: no Studied mark from the push,
       no trace on this device, and not a reviewed card when the card type is known */
    var studiedEl = document.getElementById('mcat-studied');
    var studied = !!(studiedEl && studiedEl.textContent.replace(/\s+/g, ''));
    if (MODE === 'front' && !studied && lessonSrc && lessonSrc.textContent.replace(/\s+/g, '') && !introduced()) {
      if (info && info.type !== 0) { markIntroduced(); start(info); }   /* already reviewed elsewhere: no lesson */
      else { showLesson(lessonSrc, function () { markIntroduced(); start(info); }); }
    } else { start(info); }
    /* Every new card front (a lesson or an exercise) opens at its very top: AnkiMobile reuses the web view and keeps
       the previous card's scroll offset. */
    if (MODE === 'front') { toTop(); }
  });
})(typeof MCAT_MODE === 'undefined' ? 'front' : MCAT_MODE);
