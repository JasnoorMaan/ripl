import { useState } from 'react';
import './onboarding.css';

interface OnboardingProps {
    email: string;
    token: string;
    onComplete: () => void;
}

const SHORTCUT_URL = 'https://www.icloud.com/shortcuts/10df4b39bf044e3c991b8821ac9fdd68';

const Onboarding = ({ email, token, onComplete }: OnboardingProps) => {
    const [step, setStep] = useState(1);
    const [downloadedKey, setDownloadedKey] = useState(false);
    const [downloadedShortcut, setDownloadedShortcut] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopyToken = () => {
        navigator.clipboard.writeText(token);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadKey = () => {
        const blob = new Blob([token], { type: 'text/plain' });
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'ripl-token.txt' });
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
        setDownloadedKey(true);
    };

    const handleGetShortcut = () => {
        window.open(SHORTCUT_URL, '_blank');
        setDownloadedShortcut(true);
    };

    const handleFinishSetup = async () => {
        setIsSaving(true);
        try {
            await fetch('/transactions/me/onboarded', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        } finally {
            setIsSaving(false);
            onComplete();
        }
    };

    return (
        <div className="onboarding-page">
            <header className="onboarding-header">
                <div className="onboarding-header__logo sora-heading">
                    ripl<span className="logo-dot">.</span>
                </div>
                <div className="onboarding-header__user sora-heading">{email}</div>
            </header>

            <main className="onboarding-container">
                <div className="stepper">
                    <div className={`step-dot ${step >= 1 ? 'step-dot--active' : ''}`}>1</div>
                    <div className={`step-line ${step >= 2 ? 'step-line--active' : ''}`} />
                    <div className={`step-dot ${step >= 2 ? 'step-dot--active' : ''}`}>2</div>
                </div>

                {step === 1 && (
                    <div className="onboarding-card fade-in">
                        <h2 className="onboarding-card__title sora-heading">get your access key</h2>
                        <p className="onboarding-card__subtitle">
                            Ripl requires an API token to safely link transaction triggers from your iOS device. Download your personalized configuration file to load it into Shortcuts.
                        </p>

                        <div className="onboarding-card__token-bubble">
                            <span className="token-text">{token}</span>
                            <button className="copy-btn" onClick={handleCopyToken} aria-label="Copy token">
                                {copied ? (
                                    <svg className="copy-icon-check" viewBox="0 0 24 24" width="16" height="16" stroke="#10B981" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                ) : (
                                    <svg className="copy-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                    </svg>
                                )}
                            </button>
                        </div>

                        <button className="onboarding-card__btn sora-heading" onClick={handleDownloadKey}>
                            {downloadedKey ? 'downloaded key config ✓' : 'download access key'}
                        </button>

                        {downloadedKey && (
                            <button
                                className="onboarding-card__btn onboarding-card__btn--secondary sora-heading animate-fade-in"
                                onClick={() => setStep(2)}
                            >
                                proceed to integrations →
                            </button>
                        )}
                    </div>
                )}

                {step === 2 && (
                    <div className="onboarding-card fade-in">
                        <h2 className="onboarding-card__title sora-heading">install ripl shortcut</h2>
                        <p className="onboarding-card__subtitle">
                            Click below to open and install the pre-configured iOS shortcut to enable automated tracking of transaction notifications.
                        </p>

                        <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'center' }}>
                            <button
                                className={`onboarding-card__btn sora-heading ${downloadedShortcut ? 'onboarding-card__btn--secondary' : ''}`}
                                onClick={handleGetShortcut}
                                style={{ width: 'auto', padding: '0.8rem 2rem' }}
                            >
                                {downloadedShortcut ? 'downloaded ripl shortcut ✓' : 'download ripl shortcut'}
                            </button>
                        </div>

                        <button
                            className={`onboarding-card__btn sora-heading ${(!downloadedShortcut || isSaving) ? 'btn-disabled' : ''}`}
                            onClick={handleFinishSetup}
                            disabled={!downloadedShortcut || isSaving}
                        >
                            {isSaving ? 'finishing setup...' : 'finish setup & view dashboard'}
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Onboarding;
