// Privacy.jsx — public privacy policy page (English). DRAFT: must be reviewed by a lawyer.

import { Link } from 'react-router-dom';

const VERSION = '1.0';
const UPDATED = '27 December 2026';
const PROVIDER = 'Rushwanth K';
const EMAIL = 'rushwanth93@gmail.com';

const SECTIONS = [
  {
    title: 'Who we are',
    paragraphs: [
      `KidLearn is an educational video app and set of web portals for young children and school students from LKG to Std 12, their parents, schools and content creators. KidLearn is run by ${PROVIDER}, Chennai, India. Contact: ${EMAIL}.`,
    ],
  },
  {
    title: 'What we collect',
    items: [
      'Parents: your name, email address and password (stored only in a scrambled, hashed form), and your privacy choices.',
      'Children (entered by the parent): name, age, interests, an avatar, and the school class code if you link one.',
      'What your child watches: which videos were watched, when, and for how long.',
      'Study time (only if you switch it on): how long your child spends on School Videos lessons, per lesson and subject.',
      'Schools: school name, address, contact mobile number and the classes offered.',
      'Teachers and school admins: name, email, password (hashed), school ID, and the lessons and activity videos they upload. Activity videos may show children.',
      'Content creators: name, creator name, email, password (hashed) and the videos they upload.',
      'Technical data: our hosting providers may record data such as IP addresses and browser or device details in their server logs.',
    ],
  },
  {
    title: 'What stays on your phone',
    paragraphs: [
      'The daily screen-time counter, your Parent PIN and any offline videos you add are kept on your phone and are not sent to our servers.',
    ],
  },
  {
    title: 'Why we use it',
    paragraphs: [
      'To create and secure accounts, run the app, show parents their child\u2019s activity, apply screen-time limits, deliver lessons and activities from schools, check schools and creators, and keep the service safe. We do not use it for advertising or profiling, and we do not sell it.',
    ],
  },
  {
    title: 'Children and parental consent',
    paragraphs: [
      'Children do not create accounts. A parent creates the account and the child profile. Before School Videos can be used, the parent reads a short privacy notice and agrees to it. Study tracking is off until the parent switches it on, and can be changed at any time in the app under Privacy and consent. We keep a record of each consent choice, with the date and the notice version.',
    ],
  },
  {
    title: 'Who can see it',
    paragraphs: [
      'Your child\u2019s activity is shown to you, the parent, in the Parent Dashboard. Teachers and schools cannot see an individual child\u2019s activity. Anyone who has a School ID and Class ID can see that class\u2019s lessons; school activities also need a parent login. Our team may access the database to run and fix the service.',
      'Uploaded videos are stored at web links that are not listed publicly, but anyone who has a video\u2019s link can open it.',
    ],
  },
  {
    title: 'Who we share it with',
    paragraphs: [
      'These providers host the service for us: Render (servers, Singapore), TiDB Cloud (database, Singapore), Cloudinary (video storage and delivery) and Vercel (this website). This means data may be processed outside India. We do not share personal data with advertisers. We may disclose data if the law requires it.',
    ],
  },
  {
    title: 'Videos that show children',
    paragraphs: [
      'Schools are responsible for having parents\u2019 written consent before uploading videos that show children, such as school events. KidLearn may remove content that does not meet this requirement. A parent can ask us or the school to remove a video showing their child.',
    ],
  },
  {
    title: 'How long we keep it',
    paragraphs: [
      'We keep account data while the account is in use. If you ask us to delete your account or data, we delete it within 30 days, unless the law requires us to keep something. You can delete your child\u2019s activity history yourself at any time in the app under Privacy and consent.',
    ],
  },
  {
    title: 'Your choices and rights',
    items: [
      'See and change your consent, and switch study tracking on or off, in the app under Privacy and consent.',
      'Delete your child\u2019s activity history in the app under Privacy and consent.',
      `Ask for a copy of your data, correct it, delete your account, or withdraw your consent by writing to ${EMAIL}. We will reply within 30 days.`,
    ],
  },
  {
    title: 'Security',
    paragraphs: [
      'Data is encrypted while it travels. Passwords are stored hashed, logins use secure tokens, and each parent can only reach their own children\u2019s data. No system is perfectly secure; if a breach affects your data we will tell you and the authorities as the law requires.',
    ],
  },
  {
    title: 'Contact and complaints',
    paragraphs: [
      `Grievance officer: ${PROVIDER}. Questions, data requests and complaints: ${EMAIL}. If you are not satisfied with our answer, you may complain to the Data Protection Board of India as the law allows.`,
    ],
  },
  {
    title: 'Changes to this policy',
    paragraphs: [
      'When we change this policy in a way that matters, we will raise the version number and ask parents to read and agree again.',
    ],
  },
];

function Privacy() {
  return (
    <div className="policy-page">
      <p className="policy-draft">
        Draft for legal review. Version {VERSION} · Last updated {UPDATED}
      </p>
      <h1>KidLearn Privacy Policy</h1>

      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.paragraphs && s.paragraphs.map((p) => <p key={p}>{p}</p>)}
          {s.items && (
            <ul>
              {s.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          )}
        </section>
      ))}

      <p className="policy-back"><Link to="/">← Back to home</Link></p>
    </div>
  );
}

export default Privacy;