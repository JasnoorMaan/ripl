import { useEffect, useState } from 'react';
import './navbar.css';

interface NavbarProps {
    user: any;
    onNavigate: (path: string) => void;
}

const Navbar = ({ user, onNavigate }: NavbarProps) => {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLoginClick = () => {
        if (user) {
            onNavigate('/dashboard');
        } else {
            window.location.href = '/auth/google/login';
        }
    };

    return (
        <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
            <div className="navbar__container">
                {/* Brand Logo */}
                <div className="navbar__logo sora-heading" onClick={() => onNavigate('/')}>
                    ripl<span className="logo-dot">.</span>
                </div>

                {/* Center Links */}
                <div className="navbar__links sora-heading">
                    <a href="#features" className="navbar__link">features</a>
                    <a href="#security" className="navbar__link">security</a>
                    <a href="#about" className="navbar__link">about</a>
                </div>

                {/* Action Button */}
                <div className="navbar__actions sora-heading">
                    <button className="navbar__login-btn" onClick={handleLoginClick}>
                        {user ? 'dashboard' : 'login'}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
