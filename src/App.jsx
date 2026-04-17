import './index.css';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage from './LandingPage';
import PatientDashboard from './PatientDashboard';
import PatientProfileForm from './PatientProfileForm';
import DoctorSignup from './DoctorSignup';
import DoctorDashboard from './DoctorDashboard';
import DoctorDashboards from './DoctorDashboards';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<PatientDashboard />} />
        <Route path="/intake-form" element={<PatientProfileForm />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor-signup" element={<DoctorSignup />} />
        <Route path="/doctor-dashboards" element={<DoctorDashboards />} />
      </Routes>
      <Toaster position="top-right" toastOptions={{ duration: 4500 }} />
    </>
  );
}

export default App;