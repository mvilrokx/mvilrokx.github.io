// Generates index.html from resume.json. Run: node build.js
const fs = require('node:fs');
const path = require('node:path');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SKILL_COLORS = ['yellow', 'blue', 'aqua', 'teal'];
const PROFILE_ICON_COLORS = { Twitter: 'blue' };
const LANGUAGE_ABILITIES = ['listening', 'speaking', 'reading', 'writing'];

function escape(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttribute(text) {
  return escape(text).replace(/"/g, '&quot;');
}

function paragraphs(text) {
  return text.split('\n\n');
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
  return `<a href="${escapeAttribute(href)}" class="text-decoration-none maroon">${escape(text)}</a>`;
}

function profileLabel(profile) {
  return profile.network === 'Twitter' ? `@${profile.username}` : profile.username;
}

function renderJob(job) {
  const [first, ...rest] = paragraphs(job.summary);
  const highlights = job.highlights
    ? `
            <p>Notable accomplishments:</p>
            <ul>
${job.highlights.map((highlight) => `              <li>${escape(highlight)}</li>`).join('\n')}
            </ul>`
    : '';
  return `
        <div class="col col-4">
          <div class="mb2">${escape(job.name)}</div>
        </div>
        <div class="col col-8">
          <div class="mb2">${escape(job.position)}</div>
        </div>
        <div class="col col-4 gray">
          <div class="mb2">${monthYear(job.startDate)} - ${monthYear(job.endDate)}</div>
        </div>
        <div class="col col-8 gray mb4">
          <div class="mb2">
            ${escape(first)}
${rest.map((paragraph) => `            <p>${escape(paragraph)}</p>`).join('\n')}${highlights}
          </div>
        </div>`;
}

function renderSkill(skill, index, all) {
  const [value, max] = skill.level.split('/');
  const padding = index === all.length - 1 ? '' : 'pb2';
  return `
          <div class="avoid-page-break-inside">
            <div class="gray">${escape(skill.name)}</div>
            <div class="${padding}">
              <progress class="progress ${SKILL_COLORS[index % SKILL_COLORS.length]}" value="${value}" max="${max}"></progress>
            </div>
          </div>`;
}

function renderLanguage(language, index, all) {
  const fluency = language.fluency.toLowerCase();
  const margin = index === 0 ? ' my1' : index === all.length - 1 ? '' : ' mb1';
  const cells = LANGUAGE_ABILITIES.map((ability) =>
    fluency.includes(ability)
      ? `
              <div class="col col-2">
                <i class="fa fa-check" aria-hidden="true"></i>
              </div>`
      : `
              <div class="col col-2"></div>`
  ).join('');
  return `
            <div class="col col-12${margin}">
              <div class="col col-3">${escape(language.language)}</div>${cells}
            </div>`;
}

function render(resume) {
  const { basics } = resume;
  const { location } = basics;
  const cityLine = `${location.city}, ${location.region} ${location.postalCode}`;
  const phone = link(telLink(basics.phone), basics.phone);
  const email = link(`mailto:${basics.email}`, basics.email);
  const website = link(basics.url, withoutProtocol(basics.url));

  return `<!doctype html>
<!-- Generated from resume.json by build.js. Do not edit by hand. -->
<html class="no-js max-height" lang="en">

<head>
  <meta charset="utf-8">
  <meta http-equiv="x-ua-compatible" content="ie=edge">
  <title>${escape(basics.name)}</title>
  <meta name="description" content="">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <link rel="apple-touch-icon" href="apple-touch-icon.png">

  <link rel="stylesheet" href="css/main.css">
  <link rel="stylesheet" href="https://unpkg.com/ace-css/css/ace.min.css">
  <link rel="stylesheet" href="css/resume.css">
  <script src="https://use.fontawesome.com/ae27769d6c.js"></script>
  <script src="js/vendor/modernizr-2.8.3.min.js"></script>
</head>

<body>
  <a href="#" onclick="window.print();return false;" title="Click to print this page" class="btn btn-outline teal fixed top-0 right-0 m2 do-not-print">Print</a>

  <div class="clearfix">

    <!-- Left Column -->
    <div class="col col-12 sm-col-12 lg-col-4 p1 sm-p2 md-p3">

      <div class="col col-12 sm-col-12 lg-col-4 pb3 lg-pb4 do-not-print center sm-center lg-left-align">
        <div class="headshot circular-crop inline-block"></div>
      </div>

      <div class="col col-12 sm-col-12 lg-col-8 pb3 lg-pb4 center sm-center lg-left-align">
        <div class="h1 name">${escape(basics.name.toUpperCase())}</div>
        <div class="h5 caps gray title">${escape(basics.label)}</div>
      </div>

      <!-- Contact details for small screens -->
      <div class="col col-12 sm-col-12 lg-col-8 pb3 lg-pb4 center sm-center lg-hide">
        <span class="mr1 md-mr2">
          <i class="fa fa-phone mr1" aria-hidden="true"></i>
          <span class="mb1 sm-mb2">
            ${phone}
          </span>
        </span>
        <span class="mr1 md-mr2">
          <i class="fa fa-envelope mr1" aria-hidden="true"></i>
          <span class="mb1 sm-mb2">
            ${email}
          </span>
        </span>
        <br class="md-hide lg-hide">
        <span class="mr1 md-mr2">
          <i class="fa fa-globe mr1" aria-hidden="true"></i>
          <span class="mb1 sm-mb2">
            ${website}
          </span>
        </span>
        <span class="mr1 md-mr2">
          <i class="fa fa-home mr1" aria-hidden="true"></i>
          <span class="">${escape(location.address)}, ${escape(cityLine)}</span>
        </span>
      </div>

      <!-- Contact details for large screens -->
      <div class="col col-12 pb3 lg-pb4 xs-hide sm-hide md-hide">
        <div class="col col-4">
          <div class="mb2">
            <i class="fa fa-phone" aria-hidden="true"></i>
          </div>
          <div class="mb2">
            <i class="fa fa-envelope" aria-hidden="true"></i>
          </div>
          <div class="mb2">
            <i class="fa fa-globe" aria-hidden="true"></i>
          </div>
          <div class="mb2">
            <i class="fa fa-home" aria-hidden="true"></i>
          </div>
        </div>
        <div class="col col-8 gray">
          <div class="mb2">
            ${phone}
          </div>
          <div class="mb2">
            ${email}
          </div>
          <div class="mb2">
            ${website}
          </div>
          <div class="">${escape(location.address)}</div>
          <div class="mb2">${escape(cityLine)}</div>
        </div>
      </div>

      <div class="col col-12 pb3 lg-pb4">
${paragraphs(basics.summary).map((paragraph) => `        <p>${escape(paragraph)}</p>`).join('\n')}
      </div>

      <div class="col col-12 pb3 lg-pb4 xs-hide sm-hide md-hide">
        <div class="col col-4">
${basics.profiles.map((profile) => `          <div class="mb2${PROFILE_ICON_COLORS[profile.network] ? ` ${PROFILE_ICON_COLORS[profile.network]}` : ''}">
            <i class="fa fa-${escapeAttribute(profile.network.toLowerCase())}" aria-hidden="true"></i>
          </div>`).join('\n')}
        </div>
        <div class="col col-8">
${basics.profiles.map((profile) => `          <div class="mb2">
            ${link(profile.url, profileLabel(profile))}
          </div>`).join('\n')}
        </div>
      </div>
    </div>

    <!-- Right Column -->
    <div class="col col-12 lg-col-8 bg-light-gray p1 sm-p2 md-p3 white">
      <h3 class="teal">
        <span class="do-not-print">
          <i class="fa fa-terminal border px1 mr2 rounded" aria-hidden="true"></i>
        </span>
        WORK EXPERIENCE
      </h3>
${resume.work.map(renderJob).join('\n')}

      <div class="col col-12 mb4">
        <h3 class="teal">
          <span class="do-not-print">
            <i class="fa fa-graduation-cap mr2" aria-hidden="true"></i>
          </span>EDUCATION</h3>
${resume.education.map((school) => `        <p>${escape(school.studyType)} degree in ${escape(school.area)}</p>
        <p class="gray">Graduated ${escape(school.institution)} - ${monthYear(school.endDate)}</p>`).join('\n')}
      </div>

      <div class="col col-12 sm-col-6 pr3 mb4">
        <h3 class="teal">
          <span class="do-not-print">
            <i class="fa fa-wrench mr2" aria-hidden="true"></i>
          </span>SKILLS</h3>
${resume.skills.map(renderSkill).join('\n')}
      </div>

      <div class="col col-12 sm-col-6 pr3 mb4">
        <div class="col col-12 avoid-page-break-inside">
          <h3 class="teal">
            <span class="do-not-print">
              <i class="fa fa-language mr2" aria-hidden="true"></i>
            </span>LANGUAGES</h3>
          <div class="col col-12">
            <div class="col col-3 mb2">&nbsp;</div>
            <div class="col col-2">
              <i class="fa fa-assistive-listening-systems" aria-hidden="true"></i>
            </div>
            <div class="col col-2">
              <i class="fa fa-comment-o" aria-hidden="true"></i>
            </div>
            <div class="col col-2">
              <i class="fa fa-book" aria-hidden="true"></i>
            </div>
            <div class="col col-2">
              <i class="fa fa-pencil-square-o" aria-hidden="true"></i>
            </div>
          </div>
${resume.languages.map(renderLanguage).join('\n')}
        </div>
      </div>

      <div class="col col-12">
        <h3 class="teal">
          <span class="do-not-print">
            <i class="fa fa-lightbulb-o mr2" aria-hidden="true"></i>
          </span>PATENTS</h3>
        <ul>
${resume.publications.map((patent) => `          <li>
            <a href="${escapeAttribute(patent.url)}" class="blue">
              ${escape(patent.name)}
            </a>
          </li>`).join('\n')}
        </ul>
      </div>
    </div>

  </div>

  <script>
    window.ga = function () { ga.q.push(arguments) }; ga.q = []; ga.l = +new Date;
    ga('create', 'UA-84864145-1', 'auto'); ga('send', 'pageview')
  </script>
  <script src="https://www.google-analytics.com/analytics.js" async defer></script>
</body>

</html>
`;
}

module.exports = { render };

if (require.main === module) {
  const resume = JSON.parse(fs.readFileSync(path.join(__dirname, 'resume.json'), 'utf8'));
  fs.writeFileSync(path.join(__dirname, 'index.html'), render(resume));
}
