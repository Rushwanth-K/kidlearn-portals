import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Landing from './pages/Landing';
import SchoolChoice from './pages/SchoolChoice';
import CreatorLogin from './pages/CreatorLogin';
import CreatorRegister from './pages/CreatorRegister';
import CreatorDashboard from './pages/CreatorDashboard';
import SchoolRegister from './pages/SchoolRegister';
import TeacherRegister from './pages/TeacherRegister';
import TeacherLogin from './pages/TeacherLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TeacherActivities from './pages/TeacherActivities';
import AdminActivities from './pages/AdminActivities';
import OwnerLogin from './pages/OwnerLogin';
import OwnerDashboard from './pages/OwnerDashboard';
import Privacy from './pages/Privacy';
import './styles.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/school" element={<SchoolChoice />} />
        <Route path="/creator/login" element={<CreatorLogin />} />
        <Route path="/creator/register" element={<CreatorRegister />} />
        <Route path="/creator/dashboard" element={<CreatorDashboard />} />
        <Route path="/school/register" element={<SchoolRegister />} />
        <Route path="/school/register-teacher" element={<TeacherRegister />} />
        <Route path="/school/login" element={<TeacherLogin key="teacher-login" />} />
        <Route path="/school/admin-login" element={<TeacherLogin key="admin-login" adminOnly />} />
        <Route path="/school/dashboard" element={<TeacherDashboard />} />
        <Route path="/school/admin" element={<AdminDashboard />} />
        <Route path="/school/activities" element={<TeacherActivities />} />
        <Route path="/school/admin/activities" element={<AdminActivities />} />
        <Route path="/owner" element={<OwnerLogin />} />
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
      <footer className="site-footer">
        <Link to="/privacy">Privacy policy</Link>
      </footer>
    </BrowserRouter>
  );
}

export default App;