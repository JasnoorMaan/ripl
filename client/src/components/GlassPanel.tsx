import type { ReactNode } from 'react';
import './glass.css';

export function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div className={`glass ${className}`}>
            {children}
        </div>
    );
}
