import SplineHero from './spline/hero';
import './hero.css';

const Hero = () => {
    return (
        <section className="hero">
            {/* Spline 3D animation fills the background */}
            <SplineHero />

            {/* Text overlay — top-left headline */}
            <div className="hero__headline">
                <h1 className="sora-heading">
                    we know only<br />what you tell us
                </h1>
                <button className="hero__cta sora-heading">
                    get ios automation
                    <span className="hero__cta-arrow">→</span>
                </button>
            </div>

            {/* Text overlay — bottom-right descriptor */}
            <p className="hero__descriptor sora-heading">
                your own ai money tracker which gives you analysis of the
                transactions you disclose with it. ps :D we advise you disclose
                all for the full picture
            </p>
        </section>
    );
};

export default Hero;