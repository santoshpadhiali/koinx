import React from "react";
import type { RealisedGains } from "../context/HarvestContext";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatINR } from "../utils/formatters";

interface GainsCardProps {
  title: string;
  data: RealisedGains | null;
  variant: "pre" | "post";
}

export const GainsCard: React.FC<GainsCardProps> = ({ title, data, variant }) => {
  if (!data) {
    return (
      <div className={`gains-card-skeleton ${variant}`}>
        <div className="skeleton-title"></div>
        <div className="skeleton-gains"></div>
        <div className="skeleton-details"></div>
      </div>
    );
  }

  const isPre = variant === "pre";
  const { stcg, ltcg, totalRealised } = data;
  const totalGainsColor = totalRealised >= 0 ? "text-success" : "text-danger";
  const stcgNetColor = stcg.net >= 0 ? "text-success" : "text-danger";
  const ltcgNetColor = ltcg.net >= 0 ? "text-success" : "text-danger";

  return (
    <div className={`gains-card ${variant} animate-fade-in`}>
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
        <span className={`badge ${variant}`}>{isPre ? "Current Status" : "Projected"}</span>
      </div>

      <div className="total-gains-section">
        <p className="total-gains-label">Realised Capital Gains</p>
        <h2 className={`total-gains-value ${isPre ? totalGainsColor : "text-white"}`}>
          {formatINR(totalRealised)}
        </h2>
      </div>

      <div className="card-divider"></div>

      <div className="gains-grid">
        {/* Short Term Capital Gains Section */}
        <div className="gain-group">
          <div className="group-header">
            <span className="group-title-container">
              <span className="dot stcg"></span>
              <h4>Short-Term (STCG)</h4>
            </span>
            <span className={`group-net ${isPre ? stcgNetColor : "text-white-semi"}`}>
              Net: {formatINR(stcg.net)}
            </span>
          </div>
          
          <div className="group-details">
            <div className="detail-item">
              <span className="detail-label">Profits</span>
              <span className="detail-value profit">
                <TrendingUp size={14} className="icon-profit" />
                {formatINR(stcg.profits)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Losses</span>
              <span className="detail-value loss">
                <TrendingDown size={14} className="icon-loss" />
                {formatINR(stcg.losses)}
              </span>
            </div>
          </div>
        </div>

        {/* Long Term Capital Gains Section */}
        <div className="gain-group">
          <div className="group-header">
            <span className="group-title-container">
              <span className="dot ltcg"></span>
              <h4>Long-Term (LTCG)</h4>
            </span>
            <span className={`group-net ${isPre ? ltcgNetColor : "text-white-semi"}`}>
              Net: {formatINR(ltcg.net)}
            </span>
          </div>
          
          <div className="group-details">
            <div className="detail-item">
              <span className="detail-label">Profits</span>
              <span className="detail-value profit">
                <TrendingUp size={14} className="icon-profit" />
                {formatINR(ltcg.profits)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Losses</span>
              <span className="detail-value loss">
                <TrendingDown size={14} className="icon-loss" />
                {formatINR(ltcg.losses)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .gains-card {
          border-radius: var(--radius-md);
          padding: 28px;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          transition: var(--transition-normal);
        }

        .gains-card.pre {
          background: var(--bg-card-dark);
          box-shadow: var(--shadow-card);
          border: 1px solid var(--border-color);
        }

        .gains-card.post {
          background: var(--bg-card-blue);
          box-shadow: var(--shadow-blue-card);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .gains-card:hover {
          transform: translateY(-2px);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .card-title {
          font-size: 1.15rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .post .card-title {
          color: var(--text-white);
        }

        .badge {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .badge.pre {
          background: rgba(148, 163, 184, 0.1);
          color: var(--text-secondary);
        }

        .badge.post {
          background: rgba(255, 255, 255, 0.2);
          color: var(--text-white);
          backdrop-filter: blur(4px);
        }

        .total-gains-section {
          margin-bottom: 20px;
        }

        .total-gains-label {
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        .post .total-gains-label {
          color: rgba(255, 255, 255, 0.7);
        }

        .total-gains-value {
          font-size: 2.25rem;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .text-success {
          color: var(--color-success);
        }

        .text-danger {
          color: var(--color-danger);
        }

        .text-white-semi {
          color: rgba(255, 255, 255, 0.85);
        }

        .card-divider {
          height: 1px;
          background: var(--border-color);
          margin-bottom: 20px;
        }

        .post .card-divider {
          background: rgba(255, 255, 255, 0.15);
        }

        .gains-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .gain-group {
          background: rgba(15, 23, 42, 0.3);
          border-radius: var(--radius-sm);
          padding: 16px;
          border: 1px solid rgba(255, 255, 255, 0.03);
        }

        .post .gain-group {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(8px);
        }

        .group-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 0.9rem;
        }

        .group-title-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .dot.stcg {
          background: var(--color-accent);
        }

        .dot.ltcg {
          background: var(--color-primary);
        }

        .post .dot.ltcg {
          background: #38bdf8;
        }

        .group-header h4 {
          font-weight: 500;
          color: var(--text-primary);
        }

        .post .group-header h4 {
          color: var(--text-white);
        }

        .group-net {
          font-weight: 600;
        }

        .group-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .detail-label {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .post .detail-label {
          color: rgba(255, 255, 255, 0.6);
        }

        .detail-value {
          font-size: 0.95rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .post .detail-value {
          color: var(--text-white) !important;
        }

        .detail-value.profit {
          color: var(--color-success);
        }

        .detail-value.loss {
          color: var(--color-danger);
        }

        .icon-profit {
          stroke: var(--color-success);
        }

        .icon-loss {
          stroke: var(--color-danger);
        }

        .post .icon-profit,
        .post .icon-loss {
          stroke: var(--text-white);
        }

        /* Skeletons */
        .gains-card-skeleton {
          border-radius: var(--radius-md);
          padding: 28px;
          height: 380px;
          background: var(--bg-card-dark);
          border: 1px solid var(--border-color);
          position: relative;
        }

        .gains-card-skeleton::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.03) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};
