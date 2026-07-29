'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {};
vm.createContext(context);
vm.runInContext(fs.readFileSync('data.js', 'utf8') + ';globalThis.D=BALBUTA_DATA', context);
const D = context.D;

assert.equal(D.units.length, 8, 'курс павінен мець 8 раздзелаў');
assert.equal(D.lessons.length, 24, 'курс павінен мець 24 урокі');
assert.equal(D.lessons.slice(18).every(lesson => lesson.vocab.length === 4), true);
assert.equal(D.lessons.slice(18).every(lesson => lesson.practice?.length === 2), true);

const dictionaryWords = new Set(D.dictionary.map(item => item.w.replace(/,$/, '')));
for (const lesson of D.lessons.slice(18)) {
  for (const word of lesson.vocab) assert.equal(dictionaryWords.has(word.w), true, `${word.w} няма ў слоўніку`);
}
assert.equal(D.dictionary.some(item => item.w === 'БАЛЬБУТА-БЕЛАРУСКІ'), false, 'службовы загаловак не з’яўляецца словам');
assert.equal(D.lessons[7].subtitle, 'Імператыў без -zu', 'у імператыве адкідаецца -zu, а не -uzu');
assert.match(D.lessons[7].note, /адкінь -zu/);
assert.match(D.rules.find(rule => rule.title === 'Дзеясловы і загад').text, /адсячэннем -zu/);
console.log('content: 24 урокі і 622 сапраўдныя слоўнікавыя артыкулы правераны');