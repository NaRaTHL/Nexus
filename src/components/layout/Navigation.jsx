import React from 'react';
import './Navigation.css';

const navItems = [
    { id: 'expenses', label: 'Expenses', icon: '💰' },
    { id: 'visa', label: 'Visa Status', icon: '🛂' },
    { id: 'subscriptions', label: 'Subscriptions', icon: '🔁' },
    { id: 'todo', label: 'Tasks', icon: '✓' },
];

const Navigation = ({ activeTab, setActiveTab }) => {
    return (
        <nav className="main-nav glass-panel">
            <div className="nav-brand">
                <span className="nav-logo">⚡</span>
                <h1>UtilityTracker</h1>
            </div>

            <ul className="nav-list">
                {navItems.map((item) => (
                    <li key={item.id} className="nav-item">
                        <button
                            className={`nav-button ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label">{item.label}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Navigation;
