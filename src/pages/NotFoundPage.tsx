import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Tag } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { Footer } from '../components/Footer';
import { useTheme } from '../context/ThemeContext';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="restored-portfolio" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activeSection="" fastReveal />

      <main id="main" className="premium-section not-found-main" style={{ flex: 1 }}>
        <AnimatedBackground />
        <div className="container-custom not-found-container">
          <section className="glass-card not-found-card" aria-labelledby="not-found-title">
            <span className="not-found-badge">404 Error</span>
            <h1 id="not-found-title" style={{ color: colors.textPrimary }}>
              Page not found
            </h1>
            <p className="not-found-copy" style={{ color: colors.textSecondary }}>
              The page you requested could not be found. It may have been moved, renamed, or removed.
            </p>
            <div className="not-found-actions">
              <button
                type="button"
                className="btn-primary not-found-btn"
                onClick={() => navigate('/', { replace: true })}
              >
                <Home size={17} aria-hidden="true" />
                <span>Back to Home</span>
              </button>
              <Link to="/pricing" replace className="btn-secondary not-found-btn">
                <Tag size={17} aria-hidden="true" />
                <span>View Pricing</span>
              </Link>
              <button
                type="button"
                className="not-found-back-link"
                onClick={() => {
                  if (window.history.length > 1) {
                    navigate(-1);
                  } else {
                    navigate('/', { replace: true });
                  }
                }}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Go back</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
