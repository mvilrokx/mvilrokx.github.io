const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { render } = require('./build.js');

const job = (position, startDate, endDate) => ({
  name: 'Engines & Co',
  position,
  startDate,
  endDate,
  summary: 'Did things.\n\nDid more things.',
  highlights: ['Built "the" engine'],
});

const resume = {
  basics: {
    name: 'Ada Lovelace',
    label: 'Analyst',
    image: 'img/ada.jpeg',
    email: 'ada@example.com',
    phone: '555-010-9999',
    url: 'http://example.com',
    summary: 'First paragraph.\n\nSecond paragraph.',
    location: { address: '1 Main St.', postalCode: '12345', city: 'Springfield', region: 'CA' },
    profiles: [{ network: 'GitHub', username: 'ada', url: 'https://github.com/ada' }],
  },
  work: [
    { name: 'Solo', position: 'Founder', startDate: '2019-01', summary: 'Still here.' },
    job('Engineer <Lead>', '2014-06', '2018-04'),
    job('Engineer', '2012-01', '2014-05'),
    job('Junior Engineer', '2010-01', '2011-12'),
    job('Intern', '2009-01', '2009-12'),
  ],
  education: [{ institution: 'Some School', area: 'Mathematics', studyType: 'Bachelor', endDate: '1994' }],
  skills: [{ name: 'Mathematics', keywords: ['Algorithms', 'Number theory'] }],
  languages: [
    { language: 'English', fluency: 'Listening, speaking, reading, writing' },
    { language: 'German', fluency: 'Listening, speaking' },
  ],
  publications: [{ name: 'A patent', url: 'https://example.com/patent' }],
};

const html = render(resume);

test('shows the name, job title and photo', () => {
  assert.match(html, /<h1>Ada Lovelace<\/h1>/);
  assert.match(html, /<p class="role">Analyst<\/p>/);
  assert.match(html, /<title>Ada Lovelace<\/title>/);
  assert.match(html, /<img class="photo" src="img\/ada.jpeg" alt="Portrait of Ada Lovelace"/);
});

test('links the contact details and profiles', () => {
  assert.match(html, /<a href="tel:\+15550109999">555-010-9999<\/a>/);
  assert.match(html, /<a href="mailto:ada@example.com">ada@example.com<\/a>/);
  assert.match(html, /<a href="http:\/\/example.com">example.com<\/a>/);
  assert.match(html, /1 Main St\.<br>Springfield, CA 12345/);
  assert.match(html, /<a href="https:\/\/github.com\/ada">GitHub<\/a>/);
});

test('splits the intro into paragraphs', () => {
  assert.match(html, /<p>First paragraph\.<\/p>\s*<p>Second paragraph\.<\/p>/);
});

test('formats work dates as month and year', () => {
  assert.match(html, /Jun 2014 – Apr 2018/);
  assert.match(html, /Jan 2019 – Present/);
});

test('escapes HTML special characters in content', () => {
  assert.match(html, /Engines &amp; Co/);
  assert.match(html, /Engineer &lt;Lead&gt;/);
});

test('shows job summaries and highlights', () => {
  assert.match(html, /<p>Did things\.<\/p>\s*<p>Did more things\.<\/p>/);
  assert.match(html, /<li>Built "the" engine<\/li>/);
});

test('shows the two most recent jobs in full and collapses older ones', () => {
  assert.equal(html.match(/<details/g).length, 3);
  const firstCollapsed = html.split('<details')[1].split('</details>')[0];
  assert.match(firstCollapsed, /Engineer<\/h3>|Engineer <span/);
});

test('shows education, skills and patents', () => {
  assert.match(html, /Bachelor degree in Mathematics/);
  assert.match(html, /Some School, 1994/);
  assert.match(html, /<dt>Mathematics<\/dt>\s*<dd>Algorithms, Number theory<\/dd>/);
  assert.match(html, /<a href="https:\/\/example.com\/patent">A patent<\/a>/);
});

test('marks each language ability as yes or no', () => {
  const row = (language) => html.split(`<th scope="row">${language}</th>`)[1].split('</tr>')[0];
  assert.equal(row('English').match(/Yes/g).length, 4);
  assert.equal(row('German').match(/Yes/g).length, 2);
  assert.equal(row('German').match(/No/g).length, 2);
});

test('loads nothing from outside servers', () => {
  assert.doesNotMatch(html, /(src|href)="https?:\/\/[^"]*\.(js|css)/);
  assert.doesNotMatch(html, /<script[^>]+src=/);
});

test('index.html is up to date with resume.json', () => {
  const real = JSON.parse(fs.readFileSync(path.join(__dirname, 'resume.json'), 'utf8'));
  assert.equal(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), render(real));
});
