// SchoolChoice.jsx — choose: register a school, admin login or teacher login
import { Link } from 'react-router-dom';

const OPTIONS = [
  { to: '/school/register', color: 'blue', title: 'School Registration',
    text: 'New to KidLearn? Register your school and its admin.', cta: 'Register school →' },
  { to: '/school/admin-login', color: 'red', title: 'Admin Login',
    text: 'Manage classes, teachers and activities.', cta: 'Log in as admin →' },
  { to: '/school/login', color: 'green', title: 'Teacher Login',
    text: 'Upload lessons and post activities.', cta: 'Log in as teacher →' }
];

function SchoolChoice() {
  return (
    <div className="landing">
      <div className="landing-header">
        <h1>School / Teacher</h1>
        <p>Choose what you want to do</p>
      </div>

      <div className="landing-cards three">
        {OPTIONS.map((o, i) => (
          <Link key={o.to} to={o.to} className="landing-card">
            <div className={`landing-tile ${o.color} number`}>{i + 1}</div>
            <h2>{o.title}</h2>
            <p>{o.text}</p>
            <span className="landing-cta">{o.cta}</span>
          </Link>
        ))}
      </div>

      <p className="auth-footer"><Link to="/">← Back to home</Link></p>
    </div>
  );
}

export default SchoolChoice;