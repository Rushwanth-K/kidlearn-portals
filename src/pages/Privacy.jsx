// Privacy.jsx — public privacy policy page (English). DRAFT: must be reviewed by a lawyer.
// Square-bracket placeholders must be filled in before launch.

import { Link } from 'react-router-dom';

const VERSION = '1.0';
const UPDATED = '11 December 2026';

const SECTIONS = [
  {
    title: 'Who we are',
    paragraphs: [
      'KidLearn is an educational video app and set of web portals for children aged 1 to 7, their parents, schools and content creators. KidLearn is run by [YOUR NAME OR COMPANY AND ADDRESS].',
    ],
  },
  {
    title: 'What we collect',
    items: [
      'Parents: your name, your email address and your password (stored only in a scrambled, hashed form).',
      'Children (entered by the parent): name, age, interests, an avatar, a profile PIN, and the school class code if you link one.',
      'What your child watches: which videos were watched, and for how long.',
      'Study time (only if you switch it on): how long your child spends on School Videos lessons, per lesson and subject.',
      'Screen time: the daily time counter is kept on your phone, not on our servers.',
      'Teachers and school admins: name, email, school ID and the lessons they upload.',
      'Content creators: name, email and the videos they upload.',
      'Technical data: our hosting providers may record technical data such as IP addresses and browser or device details in their server logs.',
    ],
  },
  {
    title: 'Why we use it',
    paragraphs: [
      'To run the app, show parents their child\u2019s activity, apply screen-time limits, deliver lessons from schools and keep the service safe. We do not use it for advertising or profiling, and we do not sell it.',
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
      'Your child\u2019s activity is shown to you, the parent, in the Parent Dashboard. Teachers and schools cannot see an individual child\u2019s activity. School admins and teachers see only the lessons and classes they manage. Our own team may access the database to run and fix the service.',
    ],
  },
  {
    title: 'Who we share it with',
    paragraphs: [
      'We use service providers that host the service on our behalf: Render (servers), Aiven (database), Cloudinary (video storage and delivery) and Vercel (this website). We do not share personal data with advertisers. We may disclose data if the law requires it.',
    ],
  },
  {
    title: 'Videos that show children',
    paragraphs: [
      'Schools are responsible for having parents\u2019 written consent before uploading videos that show children, such as school events. KidLearn may remove content that does not meet this requirement.',
    ],
  },
  {
    title: 'How long we keep it',
    paragraphs: [
      '[RETENTION PERIOD, to be set with legal advice]. You can delete your child\u2019s activity history yourself at any time in the app under Privacy and consent.',
    ],
  },
  {
    title: 'Your choices and rights',
    items: [
      'See and change your consent, and switch study tracking on or off, in the app under Privacy and consent.',
      'Delete your child\u2019s activity history in the app under Privacy and consent.',
      'Ask us to correct data, delete your account or data, or withdraw your consent by writing to [YOUR SUPPORT EMAIL]. We will reply within [NUMBER OF DAYS] days.',
    ],
  },
  {
    title: 'Security',
    paragraphs: [
      'Passwords are stored hashed. Logins use secure tokens, and each parent can only reach their own children\u2019s data. Access to our database is restricted. No system is perfectly secure; if a breach affects your data we will tell you and the authorities as the law requires.',
    ],
  },
  {
    title: 'Contact and complaints',
    paragraphs: [
      'Questions, data requests and complaints: [YOUR SUPPORT EMAIL]. Grievance officer: [NAME OF GRIEVANCE OFFICER].',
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