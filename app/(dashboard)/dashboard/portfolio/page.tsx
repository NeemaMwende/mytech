/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import { TrendingUp, TrendingDown, X, DollarSign } from "lucide-react";

export default function PortfolioPage() {
  const { ws, connected } = useDerivWebSocket();
  const [positions, setPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ws || !connected) return;

    const fetchPositions = async () => {
      try {
        const result = await ws.getPositions();
        if (result.portfolio) {
          setPositions(result.portfolio.contracts || []);
        }
      } catch (error) {
        console.error("Failed to fetch positions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPositions();

    // Subscribe to portfolio updates
    const unsubscribe = ws.subscribe("portfolio", (data) => {
      if (data.portfolio) {
        setPositions(data.portfolio.contracts || []);
      }
    });

    return unsubscribe;
  }, [ws, connected]);

  const totalPnL = positions.reduce((sum, pos) => {
    const profit = (pos.bid_price || 0) - pos.buy_price;
    return sum + profit;
  }, 0);

  const openPositions = positions.filter((p) => !p.is_sold);
  const closedPositions = positions.filter((p) => p.is_sold);

  return (
    <div className="p-6 space-y-6">
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <DollarSign className="text-blue-500 mb-2" size={24} />
          <p className="text-2xl font-bold">${totalPnL.toFixed(2)}</p>
          <p className="text-sm text-gray-400">Total P&L</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp className="text-green-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{openPositions.length}</p>
          <p className="text-sm text-gray-400">Open Positions</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingDown className="text-orange-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{closedPositions.length}</p>
          <p className="text-sm text-gray-400">Closed Today</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <DollarSign className="text-purple-500 mb-2" size={24} />
          <p className="text-2xl font-bold">$10,000</p>
          <p className="text-sm text-gray-400">Account Balance</p>
        </div>
      </div>

      {/* Open Positions */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Open Positions</h2>

        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
            <p>Loading positions...</p>
          </div>
        ) : openPositions.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp size={48} className="mx-auto mb-2 opacity-50" />
            <p>No open positions</p>
          </div>
        ) : (
          <div className="space-y-3">
            {openPositions.map((position) => {
              const profit = (position.bid_price || 0) - position.buy_price;
              const profitPercent = (profit / position.buy_price) * 100;

              return (
                <div
                  key={position.contract_id}
                  className="bg-gray-800 border border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-medium ${
                          position.contract_type.includes("CALL")
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {position.contract_type}
                      </span>
                      <span className="font-medium">
                        {position.display_name}
                      </span>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-lg font-bold ${
                          profit >= 0 ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {profit >= 0 ? "+" : ""}${profit.toFixed(2)}
                      </p>
                      <p
                        className={`text-sm ${
                          profitPercent >= 0 ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {profitPercent >= 0 ? "+" : ""}
                        {profitPercent.toFixed(2)}%
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Buy Price</p>
                      <p className="font-medium">
                        ${position.buy_price.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Current</p>
                      <p className="font-medium">
                        ${(position.bid_price || 0).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Payout</p>
                      <p className="font-medium">
                        ${position.payout.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Contract ID</p>
                      <p className="font-mono text-xs">
                        {position.contract_id}
                      </p>
                    </div>
                  </div>

                  <button className="mt-3 w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors">
                    Close Position
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
