(root => {
  'use strict';

  function normalize(value) {
    return String(value).toLocaleLowerCase('be').trim().replace(/[.!?;,]+$/g, '').replace(/\s+/g, ' ');
  }

  function shuffle(items, seed) {
    const out = [...items];
    let n = seed * 997 + 17;
    for (let i = out.length - 1; i > 0; i--) {
      n = (n * 9301 + 49297) % 233280;
      const j = n % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function buildExercises(data, lesson, lessonIndex) {
    const all = data.lessons.flatMap(item => item.vocab);
    const cards = lesson.vocab.map((word, index) => {
      if (index === 2) return { type: 'type', title: 'Напішы на бальбуце', prompt: word.m, answer: word.w, tip: lesson.note };
      const reverse = index === 1;
      const distractors = shuffle(all.filter(item => item.w !== word.w), lessonIndex * 11 + index).slice(0, 3);
      return {
        type: 'choice',
        title: reverse ? 'Выберы слова на бальбуце' : 'Што гэта значыць?',
        prompt: reverse ? word.m : word.w,
        answer: reverse ? word.w : word.m,
        choices: shuffle([reverse ? word.w : word.m, ...distractors.map(item => reverse ? item.w : item.m)], lessonIndex * 19 + index),
        tip: lesson.note
      };
    });
    const judged = lesson.vocab[lessonIndex % lesson.vocab.length];
    const isTrue = lessonIndex % 2 === 0;
    const shownMeaning = isTrue ? judged.m : lesson.vocab[(lessonIndex + 1) % lesson.vocab.length].m;
    const judge = {
      type: 'judge', title: 'Гэта правільны пераклад?', prompt: `${judged.w} — ${shownMeaning}`,
      answer: isTrue ? 'Так' : 'Не', choices: ['Так', 'Не'], tip: lesson.note
    };
    const match = {
      type: 'match', title: 'Злучы пары', prompt: 'Слова на бальбуце і яго пераклад', answer: 'matched',
      pairs: lesson.vocab.map((word, index) => ({ id: String(index), w: word.w, m: word.m })), tip: lesson.note
    };
    const practice = (lesson.practice || []).map(task => ({
      type: task.kind,
      title: ({
        'sentence-choice': 'Зразумей цэлы сказ',
        'sentence-order': 'Складзі сказ',
        'grammar-cloze': 'Запоўні пропуск',
        'grammar-transform': 'Змяні сказ'
      })[task.kind],
      prompt: task.prompt,
      answer: task.answer,
      choices: task.choices,
      tokens: task.tokens,
      tip: task.tip || lesson.note
    }));
    const repeat = lesson.vocab[(lessonIndex + 3) % lesson.vocab.length];
    return [
      { type: 'intro', title: lesson.title, prompt: lesson.subtitle, answer: '', vocab: lesson.vocab, tip: lesson.note },
      ...cards, judge, match, ...practice,
      { type: 'type', title: 'Успомні без падказкі', prompt: repeat.m, answer: repeat.w, tip: lesson.note }
    ];
  }

  function resolveAttempt(step, given, exercise) {
    const correct = normalize(given) === normalize(exercise.answer);
    return { correct, nextStep: step + 1, retry: !correct };
  }

  const api = { buildExercises, resolveAttempt, shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BALBUTA_EXERCISES = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
