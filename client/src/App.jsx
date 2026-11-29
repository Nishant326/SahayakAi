import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import StudentDashboard from './pages/StudentDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import ConsultationPage from './pages/ConsultationPage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import VolunteersPage from './pages/VolunteersPage';
import AIAssistantPage from './pages/AIAssistantPage';
import GovFormsPage from './pages/GovFormsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/volunteer" element={<VolunteerDashboard />} />
        <Route path="/call/:sessionId" element={<ConsultationPage />} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/volunteers" element={<VolunteersPage />} />
        <Route path="/ai-assistant" element={<AIAssistantPage />} />
        <Route path="/forms" element={<GovFormsPage />} />
      </Routes>
    </BrowserRouter>
  );
}