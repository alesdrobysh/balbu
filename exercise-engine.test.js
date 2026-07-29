'use strict';
const assert = require('node:assert/strict');
const { buildExercises, resolveAttempt } = require('./exercise-engine.js');

const data = {
  lessons: [
    { vocab: [
      { w: 'au', m: 'я' },
      { w: 'tau', m: 'ты' },
      { w: 'nau', m: 'ён, яна, яно' },
      { w: 'kvaj', m: 'так' }
    ] }
  ]
};
const lesson = {
  title: 'Пачатак', subtitle: 'Першыя словы', note: 'Падказка', vocab: data.lessons[0].vocab,
  practice: [
    { kind: 'sentence-choice', prompt: 'Перакладзі сказ', answer: 'Au kartuzu.', choices: ['Au kartuzu.', 'Tau gluzu.'] },
    { kind: 'sentence-order', prompt: 'Складзі сказ', answer: 'Au kartuzu.', tokens: ['kartuzu', 'Au'] },
    { kind: 'grammar-cloze', prompt: 'Au ___ gramuta.', answer: 'kartuzu', choices: ['kartuzu', 'gluzu'] },
    { kind: 'grammar-transform', prompt: 'Зрабі будучы час', answer: 'Au bu kartuzu.' }
  ]
};
const exercises = buildExercises(data, lesson, 0);
const types = new Set(exercises.map(x => x.type));

assert.deepEqual([...types], ['intro', 'choice', 'type', 'judge', 'match', 'sentence-choice', 'sentence-order', 'grammar-cloze', 'grammar-transform']);
assert.equal(exercises.length, 12, 'базавыя і кантэкстныя заданні');

const choice = exercises.find(x => x.type === 'choice');
assert.deepEqual(resolveAttempt(2, 'няправільна', choice), { correct: false, nextStep: 3, retry: true });
assert.deepEqual(resolveAttempt(2, choice.answer, choice), { correct: true, nextStep: 3, retry: false });
assert.equal(exercises.find(x => x.type === 'judge').choices.length, 2);
assert.equal(exercises.find(x => x.type === 'match').pairs.length, 4);
console.log('exercise-engine: усе праверкі пройдзены');
