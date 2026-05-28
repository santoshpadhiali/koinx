import { supabase } from "./supabaseClient";
import type { Holding, CapitalGainsResponse } from "./mockData";

// Simulate delay helper to maintain high-quality loading visual experience
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to determine if we should throw a simulated error
const shouldThrowError = (): boolean => {
  return localStorage.getItem("force_api_error") === "true";
};

export const fetchCapitalGains = async (): Promise<CapitalGainsResponse> => {
  await delay(800); // simulated network latency
  
  if (shouldThrowError()) {
    throw new Error("Failed to fetch capital gains. Server returned 500 Internal Error (Simulated).");
  }

  const { data, error } = await supabase
    .from("capital_gains")
    .select("*")
    .order("id", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    throw new Error(`Failed to load capital gains from Supabase: ${error.message}`);
  }

  if (!data) {
    throw new Error("No capital gains configuration found in the database.");
  }

  return {
    capitalGains: {
      stcg: {
        profits: data.stcg_profits,
        losses: data.stcg_losses
      },
      ltcg: {
        profits: data.ltcg_profits,
        losses: data.ltcg_losses
      }
    }
  };
};

export const fetchHoldings = async (): Promise<Holding[]> => {
  await delay(800); // simulated network latency
  
  if (shouldThrowError()) {
    throw new Error("Failed to fetch holdings data. Connection timed out (Simulated).");
  }

  const { data, error } = await supabase
    .from("holdings")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Failed to load holdings from Supabase: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((item: any) => ({
    coin: item.coin,
    coinName: item.coin_name,
    logo: item.logo || "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg",
    currentPrice: item.current_price,
    totalHolding: item.total_holding,
    averageBuyPrice: item.average_buy_price,
    stcg: {
      balance: item.stcg_balance,
      gain: item.stcg_gain
    },
    ltcg: {
      balance: item.ltcg_balance,
      gain: item.ltcg_gain
    }
  }));
};
