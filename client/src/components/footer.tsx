import './footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer__container">
                {/* Left Column: Dummy Links */}
                <div className="footer__links sora-heading">
                    <a href="#features" className="footer__link">features</a>
                    <a href="#security" className="footer__link">security</a>
                    <a href="#docs" className="footer__link">docs</a>
                    <a href="#contact" className="footer__link">contact us</a>
                </div>

                {/* Right Column: Massive Brand Text */}
                <div className="footer__brand sora-heading">
                    ripl<span className="footer__brand-dot">.</span>
                </div>
            </div>

            {/* Bottom Row */}
            <div className="footer__bottom sora-heading">
                <span>© 2026 ripl. all rights reserved.</span>
                <div className="footer__socials">
                    <a href="#twitter" className="footer__social-link">twitter</a>
                    <a href="#instagram" className="footer__social-link">instagram</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
