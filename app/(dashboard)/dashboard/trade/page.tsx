/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import { useMarketData } from "@/lib/hooks/useMarketData";
import { TradingViewWidget } from "@/components/charts/TradingViewWidget";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";

export default function TradePage() {
  const { ws, connected } = useDerivWebSocket();
  const [selectedSymbol, setSelectedSymbol] = useState("frxEURUSD");
  const { price, history } = useMarketData(selectedSymbol, ws);

  const [tradeType, setTradeType] = useState<"CALL" | "PUT">("CALL");
  const [stake, setStake] = useState("10");
  const [duration, setDuration] = useState("5");
  const [durationUnit, setDurationUnit] = useState<"t" | "m" | "h" | "d">("m");
  const [isTrading, setIsTrading] = useState(false);

  const handleTrade = async () => {
    if (!ws || !connected) {
      alert("Not connected to Deriv");
      return;
    }

    setIsTrading(true);
    try {
      const result = await ws.buyContract({
        amount: parseFloat(stake),
        basis: "stake",
        contract_type: tradeType,
        currency: "USD",
        duration: parseInt(duration),
        duration_unit: durationUnit,
        symbol: selectedSymbol,
      });

      if (result.buy) {
        alert(`Trade successful! Contract ID: ${result.buy.contract_id}`);
      }
    } catch (error: any) {
      alert(`Trade failed: ${error.message}`);
    } finally {
      setIsTrading(false);
    }
  };

  const symbols = [
    { id: "frxEURUSD", name: "EUR/USD", category: "Forex" },
    { id: "frxGBPUSD", name: "GBP/USD", category: "Forex" },
    { id: "frxUSDJPY", name: "USD/JPY", category: "Forex" },
    { id: "frxAUDUSD", name: "AUD/USD", category: "Forex" },
  ];

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Main Chart Area */}
      <div className="flex-1 p-6 space-y-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">
                {selectedSymbol.replace("frx", "")}
              </h2>
              <p className="text-3xl font-bold text-green-500 mt-1">
                {price ? price.toFixed(5) : "Loading..."}
              </p>
            </div>
            <div className="flex gap-2">
              {["1m", "5m", "15m", "1h", "4h", "1d"].map((tf) => (
                <button
                  key={tf}
                  className="px-3 py-1 text-sm rounded bg-gray-800 hover:bg-gray-700 transition-colors"
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <TradingViewWidget
            symbol={`FX:${selectedSymbol.replace("frx", "")}`}
            height={500}
          />
        </div>

        {/* Market Depth / Order Book */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Recent Ticks</h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {history
              .slice(-10)
              .reverse()
              .map((tick, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-gray-400">
                    {tick.time.toLocaleTimeString()}
                  </span>
                  <span className="font-mono">{tick.price.toFixed(5)}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Trading Panel */}
      <div className="w-full lg:w-96 p-6 bg-gray-900 border-l border-gray-800 space-y-4">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Place Order</h3>

          {/* Symbol Selection */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">Asset</label>
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
            >
              {symbols.map((sym) => (
                <option key={sym.id} value={sym.id}>
                  {sym.name}
                </option>
              ))}
            </select>
          </div>

          {/* Trade Type */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">
              Trade Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTradeType("CALL")}
                className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                  tradeType === "CALL"
                    ? "bg-green-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                <TrendingUp className="inline mr-2" size={18} />
                CALL (Up)
              </button>
              <button
                onClick={() => setTradeType("PUT")}
                className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                  tradeType === "PUT"
                    ? "bg-red-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                <TrendingDown className="inline mr-2" size={18} />
                PUT (Down)
              </button>
            </div>
          </div>

          {/* Stake Amount */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">
              Stake Amount (USD)
            </label>
            <input
              type="number"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
              min="1"
              step="1"
            />
          </div>

          {/* Duration */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">Duration</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                min="1"
              />
              <select
                value={durationUnit}
                onChange={(e) => setDurationUnit(e.target.value as any)}
                className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
              >
                <option value="t">Ticks</option>
                <option value="m">Minutes</option>
                <option value="h">Hours</option>
                <option value="d">Days</option>
              </select>
            </div>
          </div>

          {/* Payout Info */}
          <div className="bg-gray-700 rounded-lg p-4 mb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Stake:</span>
              <span className="font-medium">${stake}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Potential Payout:</span>
              <span className="font-medium text-green-500">
                ${(parseFloat(stake) * 1.95).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Potential Profit:</span>
              <span className="font-medium text-green-500">
                ${(parseFloat(stake) * 0.95).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Trade Button */}
          <button
            onClick={handleTrade}
            disabled={!connected || isTrading}
            className={`w-full py-3 rounded-lg font-bold transition-colors ${
              tradeType === "CALL"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isTrading ? "Placing Trade..." : `Buy ${tradeType}`}
          </button>

          {!connected && (
            <p className="text-sm text-red-400 text-center mt-2">
              ⚠️ Not connected to Deriv
            </p>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-gray-400 mb-3">
            Account Info
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Balance:</span>
              <span className="text-sm font-medium">$10,000.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Today's P&L:</span>
              <span className="text-sm font-medium text-green-500">
                +$234.50
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Win Rate:</span>
              <span className="text-sm font-medium">67%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
