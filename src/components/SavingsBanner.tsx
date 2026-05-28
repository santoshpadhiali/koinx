import React from "react";
import { Sparkles, Info } from "lucide-react";
import { formatINR } from "../utils/formatters";

interface SavingsBannerProps {
  preGainsValue: number;
  postGainsValue: number;
  taxRate: number; // e.g. 0.3
}

export const SavingsBanner: React.FC<SavingsBannerProps> = ({
  preGainsValue,
  postGainsValue,
  taxRate,
}) => {
  // Only show if pre-harvesting gains are higher than post-harvesting gains
  const gainsSaved = preGainsValue - postGainsValue;
  const isSaving = gainsSaved > 0;

  if (!isSaving) return null;

  // Calculate actual estimated tax saved
  const estimatedTaxSaved = gainsSaved * taxRate;

  return (
    <div className="savings-banner animate-slide-down animate-pulse-glow">
      <div className="banner-content">
        <div className="icon-container">
          <Sparkles className="sparkles-icon" size={20} />
        </div>
        <div className="text-container">
          <h4 className="banner-title">
            Tax Loss Harvesting Active!
          </h4>
          <p className="banner-description">
            You're going to save <strong className="highlight-text">{formatINR(estimatedTaxSaved)}</strong> in estimated taxes.
          </p>
          <div className="banner-breakdown">
            <span className="breakdown-item">
              Taxable Gains Offset: <span className="text-white font-medium">{formatINR(gainsSaved)}</span>
            </span>
            <span className="bullet-separator">•</span>
            <span className="breakdown-item">
              Calculated at <span className="text-white font-medium">{(taxRate * 100).toFixed(0)}% Tax Rate</span>
            </span>
          </div>
        </div>
      </div>

      <div className="banner-tooltip-info">
        <Info size={14} className="info-icon" />
        <span className="tooltip-text">
          Losses harvested offset matching gains, lowering net taxable capital gains and saving tax.
        </span>
      </div>

      <style>{`
        .savings-banner {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%);
          border: 1px solid rgba(16, 185, 129, 0.3);
          border-radius: var(--radius-md);
          padding: 20px 24px;
          margin-bottom: 32px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          position: relative;
          overflow: hidden;
        }

        @media (min-width: 768px) {
          .savings-banner {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
        }

        .banner-content {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .icon-container {
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid rgba(16, 185, 129, 0.3);
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .sparkles-icon {
          color: #10b981;
        }

        .text-container {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .banner-title {
          font-size: 1.05rem;
          font-weight: 700;
          color: #10b981;
          letter-spacing: 0.2px;
        }

        .banner-description {
          font-size: 0.95rem;
          color: var(--text-secondary);
        }

        .highlight-text {
          color: #10b981;
          font-weight: 700;
          font-size: 1.05rem;
        }

        .banner-breakdown {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 6px;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .bullet-separator {
          color: var(--text-muted);
          opacity: 0.5;
        }

        .font-medium {
          font-weight: 500;
        }

        .text-white {
          color: var(--text-primary);
        }

        .banner-tooltip-info {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          color: var(--text-muted);
          background: rgba(15, 23, 42, 0.2);
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          border: 1px solid rgba(255, 255, 255, 0.02);
          max-width: 100%;
        }

        @media (min-width: 768px) {
          .banner-tooltip-info {
            max-width: 320px;
          }
        }

        .info-icon {
          flex-shrink: 0;
          color: var(--text-secondary);
        }

        .tooltip-text {
          line-height: 1.3;
        }
      `}</style>
    </div>
  );
};
