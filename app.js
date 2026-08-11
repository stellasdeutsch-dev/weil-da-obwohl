/* ============================================================
   Stellas Deutsch — weil / da / obwohl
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

  /* ---------- 3. Появление по скроллу ---------- */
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
    const text = el.textContent;
    el.textContent = '';
    let d = k * 140;
    text.split('').forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.animationDelay = (reduced ? 0 : d) + 'ms';
      d += 42;
      el.appendChild(s);
    });
  });

  /* ---------- 5. Параллакс облаков и самолёта ---------- */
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
     8. ГЛАВНАЯ АНИМАЦИЯ: глагол улетает в конец (FLIP)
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
        ? 'Появился союз — и глагол <b>bin</b> уехал в самый конец. Так работают все три: weil, da, obwohl.'
        : 'Глагол <b>bin</b> сидит на втором месте. Обычное предложение.';
    });
  }

  /* ============================================================
     9. КОНСТРУКТОР ПРЕДЛОЖЕНИЙ
     ============================================================ */
  const TASKS = [
    {
      task: 'Соберите: «Я остаюсь дома, <b>потому что</b> у меня нет времени».',
      answer: ['weil', 'ich', 'keine', 'Zeit', 'habe'],
      hint: 'habe уезжает в конец. Всегда.'
    },
    {
      task: 'Соберите: «<b>Хотя</b> идёт дождь, я иду гулять».',
      answer: ['Obwohl', 'es', 'regnet,', 'gehe', 'ich', 'spazieren'],
      hint: 'Придаточное впереди — значит сразу после запятой выходит глагол gehe.'
    },
    {
      task: 'Соберите: «<b>Так как</b> уже поздно, я иду домой».',
      answer: ['Da', 'es', 'spät', 'ist,', 'gehe', 'ich', 'nach', 'Hause'],
      hint: 'ist в конце придаточного, gehe сразу после запятой.'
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
    bSlot.innerHTML = '<span class="slot-ph">кликай по словам ниже</span>';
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
      if (!placed.length) bSlot.innerHTML = '<span class="slot-ph">кликай по словам ниже</span>';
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
      bFb.textContent = 'Использованы не все слова. В немецком лишних не бывает.';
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
      bFb.innerHTML = '✗ Порядок не тот. Подсказка: ' + t.hint;
    }
  });

  renderTask();

  /* ============================================================
     10. КВИЗ
     ============================================================ */
  const QUIZ = [
    {
      q: 'Ich bleibe zu Hause, ___ ich krank <code>bin</code>.',
      opts: ['weil', 'denn', 'aber'],
      ok: 0,
      exp: 'Глагол bin стоит в конце — значит нужен союз, который его туда отправляет. Denn так не умеет, он глагол не двигает.'
    },
    {
      q: 'Ich gehe spazieren, ___ ich müde bin.',
      opts: ['weil', 'obwohl', 'da'],
      ok: 1,
      exp: 'Гуляю несмотря на усталость. Это уступка, а не причина. Weil здесь сделал бы из вас человека, который гуляет по причине усталости.'
    },
    {
      q: 'Какой вариант правильный?',
      opts: ['…, weil ich habe keine Zeit.', '…, weil ich keine Zeit habe.'],
      ok: 1,
      exp: 'После weil глагол уезжает в самый конец. Habe идёт последним.'
    },
    {
      q: 'Da ich krank bin, ___ zu Hause.',
      opts: ['ich bleibe', 'bleibe ich'],
      ok: 1,
      exp: 'Придаточное впереди занимает первое место целиком. Значит второе место — глагол. Bleibe, потом ich.'
    },
    {
      q: 'Какой союз чаще берут в письменном тексте, когда причина уже известна и служит фоном?',
      opts: ['weil', 'da', 'obwohl'],
      ok: 1,
      exp: 'Da. Weil сообщает новость, da напоминает известное. Weil в разговоре, da в документе.'
    }
  ];

  const qQ = $('#quizQ'), qO = $('#quizOpts'), qF = $('#quizFeedback'),
        qS = $('#quizScore'), qN = $('#quizNext'), qB = $('#quizBar');
  let qi = 0, score = 0, answered = false;

  function renderQuiz() {
    if (qi >= QUIZ.length) {
      qQ.innerHTML = score === QUIZ.length
        ? 'Пять из пяти. Глагол уехал в конец, и ты уехал вместе с ним.'
        : (score >= 3
          ? 'Неплохо. Основу поймал. Прокрути ошибки ещё раз и добей.'
          : 'Пока шатко. Вернись к разделу «Ошибки» и пройди квиз снова.');
      qO.innerHTML = '';
      qF.className = 'tr-feedback';
      qF.textContent = '';
      qS.textContent = score + ' / ' + QUIZ.length;
      qB.style.width = '100%';
      qN.innerHTML = 'ПРОЙТИ ЗАНОВО';
      qN.onclick = () => { qi = 0; score = 0; qN.onclick = next; renderQuiz(); };
      return;
    }
    answered = false;
    const item = QUIZ[qi];
    qQ.innerHTML = item.q;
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
        if (i === item.ok) {
          score++;
          qF.className = 'tr-feedback ok';
          qF.textContent = '✓ ' + item.exp;
        } else {
          b.classList.add('wrong');
          qF.className = 'tr-feedback err';
          qF.textContent = '✗ ' + item.exp;
        }
        qS.textContent = score + ' / ' + QUIZ.length;
      });
      qO.appendChild(b);
    });
  }

  function next() {
    if (!answered && qi < QUIZ.length) {
      qF.className = 'tr-feedback err';
      qF.textContent = 'Сначала выбери вариант. Немецкий не любит, когда пропускают шаги.';
      return;
    }
    qi++;
    renderQuiz();
  }
  qN.onclick = next;
  renderQuiz();

})();
