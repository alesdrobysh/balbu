'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');

assert.match(html, /class="lesson-mascot"/, 'у трэнажоры павінен быць кампактны маскот');
assert.match(html, /id="lesson-streak"/, 'у трэнажоры павінен быць лічыльнік стрыку');
assert.match(html, /class="mascot"[^>]*aria-hidden="true"/, 'на галоўнай павінен заставацца маскот');
assert.match(css, /@media\(max-width:700px\)[\s\S]*\.course-head \.mascot\{display:grid/, 'маскот галоўнай павінен быць бачны на мабільным экране');
assert.match(html, /id="streak"/, 'на галоўнай павінен быць стрык');
assert.match(html, /styles\.css\?v=\d+/, 'стылі павінны мець версію супраць кэша мабільнага WebView');
assert.doesNotMatch(css, /\.lesson-status\{display:none\}/, 'статус не павінен залежаць ад мабільнага media-query');
assert.match(css, /\.lesson-status\{display:flex/, 'статус павінен быць бачны нават калі media-query не спрацаваў');
assert.match(css, /@media\(max-width:700px\)[\s\S]*\.lesson-status\{display:flex/, 'статус павінен паказвацца на мабільным экране');
assert.match(app, /#lesson-streak.*state\.streak/, 'стрык трэнажора павінен сінхранізавацца са станам');
assert.doesNotMatch(css, /\.lesson-card:hover\s*\{/, 'hover не павінен ператвараць картку ў кантэйнер і зрушваць кружок на touch-экране');
assert.match(html, /class="eyebrow-arrow"[^>]*aria-hidden="true"/, 'стрэлка назвы моў павінна мець асобны элемент для дакладнага выраўноўвання');
assert.match(css, /\.course-head \.eyebrow\{display:flex;align-items:center/, 'радок напрамку курса павінен выраўноўваць усе элементы па цэнтры');
assert.match(css, /\.eyebrow-arrow\{[^}]*line-height:1[^}]*transform:translateY\(-1px\)/, 'стрэлка павінна мець аптычную папраўку ўверх');
console.log('mobile-ui: маскот, стрык і стабільны шлях урокаў правераны');
