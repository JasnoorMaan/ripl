import { useEffect, useState } from 'react';
import Navbar from './components/navbar';
import Hero from './components/hero';
import Footer from './components/footer';
import Onboarding from './components/onboarding';
import Dashboard from './components/dashboard';
import './App.css';

interface UserSession {
  email: string;
  token: string;
  onboarded: boolean;
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState<UserSession | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(path === '/dashboard');
  const [appLoaded, setAppLoaded] = useState(() => {
    return sessionStorage.getItem('ripl_has_loaded') === 'true';
  });
  const [showLoader] = useState(() => {
    return sessionStorage.getItem('ripl_has_loaded') !== 'true';
  });

  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [splineLoaded, setSplineLoaded] = useState(false);

  const navigate = (newPath: string) => {
    window.history.pushState({}, '', newPath);
    setPath(newPath);
  };

  // 1. 3-second minimum duration timer
  useEffect(() => {
    if (!showLoader) return;
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [showLoader]);

  // 2. Listen for custom 'spline_loaded' event from SplineHero
  useEffect(() => {
    if (!showLoader) return;
    const handleSplineLoad = () => {
      setSplineLoaded(true);
    };
    window.addEventListener('spline_loaded', handleSplineLoad);
    return () => window.removeEventListener('spline_loaded', handleSplineLoad);
  }, [showLoader]);

  // 3. Coordinate lift-off
  const isLandingPage = path !== '/dashboard';
  useEffect(() => {
    if (!showLoader) return;

    const canRaise = isLandingPage
      ? minTimeElapsed && splineLoaded
      : minTimeElapsed;

    if (canRaise) {
      setAppLoaded(true);
      setTimeout(() => {
        sessionStorage.setItem('ripl_has_loaded', 'true');
      }, 1500);
    }
  }, [minTimeElapsed, splineLoaded, isLandingPage, showLoader]);

  useEffect(() => {
    // Keep track of pathname transitions
    const handleLocationChange = () => {
      setPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      if (path === '/dashboard') {
        setIsAuthLoading(true);
      }
      try {
        const res = await fetch('/transactions/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
          if (path === '/dashboard') {
            window.location.href = '/';
          }
        }
      } catch (error) {
        setUser(null);
        if (path === '/dashboard') {
          window.location.href = '/';
        }
      } finally {
        setIsAuthLoading(false);
      }
    };

    checkAuth();
  }, [path]);

  const handleOnboardingComplete = () => {
    if (user) {
      setUser({ ...user, onboarded: true });
    }
  };

  const handleLogout = () => {
    // Basic client-side logout by redirecting to home
    // Since sessions are stored in an HttpOnly session cookie, we refresh/redirect to landing page.
    window.location.href = '/';
  };

  // 1. Loading Authentication State for Dashboard
  let pageContent: React.ReactNode;

  if (isAuthLoading) {
    pageContent = (
      <div className="onboarding-page" style={{ justifyContent: 'center' }}>
        <div className="onboarding-page__background-glow" />
        <div className="feed-loading">
          <div className="spinner"></div>
          <p className="sora-heading" style={{ color: 'rgba(255, 255, 255, 0.6)', marginTop: '1rem', textTransform: 'lowercase' }}>
            authenticating...
          </p>
        </div>
      </div>
    );
  } else if (path === '/dashboard' && user) {
    if (!user.onboarded) {
      pageContent = (
        <>
          <Hero user={user} onNavigate={navigate} />
          <Onboarding 
            email={user.email} 
            token={user.token} 
            onComplete={handleOnboardingComplete} 
          />
        </>
      );
    } else {
      pageContent = (
        <Dashboard 
          email={user.email} 
          token={user.token}
          onLogout={handleLogout} 
        />
      );
    }
  } else {
    pageContent = (
      <>
        <Navbar user={user} onNavigate={navigate} />
        <Hero user={user} onNavigate={navigate} />
        <Footer />
      </>
    );
  }

  return (
    <>
      {showLoader && (
        <div className={`curtain-loader ${appLoaded ? 'curtain-loader--raised' : ''}`}>
          <div className="loader-logo sora-heading">
            ripl<span className="loader-logo__dot" />
          </div>
        </div>
      )}
      {pageContent}
    </>
  );
}

export default App;