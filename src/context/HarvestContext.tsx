/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import type { Holding, CapitalGains } from "../services/mockData";
import { fetchCapitalGains, fetchHoldings } from "../services/api";

export interface HoldingWithId extends Holding {
  id: string; // Dynamic unique ID (coin + name)
}

export interface GainsData {
  profits: number;
  losses: number;
  net: number;
}

export interface RealisedGains {
  stcg: GainsData;
  ltcg: GainsData;
  totalRealised: number;
}

interface HarvestContextType {
  holdings: HoldingWithId[];
  preGains: RealisedGains | null;
  postGains: RealisedGains | null;
  selectedIds: Set<string>;
  loading: boolean;
  error: string | null;
  taxRate: number; // e.g. 0.3 for 30%
  setTaxRate: (rate: number) => void;
  toggleHolding: (id: string) => void;
  selectAllHoldings: () => void;
  deselectAllHoldings: () => void;
  isAllSelected: boolean;
  isSomeSelected: boolean;
  refreshData: () => Promise<void>;
  forceErrorState: boolean;
  setForceErrorState: (force: boolean) => void;
}

const HarvestContext = createContext<HarvestContextType | undefined>(undefined);

export const HarvestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [holdings, setHoldings] = useState<HoldingWithId[]>([]);
  const [rawGains, setRawGains] = useState<CapitalGains | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [taxRate, setTaxRate] = useState<number>(0.3); // Default 30% flat crypto tax rate
  const [forceErrorState, setForceErrorStateInternal] = useState<boolean>(() => {
    return localStorage.getItem("force_api_error") === "true";
  });

  const setForceErrorState = useCallback((force: boolean) => {
    localStorage.setItem("force_api_error", force ? "true" : "false");
    setForceErrorStateInternal(force);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gainsRes, holdingsRes] = await Promise.all([
        fetchCapitalGains(),
        fetchHoldings()
      ]);
      
      setRawGains(gainsRes.capitalGains);
      
      // Inject unique ids to holdings
      const holdingsWithId = holdingsRes.map((h, index) => ({
        ...h,
        id: `${h.coin.toLowerCase()}-${index}-${h.coinName.replace(/\s+/g, "_").toLowerCase()}`
      }));
      setHoldings(holdingsWithId);
      
      // Initially, no holdings are selected
      setSelectedIds(new Set());
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred while loading data.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData, forceErrorState]);

  // Pre-Harvesting calculations (Static base from API)
  const preGains = useMemo<RealisedGains | null>(() => {
    if (!rawGains) return null;
    const stcgNet = rawGains.stcg.profits - rawGains.stcg.losses;
    const ltcgNet = rawGains.ltcg.profits - rawGains.ltcg.losses;
    return {
      stcg: {
        profits: rawGains.stcg.profits,
        losses: rawGains.stcg.losses,
        net: stcgNet
      },
      ltcg: {
        profits: rawGains.ltcg.profits,
        losses: rawGains.ltcg.losses,
        net: ltcgNet
      },
      totalRealised: stcgNet + ltcgNet
    };
  }, [rawGains]);

  // After-Harvesting calculations (Dynamic based on checkbox selections)
  const postGains = useMemo<RealisedGains | null>(() => {
    if (!rawGains || !preGains) return null;
    
    let stcgProfits = rawGains.stcg.profits;
    let stcgLosses = rawGains.stcg.losses;
    let ltcgProfits = rawGains.ltcg.profits;
    let ltcgLosses = rawGains.ltcg.losses;

    holdings.forEach((h) => {
      if (selectedIds.has(h.id)) {
        // Short-term Capital Gain adjustments
        if (h.stcg.gain > 0) {
          stcgProfits += h.stcg.gain;
        } else if (h.stcg.gain < 0) {
          stcgLosses += Math.abs(h.stcg.gain);
        }
        
        // Long-term Capital Gain adjustments
        if (h.ltcg.gain > 0) {
          ltcgProfits += h.ltcg.gain;
        } else if (h.ltcg.gain < 0) {
          ltcgLosses += Math.abs(h.ltcg.gain);
        }
      }
    });

    const stcgNet = stcgProfits - stcgLosses;
    const ltcgNet = ltcgProfits - ltcgLosses;

    return {
      stcg: {
        profits: stcgProfits,
        losses: stcgLosses,
        net: stcgNet
      },
      ltcg: {
        profits: ltcgProfits,
        losses: ltcgLosses,
        net: ltcgNet
      },
      totalRealised: stcgNet + ltcgNet
    };
  }, [rawGains, preGains, holdings, selectedIds]);

  const toggleHolding = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAllHoldings = useCallback(() => {
    setSelectedIds(new Set(holdings.map((h) => h.id)));
  }, [holdings]);

  const deselectAllHoldings = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isAllSelected = useMemo(() => {
    return holdings.length > 0 && selectedIds.size === holdings.length;
  }, [holdings, selectedIds]);

  const isSomeSelected = useMemo(() => {
    return selectedIds.size > 0 && selectedIds.size < holdings.length;
  }, [holdings, selectedIds]);

  return (
    <HarvestContext.Provider
      value={{
        holdings,
        preGains,
        postGains,
        selectedIds,
        loading,
        error,
        taxRate,
        setTaxRate,
        toggleHolding,
        selectAllHoldings,
        deselectAllHoldings,
        isAllSelected,
        isSomeSelected,
        refreshData: loadData,
        forceErrorState,
        setForceErrorState
      }}
    >
      {children}
    </HarvestContext.Provider>
  );
};

export const useHarvest = () => {
  const context = useContext(HarvestContext);
  if (context === undefined) {
    throw new Error("useHarvest must be used within a HarvestProvider");
  }
  return context;
};
