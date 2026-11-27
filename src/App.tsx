import { Navigate, Route, Routes, type Location } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { PageTransition } from './components/motion/PageTransition';
import { SmoothScroll } from './components/motion/SmoothScroll';
import { GuestOnly, RequireAdmin, RequireAuth } from './auth/guards';
import Home from './pages/Home/Home';
import Briefing from './pages/Briefing/Briefing';
import Detail from './pages/Detail/Detail';
import Ai from './pages/Ai/Ai';
import Library from './pages/Library/Library';
import Course from './pages/Course/Course';
import Live from './pages/Live/Live';
import Toolkit from './pages/Toolkit/Toolkit';
import Message from './pages/Message/Message';
import Community from './pages/Community/Community';
import My from './pages/My/My';
import Settings from './pages/Settings/Settings';
import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import ResetPassword from './pages/Login/ResetPassword';
import Onboarding from './pages/Onboarding/Onboarding';
import Admin from './pages/Admin/Admin';

export default function App() {
  return (
    <SmoothScroll>
      <PageTransition>{(location) => <AppRoutes location={location} />}</PageTransition>
    </SmoothScroll>
  );
}

function AppRoutes({ location }: { location: Location }) {
  return (
    <Routes location={location}>
      {/* Signed-in app (top nav on PC, header + bottom tabs on mobile) */}
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Home />} />
        <Route path="briefing" element={<Briefing />} />
        <Route path="detail/:id?" element={<Detail />} />
        <Route path="ai" element={<Ai />} />
        <Route path="library" element={<Library />} />
        <Route path="course/:id?" element={<Course />} />
        <Route path="live" element={<Live />} />
        <Route path="toolkit" element={<Toolkit />} />
        <Route path="message" element={<Message />} />
        <Route path="community/:roomId?" element={<Community />} />
        <Route path="my" element={<My />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Public */}
      <Route path="landing" element={<Landing />} />
      <Route
        path="login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />
      <Route path="reset-password" element={<ResetPassword />} />

      {/* Signed in, own chrome */}
      <Route
        path="onboarding"
        element={
          <RequireAuth allowUnonboarded>
            <Onboarding />
          </RequireAuth>
        }
      />
      <Route
        path="admin"
        element={
          <RequireAdmin>
            <Admin />
          </RequireAdmin>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
