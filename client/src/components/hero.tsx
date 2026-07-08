import SplineHero from './spline/hero';
import './hero.css';

interface HeroProps {
    user: any;
    onNavigate: (path: string) => void;
}

const Hero = ({ user, onNavigate }: HeroProps) => {
    const handleCtaClick = () => {
        if (user) {
            onNavigate('/dashboard');
        } else {
            window.location.href = '/auth/google/login';
        }
    };

    return (
        <section className="hero">
            {/* Spline 3D animation fills the background */}
            <SplineHero />

            {/* Text overlay — top-left headline */}
            <div className="hero__headline">
                <h1 className="sora-heading">
                    we know only<br />what you tell us
                </h1>
                <button className="hero__cta sora-heading" onClick={handleCtaClick}>
                    get ios automation
                    <span className="hero__cta-arrow">→</span>
                </button>
            </div>

            {/* Text overlay — bottom-right descriptor */}
            <p className="hero__descriptor sora-heading">
                your lil ai money tracker, knows literally nothing unless you tell it. we're not looking at your bank but pls disclose everything or the analysis is just vibes.
            </p>
        </section>
    );
};

export default Hero;