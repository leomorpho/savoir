  /* Interactive scenes and models: build.py puts this into template/core.js (ES5 like the rest).
     item.scene: the question itself is generated and shown with a 3D scene; the back acts out your answer, then the right one.
     item.demo:  an ordinary exercise whose back ends with a 3D demonstration. */
  function labSlot(box) { var s = el('div', 'labslot'); box.appendChild(s); return s; }
  function labButtons(box, list, play) {
    var row = el('div', 'labbtns');
    list.forEach(function (x) { var b = el('div', 'btn-quiet', '▶ ' + x.name); tap(b, function () { play(x); }); row.appendChild(b); });
    box.appendChild(row);
  }
  function labPart(box, title, text) {
    var d = el('div', 'why'); d.appendChild(el('span', 'labpart', title)); rich(d, text); box.appendChild(d);
  }
  function rScene(box, item, st) {
    var L = window.@@LAB@@;
    if (!L) { addHead(box, item); box.appendChild(el('div', 'hint', 'The 3D scene could not be loaded.')); return; }
    if (typeof st.seed !== 'number') { st.seed = Math.floor(Math.random() * 1e9); save(st); }
    var r = L.ask(item.scene, st.seed), k = concept + ':' + item.id + ':' + st.seed;
    var picked = st.click !== null && st.click !== undefined, wrong = picked && st.click !== r.key;
    st.order = r.order;
    rChoice(box, { type: item.type, id: item.id, scene: item.scene, q: r.q }, st, { texts: r.texts, key: r.key, expl: r.expl, badNote: 'Your answer', okNote: mineNote,
      after: function (b) {
        var slot = labSlot(b), yours = { a: r.answers[st.click], lead: 'Your answer' }, right = { a: r.answers[r.key], lead: wrong ? 'Right answer' : '' };
        if (!back) { L.mount(slot, k + ':front', item.scene, st.seed, null, r.read); return; }
        L.mount(slot, k + ':back', item.scene, st.seed, wrong ? [yours, right] : [right]);
        labButtons(b, wrong ? [{ name: 'Your answer', x: yours }, { name: 'Right answer', x: right }] : [{ name: 'Watch again', x: right }],
          function (c) { L.mount(slot, k + ':' + c.name + ':' + Date.now(), item.scene, st.seed, [c.x]); });
      } });
    if (back) { labPart(box, 'Why', r.idea); labPart(box, 'In practice', r.real); }
  }
  function addDemo(box, item) {
    var L = window.@@LAB@@, d = item.demo, k = concept + ':' + item.id;
    if (!L) { return; }
    var slot = labSlot(box);
    L.mount(slot, k + ':demo:' + Date.now(), d.scene, d.round, [{ a: d.play, lead: '' }]);
    labButtons(box, [{ name: 'Watch again' }], function () { L.mount(slot, k + ':' + Date.now(), d.scene, d.round, [{ a: d.play, lead: '' }]); });
  }
  /* A hands-on model (lab.js). The front asks for something in one sentence and the learner answers by setting the model up.
     The back sets it up right, says why, and stays touchable. */
  function copyOf(c) { return JSON.parse(JSON.stringify(c)); }
  function rTask(box, item, st) {
    var L = window.@@LAB@@;
    addHead(box, item);
    if (!L) { box.appendChild(el('div', 'q', item.q)); if (back) { box.appendChild(rel('div', 'ans', item.a)); } return; }
    if (typeof st.seed !== 'number') { st.seed = Math.floor(Math.random() * 1e9); save(st); }
    item.why = '';   /* the general reason is for readers without the model; here the round's own reason is shown */
    var t = L.task(item.model, item.task, st.seed), k = concept + ':' + item.id + ':' + st.seed;
    box.appendChild(rel('div', 'q', t.q));
    var goals = t.goals(back ? st.cfg : null), into = back ? verdictOne(box, !!st.cfg, t.solved(st.cfg)) : box;
    if (goals.length) {   /* the back ticks or crosses each goal for the learner's own setup */
      var ul = el('ul', 'labgoals');
      goals.forEach(function (g) { ul.appendChild(el('li', g.ok === null ? '' : g.ok ? 'yes' : 'no', g.t)); });
      into.appendChild(ul);
    }
    if (!back) {
      L.lab(labSlot(box), k, item.model, t.s, { judge: t.solved, note: 'Rate yourself on your first answer.', cfg: st.cfg ? copyOf(st.cfg) : null, onChange: function (c) { st.cfg = c; save(st); } });
      return;
    }
    var ok = t.solved(st.cfg), slot = labSlot(box), api = null;
    /* The box says it all: right or wrong, what the learner's own setup led to, and what the right one is. */
    function part(title, html) {   /* our own text from model.js: it marks the names of controls with <kbd> */
      var d = el('div', 'labwhy'), s = el('span');
      if (title) { d.appendChild(el('span', 'labpart', title)); }
      s.innerHTML = html; d.appendChild(s); into.appendChild(d);
    }
    function answer() {
      part(st.cfg && !ok ? 'The answer' : '', t.why);
      api = L.lab(slot, k + ':back', item.model, t.s, { judge: t.solved, cfg: t.answer, attempt: st.cfg ? copyOf(st.cfg) : null, open: true, note: 'This is the answer. You can keep changing it.' });
      if (api) { api.run(); }
    }
    if (!st.cfg || ok) { answer(); }
    else {
      L.outcome(slot, item.model, t.s, st.cfg).then(function (end) {
        var text = t.miss(st.cfg) || (end && end.text);
        if (text) { part('What went wrong', text); }
        answer();
      });
    }
    if (st.cfg && !ok && !t.s.hidden) {
      labButtons(box, [{ name: 'Your setup', c: st.cfg }, { name: 'Answer', c: t.answer }], function (x) {
        var n = box.querySelector('.labnote');
        if (n) { n.textContent = 'This is ' + (x.c === st.cfg ? 'your setup' : 'the answer') + '. You can keep changing it.'; }
        if (api) { api.set(copyOf(x.c)); api.run(); }
      });
    }
    labPart(box, 'In practice', t.real);
  }
  function addLab(box, item) {
    var L = window.@@LAB@@, a;
    if (!L) { return; }
    a = L.lab(labSlot(box), concept + ':' + item.id, item.lab.model, copyOf(item.lab.cfg), { open: true });
    if (a) { a.run(); }
  }
  /* The models inside a lesson (first time, and in the Lesson panel on the back). Their text stays when 3D is missing. */
  function labFigures(box) {
    var L = window.@@LAB@@, figs = L ? box.querySelectorAll('.labfig') : [], i, p, api;
    for (i = 0; i < figs.length; i++) {
      p = figs[i].getAttribute('data-lab').split(':');
      figs[i].textContent = '';
      api = L.lab(figs[i], concept + ':fig:' + p[1], p[0], copyOf(L.figure(p[0], p[1])), { open: true });
      if (!api) { return; }
    }
  }
  /* The sounding animations of a lesson (cards/player.js), for decks that have them. Their text stays without the script. */
  function animFigures(box) {
    var L = window.@@LAB@@, figs = L && L.animate ? box.querySelectorAll('.animfig') : [], i;
    for (i = 0; i < figs.length; i++) { L.animate(figs[i], JSON.parse(figs[i].getAttribute('data-anim'))); }
  }
  /* Back of a listening exercise: what sounded, drawn as it plays again. The deck decides whether it can draw this one. */
  function addReveal(box, item, st) {
    var L = window.@@LAB@@, slot;
    if (!L || !L.reveal || !item.audio) { return; }
    slot = el('div', 'revealslot');
    if (L.reveal(slot, item, item.audio.notes ? playSpec(item, st) : null, st)) { box.appendChild(slot); }
  }
  function labPanel(det) {
    var done = false;
    function go() { if (det.open && !done) { done = true; labFigures(det); animFigures(det); tapInside(det); } }
    if (det) { det.addEventListener('toggle', go); go(); }
  }
