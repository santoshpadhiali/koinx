import React, { useState, useMemo } from "react";
import { useHarvest } from "../context/HarvestContext";
import { formatINR } from "../utils/formatters";
import { 
  ArrowUpDown, 
  Search, 
  Filter, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle 
} from "lucide-react";

type SortField = "coin" | "averageBuyPrice" | "currentPrice" | "stcg.gain" | "ltcg.gain";
type SortOrder = "asc" | "desc";

// Adaptive formatter for crypto balances
const formatBalance = (val: number): string => {
  if (val === 0) return "0.00";
  if (Math.abs(val) < 0.00001) {
    return val.toExponential(4);
  }
  if (Math.abs(val) < 0.1) {
    return val.toFixed(6);
  }
  return val.toLocaleString("en-IN", { maximumFractionDigits: 4 });
};

// Adaptive formatter for pricing (handles micro-tokens like GONE)
const formatPrice = (value: number): string => {
  if (value === 0) return "₹0.00";
  const absVal = Math.abs(value);
  let decimals = 2;
  if (absVal < 0.01) decimals = 6;
  else if (absVal < 1) decimals = 4;
  
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

export const HoldingsTable: React.FC = () => {
  const { 
    holdings, 
    selectedIds, 
    toggleHolding, 
    selectAllHoldings, 
    deselectAllHoldings,
    isAllSelected,
    isSomeSelected
  } = useHarvest();

  // Search, Sorting, Filtering & View All State
  const [search, setSearch] = useState("");
  const [onlyLosses, setOnlyLosses] = useState(false);
  const [sortField, setSortField] = useState<SortField>("coin");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [viewAll, setViewAll] = useState(false);

  // Initial number of holdings to show when collapsed
  const COLLAPSED_LIMIT = 6;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      deselectAllHoldings();
    } else {
      selectAllHoldings();
    }
  };

  // Filter and sort the holdings list
  const processedHoldings = useMemo(() => {
    let result = [...holdings];

    // Apply Search
    if (search.trim() !== "") {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (h) => h.coin.toLowerCase().includes(q) || h.coinName.toLowerCase().includes(q)
      );
    }

    // Apply "Only Losses" Filter
    if (onlyLosses) {
      result = result.filter((h) => h.stcg.gain < 0 || h.ltcg.gain < 0);
    }

    // Apply Sorting
    result.sort((a, b) => {
      let valA: string | number = "";
      let valB: string | number = "";

      if (sortField === "coin") {
        valA = a.coin;
        valB = b.coin;
      } else if (sortField === "averageBuyPrice") {
        valA = a.averageBuyPrice;
        valB = b.averageBuyPrice;
      } else if (sortField === "currentPrice") {
        valA = a.currentPrice;
        valB = b.currentPrice;
      } else if (sortField === "stcg.gain") {
        valA = a.stcg.gain;
        valB = b.stcg.gain;
      } else if (sortField === "ltcg.gain") {
        valA = a.ltcg.gain;
        valB = b.ltcg.gain;
      }

      if (typeof valA === "string" && typeof valB === "string") {
        return sortOrder === "asc" 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" 
          ? valA - valB 
          : valB - valA;
      }
      return 0;
    });

    return result;
  }, [holdings, search, onlyLosses, sortField, sortOrder]);

  // Paginated/Limited holdings
  const visibleHoldings = useMemo(() => {
    if (viewAll) return processedHoldings;
    return processedHoldings.slice(0, COLLAPSED_LIMIT);
  }, [processedHoldings, viewAll]);

  return (
    <div className="holdings-section animate-slide-up">
      <div className="section-header">
        <div className="section-title-group">
          <h3 className="section-title">Your Holdings</h3>
          <span className="count-badge">{holdings.length} assets available</span>
        </div>

        {/* Toolbar: Search, Filters, Stats */}
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button 
            className={`filter-btn ${onlyLosses ? "active" : ""}`}
            onClick={() => setOnlyLosses(!onlyLosses)}
            title="Filter by assets that currently have capital losses"
          >
            <Filter size={14} />
            <span>Only Losses</span>
          </button>
        </div>
      </div>

      <div className="table-outer-container">
        <div className="table-scroll-container">
          <table className="holdings-table">
            <thead>
              <tr>
                <th className="col-checkbox">
                  <div 
                    className={`custom-checkbox ${isAllSelected ? "checked" : ""} ${isSomeSelected ? "indeterminate" : ""}`}
                    onClick={toggleSelectAll}
                  >
                    {isAllSelected && <Check size={12} strokeWidth={3} />}
                    {isSomeSelected && <div className="indeterminate-indicator" />}
                  </div>
                </th>
                <th onClick={() => handleSort("coin")} className="sortable">
                  Asset <ArrowUpDown size={12} className="sort-icon" />
                </th>
                <th onClick={() => handleSort("averageBuyPrice")} className="sortable text-right">
                  Holdings / Avg. Buy <ArrowUpDown size={12} className="sort-icon" />
                </th>
                <th onClick={() => handleSort("currentPrice")} className="sortable text-right">
                  Current Price <ArrowUpDown size={12} className="sort-icon" />
                </th>
                <th onClick={() => handleSort("stcg.gain")} className="sortable text-right">
                  Short-Term Gain <ArrowUpDown size={12} className="sort-icon" />
                </th>
                <th onClick={() => handleSort("ltcg.gain")} className="sortable text-right">
                  Long-Term Gain <ArrowUpDown size={12} className="sort-icon" />
                </th>
                <th className="text-right">Amount to Sell</th>
              </tr>
            </thead>
            <tbody>
              {visibleHoldings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="no-data-cell">
                    <div className="no-data-content">
                      <AlertCircle size={28} className="text-muted" />
                      <p>No holdings found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleHoldings.map((h) => {
                  const isChecked = selectedIds.has(h.id);
                  const stcgGainColor = h.stcg.gain > 0 ? "gain-positive" : h.stcg.gain < 0 ? "gain-negative" : "";
                  const ltcgGainColor = h.ltcg.gain > 0 ? "gain-positive" : h.ltcg.gain < 0 ? "gain-negative" : "";

                  return (
                    <tr 
                      key={h.id} 
                      className={`${isChecked ? "selected-row" : ""} table-row`}
                      onClick={() => toggleHolding(h.id)}
                    >
                      {/* Checkbox */}
                      <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                        <div 
                          className={`custom-checkbox ${isChecked ? "checked" : ""}`}
                          onClick={() => toggleHolding(h.id)}
                        >
                          {isChecked && <Check size={12} strokeWidth={3} />}
                        </div>
                      </td>

                      {/* Asset Details */}
                      <td className="col-asset">
                        <div className="asset-info">
                          <img 
                            src={h.logo} 
                            alt={h.coin} 
                            className="asset-logo"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg";
                            }}
                          />
                          <div className="asset-meta">
                            <span className="asset-symbol">{h.coin}</span>
                            <span className="asset-name" title={h.coinName}>{h.coinName}</span>
                          </div>
                        </div>
                      </td>

                      {/* Holdings & Average Buy Price */}
                      <td className="text-right">
                        <div className="numeric-stack">
                          <span className="primary-num">{formatBalance(h.totalHolding)}</span>
                          <span className="secondary-num">{formatPrice(h.averageBuyPrice)}</span>
                        </div>
                      </td>

                      {/* Current Price */}
                      <td className="text-right font-medium">
                        {formatPrice(h.currentPrice)}
                      </td>

                      {/* Short-Term Gain */}
                      <td className="text-right">
                        <div className="numeric-stack">
                          <span className={`primary-num ${stcgGainColor}`}>
                            {h.stcg.gain > 0 ? "+" : ""}{formatINR(h.stcg.gain)}
                          </span>
                          <span className="secondary-num">{formatBalance(h.stcg.balance)} {h.coin}</span>
                        </div>
                      </td>

                      {/* Long-Term Gain */}
                      <td className="text-right">
                        <div className="numeric-stack">
                          <span className={`primary-num ${ltcgGainColor}`}>
                            {h.ltcg.gain > 0 ? "+" : ""}{formatINR(h.ltcg.gain)}
                          </span>
                          <span className="secondary-num">{formatBalance(h.ltcg.balance)} {h.coin}</span>
                        </div>
                      </td>

                      {/* Amount to Sell */}
                      <td className="text-right font-bold text-white">
                        {isChecked ? (
                          <span className="sell-badge animate-fade-in">
                            {formatBalance(h.totalHolding)} {h.coin}
                          </span>
                        ) : (
                          <span className="sell-placeholder">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      {processedHoldings.length > COLLAPSED_LIMIT && (
        <div className="table-footer">
          <button 
            className="view-all-btn" 
            onClick={() => setViewAll(!viewAll)}
          >
            <span>{viewAll ? "View Less" : `View All Holdings (${processedHoldings.length})`}</span>
            {viewAll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      )}

      <style>{`
        .holdings-section {
          background: var(--bg-card-dark);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 24px;
          margin-top: 32px;
          box-shadow: var(--shadow-card);
        }

        .section-header {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 20px;
        }

        @media (min-width: 768px) {
          .section-header {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
        }

        .section-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
        }

        .count-badge {
          background: rgba(0, 82, 254, 0.1);
          color: #60a5fa;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 12px;
        }

        .toolbar {
          display: flex;
          gap: 12px;
          align-items: center;
          width: 100%;
        }

        @media (min-width: 768px) {
          .toolbar {
            width: auto;
          }
        }

        .search-box {
          position: relative;
          flex-grow: 1;
        }

        @media (min-width: 768px) {
          .search-box {
            width: 240px;
            flex-grow: 0;
          }
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .search-box input {
          width: 100%;
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 10px 12px 10px 38px;
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
          transition: var(--transition-fast);
        }

        .search-box input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-primary-glow);
        }

        .filter-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 10px 16px;
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition-fast);
          height: 38px;
        }

        .filter-btn:hover {
          border-color: #334155;
          color: var(--text-primary);
        }

        .filter-btn.active {
          background: rgba(244, 63, 94, 0.1);
          border-color: rgba(244, 63, 94, 0.4);
          color: #fb7185;
        }

        .table-outer-container {
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          overflow: hidden;
        }

        .table-scroll-container {
          overflow-x: auto;
          width: 100%;
        }

        .holdings-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.9rem;
          min-width: 900px; /* Ensures formatting holds on mobile scroll */
        }

        .holdings-table th,
        .holdings-table td {
          padding: 16px 20px;
          border-bottom: 1px solid var(--border-color);
        }

        .holdings-table th {
          background: rgba(15, 23, 42, 0.3);
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          user-select: none;
        }

        .holdings-table th.sortable {
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .holdings-table th.sortable:hover {
          color: var(--text-primary);
          background: rgba(15, 23, 42, 0.5);
        }

        .sort-icon {
          display: inline-block;
          vertical-align: middle;
          margin-left: 4px;
          opacity: 0.5;
        }

        .table-row {
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .table-row:hover {
          background: var(--bg-row-hover);
        }

        .selected-row {
          background: rgba(0, 82, 254, 0.04);
        }

        .selected-row:hover {
          background: rgba(0, 82, 254, 0.08);
        }

        .col-checkbox {
          width: 48px;
          padding-right: 0 !important;
          text-align: center;
        }

        /* Custom Checkbox */
        .custom-checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid #334155;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition-fast);
          background: var(--bg-input);
        }

        .custom-checkbox:hover {
          border-color: var(--color-primary);
        }

        .custom-checkbox.checked {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: var(--text-white);
        }

        .custom-checkbox.indeterminate {
          border-color: var(--color-primary);
        }

        .indeterminate-indicator {
          width: 8px;
          height: 2px;
          background: var(--color-primary);
          border-radius: 1px;
        }

        /* Col Asset */
        .col-asset {
          min-width: 200px;
        }

        .asset-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .asset-logo {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          padding: 2px;
        }

        .asset-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .asset-symbol {
          font-weight: 600;
          color: var(--text-primary);
        }

        .asset-name {
          font-size: 0.75rem;
          color: var(--text-muted);
          max-width: 150px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Numerical representation */
        .numeric-stack {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .text-right {
          text-align: right;
        }

        .font-medium {
          font-weight: 500;
        }

        .font-bold {
          font-weight: 700;
        }

        .primary-num {
          font-weight: 500;
          color: var(--text-primary);
        }

        .secondary-num {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .gain-positive {
          color: var(--color-success);
        }

        .gain-negative {
          color: var(--color-danger);
        }

        /* Amount to Sell Badge */
        .sell-badge {
          background: rgba(0, 82, 254, 0.15);
          color: #93c5fd;
          border: 1px solid rgba(0, 82, 254, 0.3);
          font-size: 0.8rem;
          padding: 6px 12px;
          border-radius: 20px;
          display: inline-block;
        }

        .sell-placeholder {
          color: var(--text-muted);
          padding-right: 12px;
        }

        /* View All Footer */
        .table-footer {
          display: flex;
          justify-content: center;
          margin-top: 16px;
        }

        .view-all-btn {
          background: none;
          border: none;
          color: var(--color-primary);
          font-weight: 600;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          padding: 8px 16px;
          border-radius: var(--radius-sm);
          transition: var(--transition-fast);
        }

        .view-all-btn:hover {
          background: rgba(0, 82, 254, 0.05);
          color: #1a66ff;
        }

        /* No Data Cell */
        .no-data-cell {
          height: 180px;
          text-align: center !important;
        }

        .no-data-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
};
