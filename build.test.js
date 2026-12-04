const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { render } = require('./build.js');

const resume = {
  basics: {
    name: 'Ada Lovelace',
    label: 'Analyst',
    email: 'ada@example.com',
    phone: '555-010-9999',
    url: 'http://example.com',
    summary: 'First paragraph.\n\nSecond paragraph.',
    location: { address: '1 Main St.', postalCode: '12345', city: 'Springfield', region: 'CA' },
    profiles: [{ network: 'GitHub', username: 'ada', url: 'https://github.com/ada' }],
  },
  work: [
    {
      name: 'Engines & Co',
      position: 'Engineer <Lead>',
      startDate: '2014-06',
      endDate: '2018-04',
      summary: 'Did things.\n\nDid more things.',
      highlights: ['Built "the" engine'],
    },
    { name: 'Solo', position: 'Founder', startDate: '2019-01', summary: 'Still here.' },
  ],
  education: [{ institution: 'Some School', area: 'Mathematics', studyType: 'Bachelor', endDate: '1994' }],
  skills: [{ name: 'Algorithms', level: '9/10' }],
  languages: [
    { language: 'English', fluency: 'Listening, speaking, reading, writing' },
    { language: 'German', fluency: 'Listening, speaking' },
  ],
  publications: [{ name: 'A patent', url: 'https://example.com/patent' }],
};

const html = render(resume);

test('shows the name in capitals and the job title', () => {
  assert.match(html, /<div class="h1 name">ADA LOVELACE<\/div>/);
  assert.match(html, /<div class="h5 caps gray title">Analyst<\/div>/);
  assert.match(html, /<title>Ada Lovelace<\/title>/);
});

test('links the contact details', () => {
  assert.match(html, /<a href="tel:\+15550109999"[^>]*>555-010-9999<\/a>/);
  assert.match(html, /<a href="mailto:ada@example.com"[^>]*>ada@example.com<\/a>/);
  assert.match(html, /<a href="http:\/\/example.com"[^>]*>example.com<\/a>/);
  assert.match(html, /1 Main St\., Springfield, CA 12345/);
});

test('splits the summary into paragraphs', () => {
  assert.match(html, /<p>First paragraph\.<\/p>\s*<p>Second paragraph\.<\/p>/);
});

test('formats work dates as month and year', () => {
  assert.match(html, /Jun 2014 - Apr 2018/);
  assert.match(html, /Jan 2019 - Present/);
});

test('escapes HTML special characters in content', () => {
  assert.match(html, /Engines &amp; Co/);
  assert.match(html, /Engineer &lt;Lead&gt;/);
});

test('lists highlights under "Notable accomplishments" only when a job has them', () => {
  assert.equal(html.match(/Notable accomplishments:/g).length, 1);
  assert.match(html, /<li>Built "the" engine<\/li>/);
});

test('shows education, skills and patents', () => {
  assert.match(html, /<p>Bachelor degree in Mathematics<\/p>/);
  assert.match(html, /Graduated Some School - 1994/);
  assert.match(html, /<progress class="progress yellow" value="9" max="10"><\/progress>/);
  assert.match(html, /<a href="https:\/\/example.com\/patent" class="blue">\s*A patent\s*<\/a>/);
});

test('shows one checkmark per language ability', () => {
  const rows = html.split('LANGUAGES')[1].split('PATENTS')[0];
  const checksAfter = (language) => rows.split(`>${language}<`)[1].split('<div class="col col-3">')[0].match(/fa-check/g).length;
  assert.equal(checksAfter('English'), 4);
  assert.equal(checksAfter('German'), 2);
});

test('index.html is up to date with resume.json', () => {
  const real = JSON.parse(fs.readFileSync(path.join(__dirname, 'resume.json'), 'utf8'));
  assert.equal(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), render(real));
});
