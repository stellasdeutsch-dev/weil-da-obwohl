/* ============================================================
   Stellas Deutsch: weil / da / obwohl
   ============================================================ */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- 1. Прогресс скролла + залипающая шапка ---------- */
  const bar = $('#progressBar');
  const nav = $('#nav');
  function onScroll() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    nav.classList.toggle('stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Бесконечная лента талона ---------- */
  const track = $('.ticket-track');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- 3. Появление по скроллу ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal')) : [];
      const idx = Math.max(0, sibs.indexOf(el));
      setTimeout(() => el.classList.add('in'), reduced ? 0 : Math.min(idx, 6) * 80);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- 4. Побуквенное появление заголовков ---------- */
  $$('[data-split]').forEach((el, k) => {
    const text = el.textContent.trim();
    el.textContent = '';
    let d = k * 140;
    /* слова целиком в inline-block: строка переносится только между словами */
    text.split(/\s+/).forEach((word, wi) => {
      if (wi) { el.appendChild(document.createTextNode(' ')); d += 42; }
      const w = document.createElement('span');
      w.className = 'wd';
      word.split('').forEach(ch => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.animationDelay = (reduced ? 0 : d) + 'ms';
        d += 42;
        w.appendChild(s);
      });
      el.appendChild(w);
    });
  });

  /* ---------- 5. Параллакс облаков и самолёта ---------- */
  if (!reduced) {
    const par = $$('[data-par]');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        par.forEach(el => {
          const k = parseFloat(el.dataset.par);
          el.style.transform = `translate3d(${y * k * 0.25}px, ${y * k * -0.55}px, 0)` +
            (el.classList.contains('plane') ? ' rotate(-8deg)' : '');
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- 6. Счётчики ---------- */
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const to = parseInt(el.dataset.to, 10);
      const dur = reduced ? 0 : 1200;
      const t0 = performance.now();
      (function tick(t) {
        const p = dur ? Math.min(1, (t - t0) / dur) : 1;
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased).toLocaleString('ru-RU');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('.count').forEach(el => cio.observe(el));

  /* ---------- 7. Наклон карточек ---------- */
  if (!reduced && window.matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', ev => {
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    /* магнитные кнопки */
    $$('.magnet').forEach(btn => {
      btn.addEventListener('mousemove', ev => {
        const r = btn.getBoundingClientRect();
        const x = ev.clientX - r.left - r.width / 2;
        const y = ev.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.16}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ============================================================
     8. ГЛАВНАЯ АНИМАЦИЯ: глагол улетает в конец (FLIP)
     ============================================================ */
  const row = $('#flipRow');
  const flipBtn = $('#flipBtn');
  const labTag = $('#labTag');
  const labCap = $('#labCap');
  const labFlag = $('#labFlag');
  let isSub = false;

  function flip(container, mutate) {
    const items = Array.from(container.children);
    const first = new Map(items.map(el => [el, el.getBoundingClientRect()]));
    mutate();
    if (reduced) return;
    items.forEach(el => {
      const f = first.get(el);
      const l = el.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (!dx && !dy) return;
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 750, easing: 'cubic-bezier(.66,0,.16,1)' }
      );
    });
  }

  if (row && flipBtn) {
    const conj = $('[data-role="conj"]', row);
    const subj = $('[data-role="subj"]', row);
    const verb = $('[data-role="verb"]', row);
    const rest = $('[data-role="rest"]', row);

    flipBtn.addEventListener('click', () => {
      isSub = !isSub;
      verb.classList.add('flying');
      flip(row, () => {
        if (isSub) {
          conj.classList.remove('is-hidden');
          row.append(conj, subj, rest, verb);
        } else {
          row.append(conj, subj, verb, rest);
          conj.classList.add('is-hidden');
        }
      });
      setTimeout(() => verb.classList.remove('flying'), 800);

      labTag.textContent = isSub ? 'ПРИДАТОЧНОЕ ПРЕДЛОЖЕНИЕ' : 'ГЛАВНОЕ ПРЕДЛОЖЕНИЕ';
      labTag.classList.toggle('sub', isSub);
      labFlag.style.left = isSub ? '72%' : '24%';
      flipBtn.innerHTML = isSub
        ? 'УБРАТЬ WEIL <span class="ar">➤</span>'
        : 'ДОБАВИТЬ WEIL <span class="ar">➤</span>';
      labCap.innerHTML = isSub
        ? 'Появился союз, и глагол <b>bin</b> уехал в самый конец. Так работают все три: weil, da, obwohl.'
        : 'Глагол <b>bin</b> сидит на втором месте. Обычное предложение.';
    });
  }

  /* ============================================================
     9. КОНСТРУКТОР ПРЕДЛОЖЕНИЙ
     ============================================================ */
  const TASKS = [
    {
      task: 'Соберите: “Я остаюсь дома, <b>потому что</b> у меня нет времени”.',
      answer: ['weil', 'ich', 'keine', 'Zeit', 'habe'],
      hint: 'habe уезжает в конец. Всегда.'
    },
    {
      task: 'Соберите: “<b>Хотя</b> идёт дождь, я иду гулять”.',
      answer: ['Obwohl', 'es', 'regnet,', 'gehe', 'ich', 'spazieren'],
      hint: 'Придаточное впереди, значит сразу после запятой выходит глагол gehe.'
    },
    {
      task: 'Соберите: “<b>Так как</b> уже поздно, я иду домой”.',
      answer: ['Da', 'es', 'spät', 'ist,', 'gehe', 'ich', 'nach', 'Hause'],
      hint: 'ist в конце придаточного, gehe сразу после запятой.'
    }
  ];

  const bSlot = $('#buildSlot');
  const bBank = $('#buildBank');
  const bTask = $('#builderTask');
  const bFb = $('#builderFeedback');
  let tIdx = 0, placed = [];

  function shuffle(a) {
    const c = a.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c.join('|') === a.join('|') && a.length > 1 ? shuffle(a) : c;
  }

  function renderTask() {
    const t = TASKS[tIdx];
    placed = [];
    bTask.innerHTML = t.task;
    bSlot.className = 'build-slot';
    bSlot.innerHTML = '<span class="slot-ph">кликай по словам ниже</span>';
    bFb.textContent = '';
    bFb.className = 'tr-feedback';
    bBank.innerHTML = '';
    shuffle(t.answer).forEach(w => {
      const b = document.createElement('button');
      b.className = 'w';
      b.type = 'button';
      b.textContent = w;
      b.addEventListener('click', () => moveToSlot(b, w));
      bBank.appendChild(b);
    });
  }

  function moveToSlot(btn, word) {
    btn.remove();
    placed.push(word);
    const ph = $('.slot-ph', bSlot);
    if (ph) ph.remove();
    const chip = document.createElement('button');
    chip.className = 'w in-slot';
    chip.type = 'button';
    chip.textContent = word;
    chip.addEventListener('click', () => {
      const i = placed.lastIndexOf(word);
      if (i > -1) placed.splice(i, 1);
      chip.remove();
      const back = document.createElement('button');
      back.className = 'w';
      back.type = 'button';
      back.textContent = word;
      back.addEventListener('click', () => moveToSlot(back, word));
      bBank.appendChild(back);
      if (!placed.length) bSlot.innerHTML = '<span class="slot-ph">кликай по словам ниже</span>';
      bSlot.className = 'build-slot';
    });
    bSlot.appendChild(chip);
  }

  $('#builderReset').addEventListener('click', renderTask);

  $('#builderCheck').addEventListener('click', () => {
    const t = TASKS[tIdx];
    if (placed.length !== t.answer.length) {
      bSlot.className = 'build-slot err';
      bFb.className = 'tr-feedback err';
      bFb.textContent = 'Использованы не все слова. В немецком лишних не бывает.';
      return;
    }
    if (placed.join(' ') === t.answer.join(' ')) {
      bSlot.className = 'build-slot ok';
      bFb.className = 'tr-feedback ok';
      bFb.innerHTML = '✓ Верно. ' + t.hint + (tIdx < TASKS.length - 1 ? ' Дальше следующее.' : ' Все три собраны. Молодец.');
      if (tIdx < TASKS.length - 1) {
        tIdx++;
        setTimeout(renderTask, 1900);
      }
    } else {
      bSlot.className = 'build-slot err';
      bFb.className = 'tr-feedback err';
      bFb.innerHTML = '✗ Порядок не тот. Подсказка: ' + t.hint;
    }
  });

  renderTask();

  /* ============================================================
     10. КВИЗ + ЖИВОЙ ГРАФИК
     ============================================================ */
  const CATS = ['Выбор союза', 'Причина или уступка', 'Порядок слов', 'Придаточное впереди'];
  const QUIZ = [
    { c: 0, q: 'Ich bleibe zu Hause, ___ ich krank <code>bin</code>.', opts: ['weil', 'denn', 'aber'], ok: 0,
      exp: 'Глагол bin стоит в конце, значит нужен союз, который его туда отправляет. Denn так не умеет.' },
    { c: 0, q: 'Ich bleibe zu Hause, ___ ich <code>bin</code> krank.', opts: ['weil', 'denn'], ok: 1,
      exp: 'Здесь порядок как в обычном предложении: bin на втором месте. Так умеет только denn.' },
    { c: 1, q: 'Ich gehe spazieren, ___ ich müde bin.', opts: ['weil', 'obwohl', 'da'], ok: 1,
      exp: 'Гуляю несмотря на усталость. Это уступка. Weil сделал бы из тебя человека, который гуляет по причине усталости.' },
    { c: 1, q: 'Er kommt nicht, ___ er keine Zeit hat.', opts: ['weil', 'obwohl'], ok: 0,
      exp: 'Нет времени, поэтому не придёт. Прямая причина, обычный weil.' },
    { c: 2, q: 'Какой вариант правильный?', opts: ['…, weil ich habe keine Zeit.', '…, weil ich keine Zeit habe.'], ok: 1,
      exp: 'После weil глагол уезжает в самый конец. Habe идёт последним.' },
    { c: 2, q: 'А тут?', opts: ['…, obwohl regnet es.', '…, obwohl es regnet.'], ok: 1,
      exp: 'Схема одна на всех: союз + подлежащее + остальное + глагол. Es regnet превращается в es regnet, но уже в конце.' },
    { c: 3, q: 'Da ich krank bin, ___ zu Hause.', opts: ['ich bleibe', 'bleibe ich'], ok: 1,
      exp: 'Придаточное впереди занимает первое место целиком. Значит на втором месте глагол. Bleibe, потом ich.' },
    { c: 3, q: 'Obwohl ich müde bin, ___ spazieren.', opts: ['ich gehe', 'gehe ich'], ok: 1,
      exp: 'То же самое правило. После запятой сразу глагол, подлежащее следом.' }
  ];

  const qQ = $('#quizQ'), qO = $('#quizOpts'), qF = $('#quizFeedback'),
        qS = $('#quizScore'), qN = $('#quizNext'), qB = $('#quizBar'), qC = $('#quizCat'),
        resBars = $('#resBars'), gFg = $('#gFg'), gTxt = $('#gTxt'), resNote = $('#resNote');

  const stats = CATS.map(() => ({ ok: 0, total: 0 }));
  let qi = 0, score = 0, answered = false;

  resBars.innerHTML = CATS.map((c, i) =>
    `<div class="rrow"><span class="rl">${c}</span><span class="rt"><span class="rf" id="rf${i}"></span></span><span class="rv" id="rv${i}">-</span></div>`
  ).join('');

  function drawRes() {
    stats.forEach((s, i) => {
      const pct = s.total ? Math.round((s.ok / s.total) * 100) : 0;
      $('#rf' + i).style.width = (s.total ? pct : 0) + '%';
      $('#rv' + i).textContent = s.total ? pct + '%' : '-';
    });
    const done = stats.reduce((a, s) => a + s.total, 0);
    const pct = done ? Math.round((score / done) * 100) : 0;
    gFg.style.strokeDashoffset = 352 - (352 * pct) / 100;
    gFg.style.stroke = pct >= 75 ? 'var(--ok)' : pct >= 50 ? 'var(--terra-3)' : 'var(--bad)';
    gTxt.textContent = pct + '%';
    if (!done) return;
    if (done < QUIZ.length) {
      resNote.innerHTML = `Пройдено ${done} из ${QUIZ.length}. Курс держим.`;
    } else {
      const weak = stats.map((s, i) => ({ i, r: s.total ? s.ok / s.total : 1 }))
        .sort((a, b) => a.r - b.r)[0];
      resNote.innerHTML = pct === 100
        ? 'Восемь из восьми. Посадка мягкая.'
        : `Слабое место: <b>${CATS[weak.i]}</b>. Вернись к этому блоку и пройди заново.`;
    }
  }

  function renderQuiz() {
    if (qi >= QUIZ.length) {
      qQ.innerHTML = score === QUIZ.length
        ? 'Восемь из восьми. Глагол уехал в конец, и ты уехал вместе с ним.'
        : (score >= 5
          ? 'Неплохо. Основу поймал. Посмотри на график: там видно, что добить.'
          : 'Пока шатко. Вернись к разделу “Ошибки” и пройди квиз снова.');
      qO.innerHTML = '';
      qF.className = 'tr-feedback';
      qF.textContent = '';
      qC.textContent = 'готово';
      qS.textContent = score + ' / ' + QUIZ.length;
      qB.style.width = '100%';
      qN.innerHTML = 'ПРОЙТИ ЗАНОВО';
      qN.onclick = () => {
        qi = 0; score = 0;
        stats.forEach(s => { s.ok = 0; s.total = 0; });
        qN.onclick = next; drawRes(); renderQuiz();
      };
      return;
    }
    answered = false;
    const item = QUIZ[qi];
    qQ.innerHTML = item.q;
    qC.textContent = CATS[item.c];
    qF.textContent = '';
    qF.className = 'tr-feedback';
    qS.textContent = score + ' / ' + QUIZ.length;
    qB.style.width = (qi / QUIZ.length) * 100 + '%';
    qN.innerHTML = 'ДАЛЬШЕ <span class="ar">➤</span>';
    qO.innerHTML = '';
    item.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'qopt';
      b.type = 'button';
      b.innerHTML = o;
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const btns = $$('.qopt', qO);
        btns.forEach(x => x.disabled = true);
        btns[item.ok].classList.add('correct');
        stats[item.c].total++;
        if (i === item.ok) {
          score++; stats[item.c].ok++;
          qF.className = 'tr-feedback ok';
          qF.textContent = '✓ ' + item.exp;
        } else {
          b.classList.add('wrong');
          qF.className = 'tr-feedback err';
          qF.textContent = '✗ ' + item.exp;
        }
        qS.textContent = score + ' / ' + QUIZ.length;
        drawRes();
      });
      qO.appendChild(b);
    });
  }

  function next() {
    if (!answered && qi < QUIZ.length) {
      qF.className = 'tr-feedback err';
      qF.textContent = 'Сначала выбери вариант. Немецкий не любит, когда пропускают шаги.';
      return;
    }
    qi++;
    renderQuiz();
  }
  qN.onclick = next;
  renderQuiz();
  drawRes();

  /* ============================================================
     11. ПРОЛЁТЫ МЕЖДУ БЛОКАМИ
     ============================================================ */
  const fio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('go');
      fio.unobserve(e.target);
    });
  }, { threshold: .55 });
  $$('.flyby').forEach(el => fio.observe(el));

  /* ============================================================
     12. ДИАГРАММЫ: СЛОТЫ, ТАБЛИЦА, ШКАЛА
     ============================================================ */
  const gio = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      gio.unobserve(el);

      if (el.id === 'slotmap') {
        $$('.sm-s', el).forEach((s, i) =>
          s.style.transitionDelay = (reduced ? 0 : 70 * i) + 'ms');
        el.classList.add('go');
      }
      if (el.id === 'cmp') {
        $$('.cmp-c', el).forEach((c, i) =>
          c.style.transitionDelay = (reduced ? 0 : 45 * i) + 'ms');
        el.classList.add('go');
      }
      if (el.id === 'scale') {
        el.classList.add('go');
        $$('.scale-mark', el).forEach((m, i) => setTimeout(() => {
          m.style.left = m.dataset.pos + '%';
        }, reduced ? 0 : 180 + i * 260));
      }
    });
  }, { threshold: .35 });
  ['#slotmap', '#cmp', '#scale'].forEach(s => { const el = $(s); if (el) gio.observe(el); });

  /* ============================================================
     13. БОКОВОЙ МАРШРУТ: САМОЛЁТ ЛЕТИТ ПО ТРАССЕ
     ============================================================ */
  const rail = $('#rail');
  if (rail && !reduced) {
    const path = $('#railPath'), trail = $('#railTrail'),
          plane = $('#railPlane'), dotsG = $('#railDots'), label = $('#railLabel');
    const L = path.getTotalLength();
    trail.style.strokeDasharray = L;
    trail.style.strokeDashoffset = L;

    const STOPS = [
      { id: 'pravilo', name: 'ПРАВИЛО' },
      { id: 'troe', name: 'ТРИ СОЮЗА' },
      { id: 'formula', name: 'СХЕМА' },
      { id: 'podvoh', name: 'ПОДВОХ' },
      { id: 'sravnenie', name: 'ТАБЛИЦА' },
      { id: 'oshibki', name: 'ОШИБКИ' },
      { id: 'trener', name: 'ТРЕНАЖЁР' }
    ].map(s => ({ ...s, el: document.getElementById(s.id) })).filter(s => s.el);

    let from = 0, span = 1, dots = [];

    function layout() {
      const first = STOPS[0].el, last = $('.post.final') || STOPS[STOPS.length - 1].el;
      from = first.offsetTop - innerHeight * .5;
      span = Math.max(1, (last.offsetTop + last.offsetHeight) - innerHeight * .5 - from);
      dotsG.innerHTML = '';
      dots = STOPS.map(s => {
        const f = Math.min(1, Math.max(0, (s.el.offsetTop - from) / span));
        const p = path.getPointAtLength(f * L);
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('class', 'rail-dot');
        c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 5);
        dotsG.appendChild(c);
        return { f, c, name: s.name };
      });
    }

    let raf = false;
    function draw() {
      raf = false;
      const t = Math.min(1, Math.max(0, (scrollY - from) / span));
      rail.classList.toggle('on', scrollY > from - innerHeight * .35 && t < 1.02);

      const len = t * L;
      const p = path.getPointAtLength(len);
      const p2 = path.getPointAtLength(Math.min(L, len + 1.5));
      const ang = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI + 90;
      plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${ang})`);
      trail.style.strokeDashoffset = L - len;

      let current = null;
      dots.forEach(d => {
        const done = t >= d.f - .012;
        d.c.classList.toggle('done', done);
        d.c.classList.remove('now');
        if (done) current = d;
      });
      if (current) {
        current.c.classList.add('now');
        const span2 = label.querySelector('span');
        if (span2.textContent !== current.name) span2.textContent = current.name;
      }
    }

    addEventListener('scroll', () => { if (!raf) { raf = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener('resize', () => { layout(); draw(); });
    addEventListener('load', () => { layout(); draw(); });
    layout(); draw();
  }

})();
