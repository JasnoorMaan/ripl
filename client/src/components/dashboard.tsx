import { useEffect, useState, useMemo } from 'react';
import { TransactionMap } from './TransactionMap';
import { GlassPanel } from './GlassPanel';
import './dashboard.css';

interface DashboardProps {
    email: string;
    token: string;
    onLogout: () => void;
}

interface Transaction {
    id: number;
    amount: number;
    category: string;
    description?: string;
    created_at: string;
    app?: string;
    lat?: number;
    lng?: number;
}

interface Insight {
    id: string;
    kind: 'summary' | 'anomaly' | 'trend';
    title: string;
    body: string;
    period: string;
    period_start?: string;
    period_end?: string;
    created_at?: string;
}

type TxPeriod = 'day' | 'week' | 'month';
type InsightPeriod = 'weekly' | 'monthly';

const SHORTCUT_URL = 'https://www.icloud.com/shortcuts/79239c1bc00c4d1380e121880707951f';

/* ── Tiny SVG icons (shared props baked in) ── */
const Icon = ({ d, size = 16, stroke = 'currentColor', strokeWidth = 2 }: {
    d: string; size?: number; stroke?: string; strokeWidth?: number;
}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
    </svg>
);

const icons = {
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82.67V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
    chevron: 'M6 9l6 6 6-6',
};

const fmtINR = (n: number, decimals = 2) =>
    '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-IN');

const fmtDateShort = (s: string) =>
    new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const PERIOD_LABELS: Record<TxPeriod, string> = { day: 'today', week: '7 days', month: '30 days' };

const Dashboard = ({ email, token, onLogout }: DashboardProps) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [insights, setInsights] = useState<Insight[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [insightsLoading, setInsightsLoading] = useState(true);
    const [txPeriod, setTxPeriod] = useState<TxPeriod>('week');
    const [insightPeriod, setInsightPeriod] = useState<InsightPeriod>('weekly');
    const [tokenCopied, setTokenCopied] = useState(false);
    const [setupOpen, setSetupOpen] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/transactions/feed');
                if (res.ok) setTransactions(await res.json());
            } catch (e) { console.error('Error fetching transactions:', e); }
            finally { setIsLoading(false); }
        })();
    }, []);

    useEffect(() => {
        setInsightsLoading(true);
        (async () => {
            try {
                const res = await fetch(`/insights/?period=${insightPeriod}`);
                if (res.ok) setInsights(await res.json());
            } catch (e) { console.error('Error fetching insights:', e); }
            finally { setInsightsLoading(false); }
        })();
    }, [insightPeriod]);

    const filteredTransactions = useMemo(() => {
        const now = new Date(), cutoff = new Date();
        if (txPeriod === 'day') cutoff.setHours(0, 0, 0, 0);
        else cutoff.setDate(now.getDate() - (txPeriod === 'week' ? 7 : 30));
        return transactions.filter(tx => new Date(tx.created_at) >= cutoff);
    }, [transactions, txPeriod]);

    const categorySummary = useMemo(() => {
        const map: Record<string, number> = {};
        let total = 0;
        for (const tx of filteredTransactions) {
            map[tx.category] = (map[tx.category] || 0) + tx.amount;
            total += tx.amount;
        }
        return { entries: Object.entries(map).sort((a, b) => b[1] - a[1]), total };
    }, [filteredTransactions]);

    const handleDownloadToken = () => {
        const blob = new Blob([token], { type: 'text/plain' });
        const a = Object.assign(document.createElement('a'), {
            href: URL.createObjectURL(blob), download: 'ripl-token.txt',
        });
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
    };

    const handleCopyToken = () => {
        navigator.clipboard.writeText(token);
        setTokenCopied(true);
        setTimeout(() => setTokenCopied(false), 2000);
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-page__background-glow" />

            <header className="dashboard-header">
                <div className="dashboard-header__logo sora-heading">
                    ripl<span className="logo-dot">.</span>
                </div>
                <div className="dashboard-header__actions">
                    <button
                        className={`dashboard-header__setup-btn sora-heading ${setupOpen ? 'dashboard-header__setup-btn--active' : ''}`}
                        onClick={() => setSetupOpen(!setupOpen)}
                        aria-expanded={setupOpen}
                    >
                        <Icon d={icons.gear} size={14} />
                        <span>setup tools</span>
                        <span className={`setup-btn__chevron ${setupOpen ? 'setup-btn__chevron--open' : ''}`}>
                            <Icon d={icons.chevron} size={13} strokeWidth={2.5} />
                        </span>
                    </button>
                    <span className="dashboard-header__user sora-heading">{email}</span>
                    <button className="dashboard-header__logout-btn sora-heading" onClick={onLogout}>logout</button>
                </div>
            </header>

            {/* Inline expandable drawer triggered by navbar button */}
            <div className={`setup-drawer ${setupOpen ? 'setup-drawer--open' : ''}`}>
                <div className="setup-drawer__inner">
                    <div className="setup-tools__content">
                        <div className="setup-tool-item">
                            <div className="setup-tool-item__info">
                                <h3 className="sora-heading">1. access key</h3>
                                <p>Download <strong>ripl-token.txt</strong> to your iPhone. When prompted by the shortcut, select this file from your Downloads to authenticate.</p>
                            </div>
                            <div className="setup-tool-item__actions">
                                <button className="setup-tool-btn sora-heading" onClick={handleDownloadToken}>
                                    download token
                                </button>
                                <button className="setup-tool-btn setup-tool-btn--ghost sora-heading" onClick={handleCopyToken}>
                                    {tokenCopied ? 'copied ✓' : 'copy token'}
                                </button>
                            </div>
                        </div>

                        <div className="setup-tools__divider" />

                        <div className="setup-tool-item">
                            <div className="setup-tool-item__info">
                                <h3 className="sora-heading">2. ios shortcut</h3>
                                <p>Install the shortcut, then go to <strong>Settings → Shortcuts → Automations</strong> and create a new automation triggered by payment app notifications. Set it to run this shortcut.</p>
                            </div>
                            <div className="setup-tool-item__actions">
                                <button className="setup-tool-btn sora-heading"
                                    onClick={() => window.open(SHORTCUT_URL, '_blank')}>
                                    install shortcut
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="dashboard-main">

                {/* ── ROW 1: hero + map ── */}
                <div className="dashboard-top-row">
                    <div className="dashboard-hero">
                        <h1 className="dashboard-hero__title sora-heading">your transaction feed</h1>
                        <p className="dashboard-hero__desc">
                            Automations are active. Transactions from your selected payment apps on iOS are securely forwarded here.
                        </p>
                    </div>
                    <div className="dashboard-map-panel">
                        <TransactionMap transactions={transactions} />
                    </div>
                </div>

                {/* ── ROW 2: transactions + insights ── */}
                <div className="dashboard-bottom-row">

                    <GlassPanel className="dashboard-card feed-card">
                        <div className="feed-card__header">
                            <h2 className="dashboard-card__title sora-heading">recent activity</h2>
                            <div className="pill-group">
                                {(['day', 'week', 'month'] as TxPeriod[]).map(p => (
                                    <button key={p} onClick={() => setTxPeriod(p)}
                                        className={`pill sora-heading ${txPeriod === p ? 'pill--active' : ''}`}>
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="feed-loading">
                                <div className="spinner" />
                                <p>loading transaction feed...</p>
                            </div>
                        ) : filteredTransactions.length === 0 ? (
                            <div className="feed-empty">
                                <div className="feed-empty__icon">⇄</div>
                                <h3 className="sora-heading">no transactions in {PERIOD_LABELS[txPeriod]}</h3>
                                <p>Use your downloaded iOS automation to record your first transaction.</p>
                            </div>
                        ) : (
                            <>
                                <div className="transactions-scroll">
                                    <table className="transactions-table">
                                        <thead>
                                            <tr>
                                                <th className="sora-heading">date</th>
                                                <th className="sora-heading">source</th>
                                                <th className="sora-heading">category</th>
                                                <th className="sora-heading">description</th>
                                                <th className="sora-heading text-right">amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredTransactions.map(tx => (
                                                <tr key={tx.id} className="transaction-row">
                                                    <td>{fmtDate(tx.created_at)}</td>
                                                    <td>
                                                        <span className={`source-badge badge-${tx.app?.toLowerCase().replace(/\s/g, '') || 'generic'}`}>
                                                            {tx.app || 'shortcut'}
                                                        </span>
                                                    </td>
                                                    <td>{tx.category}</td>
                                                    <td>{tx.description || '—'}</td>
                                                    <td className="text-right amount-col">{fmtINR(tx.amount)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="category-summary">
                                    <div className="category-summary__chips">
                                        {categorySummary.entries.map(([cat, amount]) => (
                                            <div key={cat} className="category-chip">
                                                <span className="category-chip__name sora-heading">{cat}</span>
                                                <span className="category-chip__amount">{fmtINR(amount, 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="category-summary__total">
                                        <span className="category-summary__total-label sora-heading">total</span>
                                        <span className="category-summary__total-amount sora-heading">{fmtINR(categorySummary.total)}</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </GlassPanel>

                    <GlassPanel className="dashboard-card insights-panel">
                        <div className="insights-column__header">
                            <h2 className="dashboard-card__title sora-heading">ripl intelligence</h2>
                            <div className="pill-group">
                                {(['weekly', 'monthly'] as InsightPeriod[]).map(p => (
                                    <button key={p} onClick={() => setInsightPeriod(p)}
                                        className={`pill sora-heading ${insightPeriod === p ? 'pill--active' : ''}`}>
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="insights-scroll">
                            {insightsLoading ? (
                                <div className="insight-card insight-card--loading">
                                    <div className="spinner" /><p>analyzing your spending...</p>
                                </div>
                            ) : insights.length === 0 ? (
                                <div className="insight-card insight-card--empty">
                                    <p>No {insightPeriod} insights yet. Check back after enough tracking data has been collected.</p>
                                </div>
                            ) : (
                                insights.map(ins => (
                                    <div key={ins.id} className={`insight-card insight-card--${ins.kind}`}>
                                        <div className="insight-card__meta">
                                            <span className="insight-card__kind sora-heading">{ins.kind}</span>
                                            {ins.created_at && (
                                                <span className="insight-card__date">
                                                    {new Date(ins.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="insight-card__title sora-heading">{ins.title}</h3>
                                        <p className="insight-card__body">{ins.body}</p>
                                        {ins.period_start && ins.period_end && (
                                            <span className="insight-card__range">
                                                {fmtDateShort(ins.period_start)} — {fmtDateShort(ins.period_end)}
                                            </span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </GlassPanel>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;