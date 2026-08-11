/* ============================================================
   Akkusativ или Dativ — Wechselpräpositionen
   ============================================================ */
(function () {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

  /* ---------- прогресс + шапка ---------- */
  const bar = $('#progressBar'), nav = $('#nav');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
    nav.classList.toggle('stuck', scrollY > 40);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- появление ---------- */
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [];
      setTimeout(() => el.classList.add('in'), reduced ? 0 : Math.min(Math.max(sibs.indexOf(el), 0), 6) * 75);
      io.unobserve(el);
    });
  }, { threshold: .12, rootMargin: '0px 0px -60px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- побуквенный заголовок ---------- */
  $$('[data-split]').forEach((el, k) => {
    const t = el.textContent; el.textContent = '';
    let d = 200 + k * 380;
    [...t].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch;
      s.style.animationDelay = (reduced ? 0 : d) + 'ms';
      d += 45; el.appendChild(s);
    });
  });

  /* ---------- счётчики ---------- */
  const cio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.to, dur = reduced ? 0 : 1200, t0 = performance.now();
      (function tick(t) {
        const p = dur ? Math.min(1, (t - t0) / dur) : 1;
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('ru-RU');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
      cio.unobserve(el);
    });
  }, { threshold: .5 });
  $$('.count').forEach(el => cio.observe(el));

  /* ============================================================
     1. МНОГОСТУПЕНЧАТАЯ СЦЕНА: МЯЧ И КОРОБКА
     ============================================================ */
  const ballWrap = $('#ballWrap'), ball = $('#ball'), box = $('#box'), arc = $('#arc');
  const capQ = $('#capQ'), capDe = $('#capDe'), capRu = $('#capRu'), caption = $('#caption');
  const steps = $$('#steps .st');
  const throwBtn = $('#throwBtn'), restBtn = $('#restBtn');
  let busy = false;

  const OUT = 'translate(140px,260px)';
  const IN = 'translate(452px,252px)';

  const setStep = n => steps.forEach(s => s.classList.toggle('on', +s.dataset.i <= n));
  const lock = v => { busy = v; throwBtn.disabled = v; restBtn.disabled = v; };

  async function playThrow() {
    if (busy) return;
    lock(true);

    // ступень 1 — исходное положение
    caption.className = 'stage-caption';
    capQ.textContent = 'СТАДИЯ 1';
    capDe.textContent = 'Мяч снаружи. Коробка пустая.';
    capRu.textContent = '';
    arc.classList.remove('show');
    ballWrap.style.transition = 'none';
    ball.style.transition = 'none';
    ballWrap.style.transform = OUT;
    ball.style.transform = 'translateY(0)';
    void ballWrap.offsetWidth;
    setStep(1);
    await wait(480);

    // ступень 2 — бросок
    capQ.textContent = 'СТАДИЯ 2';
    capDe.textContent = 'Бросок. Объект пошёл по дуге.';
    arc.classList.add('show');
    setStep(2);
    await wait(240);

    ballWrap.style.transition = '';
    ball.style.transition = '';
    ball.classList.add('spin');
    ballWrap.style.transform = IN;
    ball.style.transform = 'translateY(-105px)';
    await wait(470);
    ball.style.transform = 'translateY(0)';
    await wait(490);
    ball.classList.remove('spin');

    // ступень 3 — приземление
    box.classList.add('hit');
    setStep(3);
    capQ.textContent = 'СТАДИЯ 3';
    capDe.textContent = 'Мяч сменил место. Был снаружи — стал внутри.';
    await wait(480);
    box.classList.remove('hit');

    // ступень 4 — падеж
    setStep(4);
    caption.className = 'stage-caption akk';
    capQ.textContent = 'WOHIN? — КУДА? → AKKUSATIV';
    capDe.innerHTML = 'Ich werfe den Ball in <b>die</b> Kiste.';
    capRu.textContent = 'Я бросаю мяч в коробку. Место изменилось — винительный падеж.';
    lock(false);
  }

  async function playRest() {
    if (busy) return;
    lock(true);
    arc.classList.remove('show');
    ballWrap.style.transition = 'none';
    ball.style.transition = 'none';
    ballWrap.style.transform = IN;
    ball.style.transform = 'translateY(0)';
    void ballWrap.offsetWidth;
    ballWrap.style.transition = '';
    ball.style.transition = '';

    setStep(0);
    caption.className = 'stage-caption';
    capQ.textContent = 'СТАДИЯ 1';
    capDe.textContent = 'Мяч уже внутри. Никто его не трогает.';
    capRu.textContent = '';
    await wait(700);

    // лёгкое «дыхание» на месте — движения места нет
    if (!reduced) {
      ball.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' }],
        { duration: 900, easing: 'ease-in-out' }
      );
    }
    setStep(2);
    capQ.textContent = 'СТАДИЯ 2';
    capDe.textContent = 'Он может шевелиться. Но место не меняет.';
    await wait(950);

    setStep(4);
    caption.className = 'stage-caption dat';
    capQ.textContent = 'WO? — ГДЕ? → DATIV';
    capDe.innerHTML = 'Der Ball liegt in <b>der</b> Kiste.';
    capRu.textContent = 'Мяч лежит в коробке. Место не менялось — дательный падеж.';
    lock(false);
  }

  let touched = false;
  throwBtn.addEventListener('click', () => { touched = true; playThrow(); });
  restBtn.addEventListener('click', () => { touched = true; playRest(); });

  // автозапуск один раз, когда сцена попадает в экран — и только если её ещё не трогали
  const sio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      sio.disconnect();
      if (!touched && !busy) playThrow();
    });
  }, { threshold: .45 });
  sio.observe($('#stage'));

  /* ============================================================
     2. ДЕРЕВО РЕШЕНИЙ
     ============================================================ */
  const treeNodes = { n1: $('#n1'), n2: $('#n2'), n3: $('#n3'), n4: $('#n4'), n5: $('#n5'), n6: $('#n6') };
  const treeLines = { l1: $('#l1'), l2: $('#l2'), l3: $('#l3'), l4: $('#l4'), l5: $('#l5') };

  function treeReset() {
    Object.values(treeNodes).forEach(n => n.className.baseVal = n.className.baseVal.replace(/ (on|a|d|n)\b/g, ''));
    Object.values(treeLines).forEach(l => l.className.baseVal = 'tl');
  }
  const addC = (el, c) => { el.className.baseVal += ' ' + c; };

  async function runTree(kind) {
    treeReset();
    const seq = kind === 'a'
      ? [[treeNodes.n1, 'on n'], [treeLines.l1, 'on'], [treeNodes.n2, 'on n'], [treeLines.l2, 'on a'], [treeNodes.n3, 'on a'], [treeLines.l4, 'on a'], [treeNodes.n5, 'on a']]
      : [[treeNodes.n1, 'on n'], [treeLines.l1, 'on'], [treeNodes.n2, 'on n'], [treeLines.l3, 'on d'], [treeNodes.n4, 'on d'], [treeLines.l5, 'on d'], [treeNodes.n6, 'on d']];
    for (const [el, cls] of seq) { addC(el, cls); await wait(320); }
  }
  $('#treeAkk').addEventListener('click', () => runTree('a'));
  $('#treeDat').addEventListener('click', () => runTree('d'));

  const tio = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { runTree('a'); tio.disconnect(); } });
  }, { threshold: .4 });
  tio.observe($('#tree'));

  /* ============================================================
     3. КАРТА ДЕВЯТИ ПРЕДЛОГОВ
     ============================================================ */
  const PREPS = [
    { p: 'in', ru: 'внутри', x: 260, y: 262, de: 'in der Kiste', behind: false, two: false },
    { p: 'auf', ru: 'на поверхности', x: 260, y: 205, de: 'auf der Kiste', behind: false, two: false },
    { p: 'unter', ru: 'под', x: 260, y: 322, de: 'unter der Kiste', behind: false, two: false },
    { p: 'über', ru: 'над, не касаясь', x: 260, y: 152, de: 'über der Kiste', behind: false, two: false },
    { p: 'neben', ru: 'рядом, сбоку', x: 380, y: 268, de: 'neben der Kiste', behind: false, two: false },
    { p: 'an', ru: 'вплотную к стенке', x: 182, y: 268, de: 'an der Kiste', behind: false, two: false },
    { p: 'vor', ru: 'перед', x: 230, y: 322, de: 'vor der Kiste', behind: false, two: false },
    { p: 'hinter', ru: 'позади', x: 292, y: 208, de: 'hinter der Kiste', behind: true, two: false },
    { p: 'zwischen', ru: 'между двумя', x: 328, y: 262, de: 'zwischen den Kisten', behind: false, two: true }
  ];

  const dot = $('#dot'), dotBack = $('#dotBack'), box2 = $('#box2'), mapLabel = $('#mapLabel');
  const prepList = $('#prepList');

  PREPS.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = 'pchip' + (i === 0 ? ' on' : '');
    b.type = 'button';
    b.innerHTML = `<b>${o.p}</b><i>${o.ru}</i>`;
    b.addEventListener('click', () => selectPrep(i, b));
    prepList.appendChild(b);
  });

  function selectPrep(i, btn) {
    const o = PREPS[i];
    $$('.pchip', prepList).forEach(x => x.classList.remove('on'));
    btn.classList.add('on');
    box2.classList.toggle('on', o.two);
    if (o.behind) {
      dot.classList.add('hide');
      dotBack.classList.add('show');
      dotBack.setAttribute('cx', o.x); dotBack.setAttribute('cy', o.y);
    } else {
      dot.classList.remove('hide');
      dotBack.classList.remove('show');
      dot.setAttribute('cx', o.x); dot.setAttribute('cy', o.y);
    }
    mapLabel.textContent = o.de;
  }
  selectPrep(0, $('.pchip', prepList));

  /* ============================================================
     4. МАТРИЦА + СТОЛБЧАТЫЙ ГРАФИК
     ============================================================ */
  const mio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.chg', $('#matrix')).forEach((c, i) =>
        setTimeout(() => c.classList.add('pulse'), reduced ? 0 : 220 * i));
      mio.unobserve(e.target);
    });
  }, { threshold: .45 });
  mio.observe($('#matrix'));

  const bio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.bar').forEach((b, i) => setTimeout(() => {
        b.style.height = b.dataset.val + '%';
        b.classList.add('go');
      }, reduced ? 0 : 260 * i));
      bio.unobserve(e.target);
    });
  }, { threshold: .5 });
  bio.observe($('#bars'));

  /* ---------- слияния ---------- */
  const FUS = [
    { a: 'in + das', e: 'ins', c: 'a' }, { a: 'in + dem', e: 'im', c: 'd' },
    { a: 'an + das', e: 'ans', c: 'a' }, { a: 'an + dem', e: 'am', c: 'd' },
    { a: 'auf + das', e: 'aufs', c: 'a' }, { a: 'vor + dem', e: 'vorm', c: 'd' },
    { a: 'über + das', e: 'übers', c: 'a' }, { a: 'hinter + dem', e: 'hinterm', c: 'd' }
  ];
  $('#fusGrid').innerHTML = FUS.map(f =>
    `<div class="fus ${f.c}"><p class="raw">${f.a}</p><p class="eq">${f.e}</p>
     <span class="cs">${f.c === 'a' ? 'AKKUSATIV' : 'DATIV'}</span></div>`).join('');

  /* ============================================================
     5. ПАРЫ ГЛАГОЛОВ
     ============================================================ */
  const PAIRS = [
    { a: 'legen', ar: 'класть', af: 'legte · gelegt', d: 'liegen', dr: 'лежать', df: 'lag · gelegen' },
    { a: 'stellen', ar: 'ставить', af: 'stellte · gestellt', d: 'stehen', dr: 'стоять', df: 'stand · gestanden' },
    { a: 'setzen', ar: 'сажать', af: 'setzte · gesetzt', d: 'sitzen', dr: 'сидеть', df: 'saß · gesessen' },
    { a: 'hängen', ar: 'вешать', af: 'hängte · gehängt', d: 'hängen', dr: 'висеть', df: 'hing · gehangen' },
    { a: 'stecken', ar: 'сунуть', af: 'steckte · gesteckt', d: 'stecken', dr: 'торчать', df: 'steckte · gesteckt' }
  ];
  $('#pairs').innerHTML = PAIRS.map(p => `
    <div class="pair reveal">
      <div class="pv a"><span class="de">${p.a}</span><span class="ru">${p.ar} · есть движение</span><span class="fm">${p.af}</span></div>
      <div class="parrow">
        <svg viewBox="0 0 74 20"><path d="M4 10 H62 M54 4 L64 10 L54 16"/></svg>
        <small>AKK → DAT</small>
      </div>
      <div class="pv d"><span class="de">${p.d}</span><span class="ru">${p.dr} · движения нет</span><span class="fm">${p.df}</span></div>
    </div>`).join('');
  $$('#pairs .reveal').forEach(el => io.observe(el));

  /* ============================================================
     6. ТРЕНАЖЁР
     ============================================================ */
  const CATS = ['Wohin / Wo', 'Глаголы-пары', 'Движение внутри', 'Слияния'];
  const QUIZ = [
    { c: 0, t: 'Ich stelle die Vase auf <u></u> Tisch.', o: ['den', 'dem'], k: 0,
      e: 'Ставлю — значит объект меняет место. Wohin? → Akkusativ, <b>auf den Tisch</b>.' },
    { c: 0, t: 'Die Vase steht auf <u></u> Tisch.', o: ['den', 'dem'], k: 1,
      e: 'Стоит — состояние, место не меняется. Wo? → Dativ, <b>auf dem Tisch</b>.' },
    { c: 1, t: 'Häng das Bild an <u></u> Wand!', o: ['die', 'der'], k: 0,
      e: 'hängen в значении «вешать» — движение. Akkusativ: <b>an die Wand</b>.' },
    { c: 1, t: 'Das Bild hängt an <u></u> Wand.', o: ['die', 'der'], k: 1,
      e: 'Тот же глагол, но здесь «висит» — покой. Dativ: <b>an der Wand</b>. В прошедшем будет hing, а не hängte.' },
    { c: 2, t: 'Ich laufe <u></u> Park. (бегаю кругами в парке)', o: ['in den', 'im'], k: 1,
      e: 'Ноги двигаются, но границу парка ты не пересекаешь. Место то же → Dativ, <b>im Park</b>.' },
    { c: 2, t: 'Die Kinder spielen <u></u> Garten.', o: ['in den', 'im'], k: 1,
      e: 'Играют внутри сада, никуда не переезжают. Dativ: <b>im Garten</b>.' },
    { c: 3, t: 'Er legt das Buch <u></u> Regal.', o: ['ins', 'im'], k: 0,
      e: 'legen — действие, книга меняет место. Склейка in + das = <b>ins Regal</b>.' },
    { c: 3, t: 'Am Abend geht sie <u></u> Kino.', o: ['ins', 'im'], k: 0,
      e: 'gehen — движение из точки А в точку Б. in + das = <b>ins Kino</b>. «Im Kino» значило бы «внутри кинотеатра».' }
  ];

  const qText = $('#qText'), qOpts = $('#qOpts'), qFb = $('#qFb'), qNext = $('#qNext'),
        qCount = $('#qCount'), qCat = $('#qCat'), qBar = $('#qBar'),
        resChart = $('#resChart'), dfg = $('#dfg'), dtxt = $('#dtxt'), resNote = $('#resNote');

  const stats = CATS.map(() => ({ ok: 0, total: 0 }));
  let qi = 0, answered = false, score = 0;

  resChart.innerHTML = CATS.map((c, i) =>
    `<div class="rrow"><span class="rl">${c}</span><span class="rt"><span class="rf" id="rf${i}"></span></span><span class="rv" id="rv${i}">—</span></div>`).join('');

  function drawChart() {
    stats.forEach((s, i) => {
      const pct = s.total ? Math.round((s.ok / s.total) * 100) : 0;
      $('#rf' + i).style.width = (s.total ? pct : 0) + '%';
      $('#rv' + i).textContent = s.total ? pct + '%' : '—';
    });
    const done = stats.reduce((a, s) => a + s.total, 0);
    const pct = done ? Math.round((score / done) * 100) : 0;
    dfg.style.strokeDashoffset = 327 - (327 * pct) / 100;
    dfg.style.stroke = pct >= 75 ? 'var(--dat)' : pct >= 50 ? 'var(--sun-ink)' : 'var(--akk)';
    dtxt.textContent = pct + '%';
    if (done) {
      const weak = stats.map((s, i) => ({ i, r: s.total ? s.ok / s.total : 1 }))
        .filter(x => stats[x.i].total).sort((a, b) => a.r - b.r)[0];
      resNote.innerHTML = done < QUIZ.length
        ? `Отвечено ${done} из ${QUIZ.length}. Продолжай — картина уточняется.`
        : (pct === 100
          ? 'Все восемь. Механизм ты поймал: вопрос Wohin/Wo решает всё.'
          : `Слабое место — <b>${CATS[weak.i]}</b>. Вернись к этому блоку и пройди квиз заново.`);
    }
  }

  function render() {
    if (qi >= QUIZ.length) {
      qCount.textContent = QUIZ.length + ' / ' + QUIZ.length;
      qCat.textContent = 'готово';
      qBar.style.width = '100%';
      qText.textContent = score === QUIZ.length
        ? 'Восемь из восьми. Wohin и Wo больше тебя не поймают.'
        : `Результат: ${score} из ${QUIZ.length}. Посмотри на график — там видно, что чинить.`;
      qOpts.innerHTML = '';
      qFb.textContent = '';
      qNext.textContent = 'ПРОЙТИ ЗАНОВО';
      qNext.onclick = () => {
        qi = 0; score = 0; stats.forEach(s => { s.ok = 0; s.total = 0; });
        qNext.onclick = next; drawChart(); render();
      };
      return;
    }
    const q = QUIZ[qi];
    answered = false;
    qCount.textContent = (qi + 1) + ' / ' + QUIZ.length;
    qCat.textContent = CATS[q.c];
    qBar.style.width = (qi / QUIZ.length) * 100 + '%';
    qText.innerHTML = q.t;
    qFb.textContent = '';
    qNext.textContent = 'ДАЛЬШЕ';
    qOpts.innerHTML = '';
    q.o.forEach((opt, i) => {
      const b = document.createElement('button');
      b.className = 'qo'; b.type = 'button'; b.textContent = opt;
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const btns = $$('.qo', qOpts);
        btns.forEach(x => x.disabled = true);
        btns[q.k].classList.add('ok');
        stats[q.c].total++;
        if (i === q.k) { score++; stats[q.c].ok++; qFb.innerHTML = '✓ ' + q.e; }
        else { b.classList.add('no'); qFb.innerHTML = '✗ ' + q.e; }
        // подставляем правильную форму прямо в предложение
        const slot = $('u', qText);
        if (slot) { slot.textContent = q.o[q.k]; slot.style.borderBottomColor = 'var(--dat)'; }
        drawChart();
      });
      qOpts.appendChild(b);
    });
  }

  function next() {
    if (!answered) {
      qFb.innerHTML = 'Сначала выбери вариант. Угадать — тоже вариант.';
      return;
    }
    qi++; render();
  }
  qNext.onclick = next;
  render();
  drawChart();

})();
