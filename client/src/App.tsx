import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { LocaleProvider } from './contexts/LocaleContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import type { Role } from './types';

import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import OfflineEducation from './pages/OfflineEducation';
import Universities from './pages/Universities';
import UniversityDetails from './pages/UniversityDetails';
import InternationalStudents from './pages/InternationalStudents';
import Dormitories from './pages/Dormitories';
import DormitoryDetails from './pages/DormitoryDetails';
import StudentLife from './pages/StudentLife';
import Scholarships from './pages/Scholarships';
import Career from './pages/Career';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdmissionApply from './pages/AdmissionApply';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

const areas: { path: string; roles: Role[] }[] = [
  { path: 'student', roles: ['student'] },
  { path: 'teacher', roles: ['teacher', 'admin'] },
  { path: 'admin', roles: ['admin'] },
  { path: 'dormitory', roles: ['dormitory_manager', 'admin'] },
  { path: 'admissions', roles: ['admission_manager', 'admin'] },
];

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LocaleProvider>
          <ToastProvider>
            <AuthProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                  <Route element={<PublicLayout />}>
                    <Route index element={<Home />} />
                    <Route path="about" element={<About />} />
                    <Route path="courses" element={<Courses />} />
                    <Route path="courses/:id" element={<CourseDetails />} />
                    <Route path="offline-education" element={<OfflineEducation />} />
                    <Route path="universities" element={<Universities />} />
                    <Route path="universities/:id" element={<UniversityDetails />} />
                    <Route path="international-students" element={<InternationalStudents />} />
                    <Route path="dormitories" element={<Dormitories />} />
                    <Route path="dormitories/:id" element={<DormitoryDetails />} />
                    <Route path="student-life" element={<StudentLife />} />
                    <Route path="scholarships" element={<Scholarships />} />
                    <Route path="career" element={<Career />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route element={<ProtectedRoute roles={['student']} />}>
                      <Route path="admission-apply" element={<AdmissionApply />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Route>

                  <Route element={<ProtectedRoute />}>
                    <Route path="dashboard" element={<DashboardLayout />}>
                      <Route index element={<Navigate to="student" replace />} />
                      {areas.map((area) => (
                        <Route key={area.path} element={<ProtectedRoute roles={area.roles} />}>
                          <Route path={area.path} element={<Dashboard />} />
                          <Route path={`${area.path}/:section`} element={<Dashboard />} />
                        </Route>
                      ))}
                    </Route>
                  </Route>
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </ToastProvider>
        </LocaleProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
