// Generates index.html from resume.json. Run: node build.js
const fs = require('node:fs');
const path = require('node:path');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LANGUAGE_ABILITIES = ['Listening', 'Speaking', 'Reading', 'Writing'];
// Jobs after this many are collapsed to one line that opens on click.
const JOBS_SHOWN_IN_FULL = 2;

function escape(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttribute(text) {
  return escape(text).replace(/"/g, '&quot;');
}

function paragraphs(text) {
  return text
    .split('\n\n')
    .map((paragraph) => `<p>${escape(paragraph)}</p>`)
    .join('\n');
}

function monthYear(date) {
  if (!date) return 'Present';
  const [year, month] = date.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

function telLink(phone) {
  // The phone number is stored without a country code; +1 is the US.
  return `tel:+1${phone.replace(/\D/g, '')}`;
}

function withoutProtocol(url) {
  return url.replace(/^https?:\/\//, '');
}

function link(href, text) {
  return `<a href="${escapeAttribute(href)}">${escape(text)}</a>`;
}

function renderJob(job, index) {
  const heading = `<h3>${escape(job.position)} <span class="company">${escape(job.name)}</span></h3>`;
  const highlights = job.highlights
    ? `<ul>
${job.highlights.map((highlight) => `<li>${escape(highlight)}</li>`).join('\n')}
</ul>`
    : '';
  const details = `${paragraphs(job.summary)}
${highlights}`;
  const body =
    index < JOBS_SHOWN_IN_FULL
      ? `${heading}
${details}`
      : `<details>
<summary>${heading}</summary>
${details}
</details>`;
  return `<li class="job">
<p class="dates">${monthYear(job.startDate)} – ${monthYear(job.endDate)}</p>
<div class="job-body">
${body}
</div>
</li>`;
}

function renderLanguage(language) {
  const fluency = language.fluency.toLowerCase();
  const cells = LANGUAGE_ABILITIES.map((ability) =>
    fluency.includes(ability.toLowerCase())
      ? '<td class="yes"><span class="visually-hidden">Yes</span></td>'
      : '<td><span class="visually-hidden">No</span></td>'
  ).join('');
  return `<tr><th scope="row">${escape(language.language)}</th>${cells}</tr>`;
}

function render(resume) {
  const { basics } = resume;
  const { location } = basics;

  return `<!doctype html>
<!-- Generated from resume.json by build.js. Do not edit by hand. -->
<html lang="en">

<head>
<meta charset="utf-8">
<title>${escape(basics.name)}</title>
<meta name="description" content="${escapeAttribute(`${basics.name}, ${basics.label}`)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="css/resume.css">
</head>

<body>
<button class="print-button" type="button" onclick="window.print()">Print</button>

<div class="page">

<header class="identity">
<img class="photo" src="${escapeAttribute(basics.image)}" alt="Portrait of ${escapeAttribute(basics.name)}" width="576" height="768">
<h1>${escape(basics.name)}</h1>
<p class="role">${escape(basics.label)}</p>
<address>
<ul>
<li>${link(telLink(basics.phone), basics.phone)}</li>
<li>${link(`mailto:${basics.email}`, basics.email)}</li>
<li>${link(basics.url, withoutProtocol(basics.url))}</li>
<li>${escape(location.address)}<br>${escape(`${location.city}, ${location.region} ${location.postalCode}`)}</li>
</ul>
<ul class="profiles">
${basics.profiles.map((profile) => `<li>${link(profile.url, profile.network)}</li>`).join('\n')}
</ul>
</address>
<div class="intro">
${paragraphs(basics.summary)}
</div>
</header>

<main>

<section>
<h2>Experience</h2>
<ol class="timeline">
${resume.work.map(renderJob).join('\n')}
</ol>
</section>

<section>
<h2>Education</h2>
${resume.education.map((school) => `<p><strong>${escape(school.studyType)} degree in ${escape(school.area)}</strong><br>${escape(school.institution)}, ${monthYear(school.endDate)}</p>`).join('\n')}
</section>

<section>
<h2>Skills</h2>
<dl class="skills">
${resume.skills.map((skill) => `<dt>${escape(skill.name)}</dt>
<dd>${escape(skill.keywords.join(', '))}</dd>`).join('\n')}
</dl>
</section>

<section>
<h2>Languages</h2>
<table class="languages">
<thead>
<tr><td></td>${LANGUAGE_ABILITIES.map((ability) => `<th scope="col">${ability}</th>`).join('')}</tr>
</thead>
<tbody>
${resume.languages.map(renderLanguage).join('\n')}
</tbody>
</table>
</section>

<section>
<h2>Patents</h2>
<ul class="patents">
${resume.publications.map((patent) => `<li>${link(patent.url, patent.name)}</li>`).join('\n')}
</ul>
</section>

</main>

</div>

<script>
  // Collapsed jobs must be open on paper.
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details').forEach(function (details) { details.open = true; });
  });
</script>
</body>

</html>
`;
}

module.exports = { render };

if (require.main === module) {
  const resume = JSON.parse(fs.readFileSync(path.join(__dirname, 'resume.json'), 'utf8'));
  fs.writeFileSync(path.join(__dirname, 'index.html'), render(resume));
}
