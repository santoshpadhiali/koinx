import React from "react";
import { HarvestProvider, useHarvest } from "./context/HarvestContext";
import { GainsCard } from "./components/GainsCard";
import { SavingsBanner } from "./components/SavingsBanner";
import { HoldingsTable } from "./components/HoldingsTable";
import { 
  Percent, 
  RefreshCw, 
  AlertCircle, 
  HelpCircle, 
  Coins, 
  LineChart
} from "lucide-react";

const DashboardContent: React.FC = () => {
  const {
    preGains,
    postGains,
    loading,
    error,
    taxRate,
    setTaxRate,
    refreshData,
    forceErrorState,
    setForceErrorState
  } = useHarvest();

  // Loading State UI
  if (loading) {
    return (
      <div className="flex-center-container min-h-60 animate-fade-in">
        <div className="loader-container">
          <div className="spinner"></div>
          <p className="loading-text">Fetching live portfolio data...</p>
        </div>
      </div>
    );
  }

  // Error State UI
  if (error) {
    return (
      <div className="flex-center-container min-h-60 animate-fade-in">
        <div className="error-card">
          <AlertCircle className="error-icon" size={48} />
          <h3 className="error-title">Unable to Fetch Portfolio</h3>
          <p className="error-message">{error}</p>
          <div className="error-actions">
            {forceErrorState && (
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setForceErrorState(false);
                }}
              >
                Disable Simulated Error
              </button>
            )}
            <button className="btn btn-primary" onClick={refreshData}>
              <RefreshCw size={16} />
              <span>Retry Request</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Savings computation
  const preGainsValue = preGains?.totalRealised || 0;
  const postGainsValue = postGains?.totalRealised || 0;

  return (
    <div className="animate-fade-in">
      {/* Dashboard Top Section with title and tax configuration */}
      <div className="dashboard-summary-bar">
        <div className="summary-text-group">
          <h2>Tax Loss Harvesting Summary</h2>
          <p>Select holdings from the table below to harvest losses and reduce your tax burden.</p>
        </div>

        <div className="tax-controls-card">
          <div className="tax-label-group">
            <Percent size={16} className="text-primary" />
            <span>Simulate Tax Rate:</span>
          </div>
          <div className="tax-buttons">
            {[0.10, 0.15, 0.30].map((rate) => (
              <button
                key={rate}
                className={`tax-btn ${taxRate === rate ? "active" : ""}`}
                onClick={() => setTaxRate(rate)}
              >
                {rate * 100}%
              </button>
            ))}
          </div>
          <span className="tax-info" title="30% for crypto in India, 15% for STCG stocks, 10% for LTCG stocks">
            <HelpCircle size={14} />
          </span>
        </div>
      </div>

      {/* Capital Gains Summary Cards Grid */}
      <div className="cards-grid">
        <GainsCard 
          title="Current Capital Gains" 
          data={preGains} 
          variant="pre" 
        />
        <GainsCard 
          title="After Harvesting" 
          data={postGains} 
          variant="post" 
        />
      </div>

      {/* Savings Notification Alert */}
      <SavingsBanner 
        preGainsValue={preGainsValue}
        postGainsValue={postGainsValue}
        taxRate={taxRate}
      />

      {/* Holdings Listing */}
      <HoldingsTable />

      {/* Educational Walkthrough Section */}
      <div className="info-guide-card">
        <h3 className="guide-title">
          <LineChart size={20} className="text-primary" />
          <span>Understanding Tax Loss Harvesting</span>
        </h3>
        <div className="guide-grid">
          <div className="guide-step">
            <div className="step-num">1</div>
            <h4>Identify Losses</h4>
            <p>Look for assets in your portfolio whose current price is lower than their average buy price, resulting in capital losses.</p>
          </div>
          <div className="guide-step">
            <div className="step-num">2</div>
            <h4>Sell and Offset</h4>
            <p>Sell the losing assets. In India and worldwide, realized capital losses can offset taxable capital gains to lower your tax liability.</p>
          </div>
          <div className="guide-step">
            <div className="step-num">3</div>
            <h4>Save on Taxes</h4>
            <p>Your net realized capital gains drop, directly reducing your tax liability for the financial year.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  // Read simulated error state to sync checkbox in header
  const [headerErrorSim, setHeaderErrorSim] = React.useState<boolean>(() => {
    return localStorage.getItem("force_api_error") === "true";
  });

  const toggleHeaderError = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    localStorage.setItem("force_api_error", checked ? "true" : "false");
    setHeaderErrorSim(checked);
    // Reload page to apply simulated error
    window.location.reload();
  };

  return (
    <HarvestProvider>
      <div className="app-layout">
        {/* Navigation Bar */}
        <header className="navbar">
          <div className="navbar-container">
            <div className="brand">
              <div className="brand-logo">
                <Coins size={22} className="brand-icon" />
              </div>
              <span className="brand-name">Koin<span className="brand-accent">X</span></span>
            </div>
            
            <div className="navbar-tools">
              <label className="toggle-switch" title="Toggle this to test how the UI behaves during an API request failure">
                <input 
                  type="checkbox" 
                  checked={headerErrorSim}
                  onChange={toggleHeaderError}
                />
                <span className="slider"></span>
                <span className="toggle-label text-muted">Simulate API Error</span>
              </label>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="app-container">
          <DashboardContent />
        </main>
      </div>

      <style>{`
        .app-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .navbar {
          background: rgba(18, 24, 39, 0.8);
          border-bottom: 1px solid var(--border-color);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .navbar-container {
          max-width: 1280px;
          margin: 0 auto;
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        @media (min-width: 768px) {
          .navbar-container {
            padding: 20px 32px;
          }
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-logo {
          background: var(--color-primary);
          color: var(--text-white);
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 82, 254, 0.3);
        }

        .brand-name {
          font-size: 1.4rem;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: var(--text-primary);
        }

        .brand-accent {
          color: var(--color-primary);
        }

        .navbar-tools {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        /* Toggle switch */
        .toggle-switch {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 0.8rem;
          user-select: none;
        }

        .toggle-switch input {
          display: none;
        }

        .slider {
          position: relative;
          width: 36px;
          height: 20px;
          background: #1e293b;
          border-radius: 20px;
          transition: var(--transition-fast);
          border: 1px solid var(--border-color);
        }

        .slider::before {
          content: "";
          position: absolute;
          width: 14px;
          height: 14px;
          left: 2px;
          bottom: 2px;
          background: #64748b;
          border-radius: 50%;
          transition: var(--transition-fast);
        }

        input:checked + .slider {
          background: var(--color-danger);
          border-color: rgba(244, 63, 94, 0.5);
        }

        input:checked + .slider::before {
          transform: translateX(16px);
          background: var(--text-white);
        }

        .toggle-label {
          font-weight: 500;
        }

        /* Dashboard Top summary styles */
        .dashboard-summary-bar {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 32px;
        }

        @media (min-width: 992px) {
          .dashboard-summary-bar {
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-end;
          }
        }

        .summary-text-group h2 {
          font-size: 1.6rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .summary-text-group p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        .tax-controls-card {
          background: var(--bg-card-dark);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: var(--shadow-card);
        }

        .tax-label-group {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .tax-buttons {
          display: flex;
          gap: 6px;
          background: var(--bg-input);
          padding: 4px;
          border-radius: 6px;
          border: 1px solid var(--border-color);
        }

        .tax-btn {
          border: none;
          background: none;
          color: var(--text-muted);
          font-weight: 600;
          font-size: 0.8rem;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .tax-btn:hover {
          color: var(--text-primary);
        }

        .tax-btn.active {
          background: var(--color-primary);
          color: var(--text-white);
        }

        .tax-info {
          display: flex;
          align-items: center;
          color: var(--text-muted);
          cursor: help;
          transition: var(--transition-fast);
        }

        .tax-info:hover {
          color: var(--text-secondary);
        }

        /* Summary Cards Grid */
        .cards-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          margin-bottom: 32px;
        }

        @media (min-width: 992px) {
          .cards-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        /* Flex helpers */
        .flex-center-container {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
        }

        .min-h-60 {
          min-height: calc(100vh - 180px);
        }

        /* Loader */
        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid var(--bg-card-dark);
          border-top-color: var(--color-primary);
          border-radius: 50%;
          animation: spin 1s infinite linear;
        }

        .loading-text {
          color: var(--text-secondary);
          font-size: 0.95rem;
          font-weight: 500;
        }

        /* Error UI */
        .error-card {
          background: var(--bg-card-dark);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 40px;
          max-width: 480px;
          width: 100%;
          text-align: center;
          box-shadow: var(--shadow-card);
        }

        .error-icon {
          color: var(--color-danger);
          margin-bottom: 20px;
        }

        .error-title {
          font-size: 1.3rem;
          font-weight: 700;
          margin-bottom: 12px;
          color: var(--text-primary);
        }

        .error-message {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 28px;
        }

        .error-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          justify-content: center;
        }

        @media (min-width: 480px) {
          .error-actions {
            flex-direction: row;
          }
        }

        /* General Button Styles */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: var(--radius-sm);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: var(--transition-fast);
          height: 40px;
        }

        .btn-primary {
          background: var(--color-primary);
          color: var(--text-white);
          border: none;
          box-shadow: 0 4px 12px rgba(0, 82, 254, 0.2);
        }

        .btn-primary:hover {
          background: #1a66ff;
          transform: translateY(-1px);
        }

        .btn-secondary {
          background: var(--bg-input);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }

        .btn-secondary:hover {
          border-color: #334155;
          color: var(--text-primary);
        }

        /* Educational Guide Card */
        .info-guide-card {
          background: var(--bg-card-dark);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 32px;
          margin-top: 48px;
          box-shadow: var(--shadow-card);
        }

        .guide-title {
          font-size: 1.15rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 14px;
        }

        .guide-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
        }

        @media (min-width: 768px) {
          .guide-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .guide-step {
          display: flex;
          flex-direction: column;
          gap: 10px;
          position: relative;
        }

        .step-num {
          background: rgba(0, 82, 254, 0.1);
          color: var(--color-primary);
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.85rem;
        }

        .guide-step h4 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .guide-step p {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }
      `}</style>
    </HarvestProvider>
  );
};

export default App;
