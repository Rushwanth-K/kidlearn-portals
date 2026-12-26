// Landing.jsx — the first screen anyone sees
// Two clear paths: Content Creator or School/Teacher

import { Link } from 'react-router-dom';

function Icon({ path }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Landing() {
  return (
    <div className="landing">
      <div className="landing-header">
        <h1>KidLearn</h1>
        <p>Safe learning videos for children, shared by schools and creators</p>
      </div>

      <div className="landing-cards">
        <Link to="/school/register" className="landing-card">
          <div className="landing-tile blue">
            <Icon path="M4 21h16M6 21V10l6-5 6 5v11M10 21v-5h4v5" />
          </div>
          <h2>School / Teacher</h2>
          <p>Register your school, or log in as school admin or teacher. Lessons are visible only to your students.</p>
          <span className="landing-cta">School admin or Teacher →</span>
        </Link>

        <Link to="/creator/login" className="landing-card">
          <div className="landing-tile red">
            <Icon path="M4 5h16v14H4zM10 9l5 3-5 3z" />
          </div>
          <h2>Content Creator</h2>
          <p>Upload videos to KidLearn's main library, available to all children on the app.</p>
          <span className="landing-cta">Continue as Creator →</span>
        </Link>
      </div>
    </div>
  );
}

export default Landing;