// Landing.jsx — the first screen anyone sees
// Two clear paths: Content Creator or School/Teacher

import { useNavigate } from 'react-router-dom';

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <div className="landing-header">
        <h1>KidLearn Upload Portal</h1>
        <p>Choose how you'd like to contribute content</p>
      </div>

      <div className="landing-cards">
        <div className="landing-card" onClick={() => navigate('/creator/login')}>
          <div className="landing-icon">🎬</div>
          <h2>Content Creator</h2>
          <p>Upload videos to KidLearn's main library, available to all children on the app.</p>
          <span className="landing-cta">Continue as Creator →</span>
        </div>

        <div className="landing-card" onClick={() => navigate('/school/register')}>
          <div className="landing-icon">🏫</div>
          <h2>School / Teacher</h2>
          <p>Register your school, or log in as school admin or teacher. Lessons are visible only to your students.</p>
          <span className="landing-cta">School admin or Teacher →</span>
        </div>
      </div>
    </div>
  );
}

export default Landing;