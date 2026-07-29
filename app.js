(() => {
  'use strict';
  const D = BALBUTA_DATA;
  const E = BALBUTA_EXERCISES;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const storeKey = 'balbuta-course-v1';
  const state = Object.assign({ completed: [], streak: 0, lastDay: null }, JSON.parse(localStorage.getItem(storeKey) || '{}'));
  delete state.xp;
  let activeLesson = null, exercises = [], step = 0, answered = false, selected = '';

  function save() { localStorage.setItem(storeKey, JSON.stringify(state)); }
  function normalize(s) { return String(s).toLocaleLowerCase('be').trim().replace(/[.!?;,]+$/g, '').replace(/\s+/g, ' '); }
  function escapeHtml(s) { return String(s).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }

  function switchView(name) {
    $$('.view').forEach(v => v.classList.toggle('active', v.id === `${name}-view`));
    $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'dictionary') $('#dict-search').focus();
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
  $$('[data-view]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));

  function renderPath() {
    const done = state.completed.length, total = D.lessons.length;
    $('#progress-label').textContent = `${done} з ${total} урокаў`;
    $('#progress-percent').textContent = `${Math.round(done / total * 100)}%`;
    $('#progress-bar').style.width = `${done / total * 100}%`;
    $('#streak').textContent = state.streak;
    $('#lesson-streak').textContent = state.streak;
    const root = $('#course-path'); root.innerHTML = '';
    D.units.forEach((unit, ui) => {
      const wrap = document.createElement('section'); wrap.className = 'unit';
      wrap.innerHTML = `<div class="unit-header"><h2>${ui + 1}. ${escapeHtml(unit.title)}</h2><p>${escapeHtml(unit.desc)}</p></div>`;
      D.lessons.forEach((lesson, li) => {
        if (lesson.unit !== ui) return;
        const complete = state.completed.includes(li);
        const locked = li > 0 && !state.completed.includes(li - 1);
        const btn = document.createElement('button');
        btn.className = `lesson-card${complete ? ' completed' : ''}${locked ? ' locked' : ''}${!locked && !complete ? ' current' : ''}`;
        btn.dataset.index = li + 1; btn.disabled = locked;
        btn.innerHTML = `<span><b>${escapeHtml(lesson.title)}</b><small>${escapeHtml(lesson.subtitle)}</small></span>`;
        btn.addEventListener('click', () => openLesson(li)); wrap.appendChild(btn);
      });
      root.appendChild(wrap);
    });
  }

  function renderDictionary(query = '') {
    const q = normalize(query);
    const items = D.dictionary.filter(x => !q || normalize(x.w).includes(q) || normalize(x.m).includes(q));
    $('#dict-count').textContent = `${items.length} ${items.length === 1 ? 'слова' : 'слоў'}`;
    $('#dictionary-list').innerHTML = items.length ? items.map(x => `<article class="word-card"><b>${escapeHtml(x.w)}</b><span>${escapeHtml(x.m)}</span></article>`).join('') : '<p class="empty">Нічога не знойдзена. Паспрабуй іншае слова.</p>';
  }
  $('#dict-search').addEventListener('input', e => renderDictionary(e.target.value));
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); switchView('dictionary'); } });

  function renderGrammar() {
    $('#grammar-list').innerHTML = D.rules.map((r, i) => `<article class="rule"><div class="rule-num">${i + 1}</div><div class="rule-body"><h2>${escapeHtml(r.title)}</h2><p>${escapeHtml(r.text)}</p><div class="example">${escapeHtml(r.example)}</div></div></article>`).join('');
  }


  function openLesson(li) {
    activeLesson = li; exercises = E.buildExercises(D, D.lessons[li], li); step = 0; answered = false; selected = '';
    $('#lesson-dialog').showModal(); document.body.style.overflow = 'hidden'; renderExercise();
  }
  function closeLesson() { $('#lesson-dialog').close(); document.body.style.overflow = ''; activeLesson = null; }
  $('#close-lesson').addEventListener('click', closeLesson);
  $('#lesson-dialog').addEventListener('cancel', e => { e.preventDefault(); closeLesson(); });

  function renderExercise() {
    const lesson = D.lessons[activeLesson], list = exercises, ex = list[step];
    answered = false; selected = '';
    $('#lesson-progress-bar').style.width = `${step / list.length * 100}%`;
    $('#lesson-footer').className = 'lesson-footer'; $('#feedback').innerHTML = '';
    const check = $('#check-answer'); check.disabled = ex.type !== 'intro'; check.textContent = ex.type === 'intro' ? 'Пачаць' : 'Праверыць';
    delete check.dataset.close;
    let html = `<p class="eyebrow">УРОК ${activeLesson + 1} · ЗАДАННЕ ${Math.min(step + 1, list.length)} З ${list.length}</p><h2>${escapeHtml(ex.title)}</h2>`;
    if (ex.type === 'intro') {
      html += `<div class="prompt">${escapeHtml(ex.prompt)}</div><div class="choices">${ex.vocab.map(v => `<div class="choice"><b style="font-family:var(--mono);color:var(--green-dark)">${escapeHtml(v.w)}</b><br><span>${escapeHtml(v.m)}</span></div>`).join('')}</div><p class="tip">💡 ${escapeHtml(ex.tip)}</p>`;
    } else if (['choice', 'judge', 'sentence-choice', 'grammar-cloze'].includes(ex.type)) {
      html += `<div class="prompt">${escapeHtml(ex.prompt)}</div><div class="choices">${ex.choices.map(c => `<button class="choice" data-value="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div><p class="tip">Выберы адзін адказ.</p>`;
    } else if (ex.type === 'match') {
      const left = E.shuffle(ex.pairs, activeLesson + 31), right = E.shuffle(ex.pairs, activeLesson + 47);
      html += `<div class="prompt">${escapeHtml(ex.prompt)}</div><div class="match-grid"><div class="match-column">${left.map(p => `<button class="choice match-choice" data-side="w" data-id="${p.id}">${escapeHtml(p.w)}</button>`).join('')}</div><div class="match-column">${right.map(p => `<button class="choice match-choice" data-side="m" data-id="${p.id}">${escapeHtml(p.m)}</button>`).join('')}</div></div><p class="tip">Спачатку выберы слова з аднаго слупка, пасля — з другога.</p>`;
    } else if (ex.type === 'sentence-order') {
      html += `<div class="prompt">${escapeHtml(ex.prompt)}</div><div class="order-answer" id="order-answer"><span>Націскай словы ў патрэбным парадку</span></div><div class="word-bank">${ex.tokens.map((token, i) => `<button class="choice word-token" data-token="${escapeHtml(token)}" data-token-id="${i}">${escapeHtml(token)}</button>`).join('')}</div><p class="tip">💡 ${escapeHtml(ex.tip)}</p>`;
    } else {
      html += `<div class="prompt">${escapeHtml(ex.prompt)}</div><input class="answer-input" id="typed-answer" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Напішы адказ…"><p class="tip">💡 ${escapeHtml(ex.tip)}</p>`;
    }
    $('#lesson-content').innerHTML = html;
    $$('.choice[data-value]', $('#lesson-content')).forEach(b => b.addEventListener('click', () => { if (answered) return; $$('.choice', $('#lesson-content')).forEach(x => x.classList.remove('selected')); b.classList.add('selected'); selected = b.dataset.value; check.disabled = false; }));
    let picked = null, matched = 0;
    $$('.match-choice', $('#lesson-content')).forEach(b => b.addEventListener('click', () => {
      if (answered || b.classList.contains('matched')) return;
      if (!picked || picked.dataset.side === b.dataset.side) {
        $$('.match-choice.selected', $('#lesson-content')).forEach(x => x.classList.remove('selected'));
        b.classList.add('selected'); picked = b; return;
      }
      if (picked.dataset.id === b.dataset.id) {
        picked.classList.add('matched'); b.classList.add('matched'); picked.disabled = b.disabled = true; matched++;
        if (matched === ex.pairs.length) { selected = ex.answer; check.disabled = false; }
      } else {
        const first = picked;
        first.classList.add('mismatch'); b.classList.add('mismatch');
        setTimeout(() => { first.classList.remove('mismatch'); b.classList.remove('mismatch'); }, 350);
      }
      picked.classList.remove('selected'); picked = null;
    }));
    const ordered = [];
    function renderOrder() {
      const answer = $('#order-answer');
      if (!answer) return;
      answer.innerHTML = ordered.length ? ordered.map((item, i) => `<button class="ordered-token" data-order-id="${i}">${escapeHtml(item.token)}</button>`).join('') : '<span>Націскай словы ў патрэбным парадку</span>';
      $$('.ordered-token', answer).forEach(b => b.addEventListener('click', () => { ordered.splice(Number(b.dataset.orderId), 1); renderOrder(); }));
      $$('.word-token', $('#lesson-content')).forEach(b => b.disabled = ordered.some(item => item.id === b.dataset.tokenId));
      selected = ordered.map(item => item.token).join(' '); check.disabled = ordered.length !== (ex.tokens?.length || 0);
    }
    $$('.word-token', $('#lesson-content')).forEach(b => b.addEventListener('click', () => { ordered.push({ id: b.dataset.tokenId, token: b.dataset.token }); renderOrder(); }));
    const input = $('#typed-answer'); if (input) { input.focus(); input.addEventListener('input', () => check.disabled = !input.value.trim()); input.addEventListener('keydown', e => { if (e.key === 'Enter' && !check.disabled) check.click(); }); }
  }

  $('#check-answer').addEventListener('click', () => {
    if ($('#check-answer').dataset.close) { closeLesson(); renderPath(); return; }
    const list = exercises, ex = list[step], btn = $('#check-answer');
    if (answered === 'correct' || answered === 'wrong' || ex.type === 'intro') { step++; if (step >= list.length) finishLesson(); else renderExercise(); return; }
    const given = ['choice', 'judge', 'match', 'sentence-choice', 'grammar-cloze', 'sentence-order'].includes(ex.type) ? selected : $('#typed-answer').value;
    const result = E.resolveAttempt(step, given, ex), ok = result.correct;
    if (result.retry) exercises.push(ex);
    answered = ok ? 'correct' : 'wrong'; $('#lesson-footer').classList.add(ok ? 'correct' : 'wrong');
    $('#feedback').innerHTML = ok ? '<b>Выдатна!</b><span>Правільны адказ.</span>' : `<b>Няправільна</b><span>Правільны адказ: <strong>${escapeHtml(ex.answer)}</strong></span>`;
    btn.textContent = ok && step === list.length - 1 ? 'Завяршыць' : 'Далей'; btn.disabled = false;
  });

  function finishLesson() {
    const first = !state.completed.includes(activeLesson);
    if (first) { state.completed.push(activeLesson); updateStreak(); save(); $('#lesson-streak').textContent = state.streak; }
    $('#lesson-progress-bar').style.width = '100%';
    $('#lesson-content').innerHTML = `<div style="text-align:center;padding-top:7vh"><div class="mascot" style="display:grid"><span>◉</span><span class="mouth">⌣</span><i>olleo!</i></div><p class="eyebrow" style="margin-top:35px">УРОК ЗАВЕРШАНЫ</p><h2>Bu samoje!</h2><p>${first ? 'Наступны ўрок адкрыты.' : 'Добрая трэніроўка!'}</p></div>`;
    $('#lesson-footer').className = 'lesson-footer correct'; $('#feedback').innerHTML = '<b>Augilejmu!</b><span>Дзякуй за занятак.</span>';
    const btn = $('#check-answer'); btn.textContent = 'На сцежку'; btn.disabled = false; btn.dataset.close = '1';
  }
  function updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastDay === today) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    state.streak = state.lastDay === yesterday ? state.streak + 1 : 1; state.lastDay = today;
  }

  renderPath(); renderDictionary(); renderGrammar();
})();
