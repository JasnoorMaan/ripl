import { useEffect, useState } from 'react';
import { TransactionMap } from './TransactionMap';
import { GlassPanel } from './GlassPanel';
import './dashboard.css';

interface DashboardProps {
    email: string;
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
}

const Dashboard = ({ email, onLogout }: DashboardProps) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [insights, setInsights] = useState<Insight[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [insightsLoading, setInsightsLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await fetch('/transactions/feed');
                if (res.ok) setTransactions(await res.json());
            } catch (e) {
                console.error('Error fetching transactions:', e);
            } finally {
                setIsLoading(false);
            }
        };
        const fetchInsights = async () => {
            try {
                const res = await fetch('/insights/');
                if (res.ok) setInsights(await res.json());
            } catch (e) {
                console.error('Error fetching insights:', e);
            } finally {
                setInsightsLoading(false);
            }
        };
        fetchTransactions();
        fetchInsights();
    }, []);

    return (
        <div className="dashboard-page">
            <div className="dashboard-page__background-glow" />

            {/* ── Header ── */}
            <header className="dashboard-header">
                <div className="dashboard-header__logo sora-heading">
                    ripl<span className="logo-dot">.</span>
                </div>
                <div className="dashboard-header__actions">
                    <span className="dashboard-header__user sora-heading">{email}</span>
                    <button className="dashboard-header__logout-btn sora-heading" onClick={onLogout}>
                        logout
                    </button>
                </div>
            </header>

            {/* ── Main (fills remaining viewport height) ── */}
            <main className="dashboard-main">

                {/* ── ROW 1: hero text + map ── */}
                <div className="dashboard-top-row">
                    <div className="dashboard-hero">
                        {/* <div className="dashboard-hero__status">
                            <span className="status-indicator">
                                <span className="status-indicator__dot" />
                                tracking active
                            </span>
                        </div> */}
                        <h1 className="dashboard-hero__title sora-heading">your transaction feed</h1>
                        <p className="dashboard-hero__desc">
                            Automations are active. Transactions from your selected payment apps on iOS are securely forwarded here.
                        </p>
                    </div>

                    <div className="dashboard-map-panel">
                        <TransactionMap transactions={transactions} />
                    </div>
                </div>

                {/* ── ROW 2: transactions table + AI insights (span full width) ── */}
                <div className="dashboard-bottom-row">

                    {/* Left: transaction feed */}
                    <GlassPanel className="dashboard-card feed-card">
                        <h2 className="dashboard-card__title sora-heading">recent activity</h2>

                        {isLoading ? (
                            <div className="feed-loading">
                                <div className="spinner" />
                                <p>loading transaction feed...</p>
                            </div>
                        ) : transactions.length === 0 ? (
                            <div className="feed-empty">
                                <div className="feed-empty__icon">⇄</div>
                                <h3 className="sora-heading">no transactions logged</h3>
                                <p>Use your downloaded iOS automation to record your first transaction.</p>
                            </div>
                        ) : (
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
                                        {transactions.map(tx => (
                                            <tr key={tx.id} className="transaction-row">
                                                <td>{new Date(tx.created_at).toLocaleDateString('en-IN')}</td>
                                                <td>
                                                    <span className={`source-badge badge-${tx.app?.toLowerCase().replace(/\s/g, '') || 'generic'}`}>
                                                        {tx.app || 'shortcut'}
                                                    </span>
                                                </td>
                                                <td>{tx.category}</td>
                                                <td>{tx.description || '—'}</td>
                                                <td className="text-right amount-col">
                                                    ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </GlassPanel>

                    {/* Right: AI insights */}
                    <GlassPanel className="dashboard-card insights-panel">
                        <div className="insights-column__header">
                            <h2 className="dashboard-card__title sora-heading">ripl intelligence</h2>
                            {/* <span className="insights-badge">ai</span> */}
                        </div>

                        <div className="insights-scroll">
                            {insightsLoading ? (
                                <div className="insight-card insight-card--loading">
                                    <div className="spinner" />
                                    <p>analyzing your spending...</p>
                                </div>
                            ) : insights.length === 0 ? (
                                <div className="insight-card insight-card--empty">
                                    <p>Insights appear once you have a few transactions. Check back after a week of tracking.</p>
                                </div>
                            ) : (
                                insights.map(ins => (
                                    <div key={ins.id} className={`insight-card insight-card--${ins.kind}`}>
                                        <div className="insight-card__kind sora-heading">{ins.kind}</div>
                                        <h3 className="insight-card__title sora-heading">{ins.title}</h3>
                                        <p className="insight-card__body">{ins.body}</p>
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