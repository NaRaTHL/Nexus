import React from 'react';

const MainLayout = ({ children, activeTab }) => {
    return (
        <main className="main-content fade-in" key={activeTab}>
            <header style={{ marginBottom: 'var(--spacing-xl)' }}>
                <h2 style={{
                    fontSize: 'var(--font-size-2xl)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--color-text-primary)'
                }}>
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
                    Manage your personal utilities effortlessly.
                </p>
            </header>

            <div className="module-container">
                {children}
            </div>
        </main>
    );
};

export default MainLayout;
