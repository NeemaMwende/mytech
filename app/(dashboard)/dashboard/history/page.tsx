/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import {
  Search,
  Filter,
  Download,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  RefreshCw,
} from "lucide-react";

export default function HistoryPage() {
  const { ws, connected } = useDerivWebSocket();
  const [trades, setTrades] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("7d");

  useEffect(() => {
    if (!ws || !connected) return;

    const fetchTradeHistory = async () => {
      try {
        setLoading(true);

        // Calculate date range
        const now = Math.floor(Date.now() / 1000);
        const ranges: Record<string, number> = {
          "24h": now - 86400,
          "7d": now - 604800,
          "30d": now - 2592000,
          "90d": now - 7776000,
        };

        // Fetch statement (transaction history)
        const statement = await ws.send({
          statement: 1,
          description: 1,
          limit: 100,
          date_from: ranges[dateRange] || ranges["7d"],
        });

        if (statement.statement && statement.statement.transactions) {
          setTrades(statement.statement.transactions);
        }

        // Also fetch profit table for detailed trade info
        const profitTable = await ws.send({
          profit_table: 1,
          description: 1,
          limit: 100,
          date_from: ranges[dateRange] || ranges["7d"],
        });

        if (profitTable.profit_table && profitTable.profit_table.transactions) {
          // Merge with existing trades
          const profitTrades = profitTable.profit_table.transactions.map(
            (pt: any) => ({
              ...pt,
              transaction_time: pt.sell_time,
              is_profit_table: true,
            })
          );
          setTrades((prev) => [...prev, ...profitTrades]);
        }
      } catch (error) {
        console.error("Failed to fetch trade history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTradeHistory();
  }, [ws, connected, dateRange]);

  const filteredTrades = trades.filter((trade) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "profit" && (trade.amount > 0 || trade.profit > 0)) ||
      (filter === "loss" && (trade.amount < 0 || trade.profit < 0));

    const matchesSearch =
      searchTerm === "" ||
      trade.longcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.action_type?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const totalProfit = filteredTrades.reduce(
    (sum, trade) => sum + (trade.amount || trade.profit || 0),
    0
  );

  const winningTrades = filteredTrades.filter(
    (t) => t.amount > 0 || t.profit > 0
  ).length;

  const losingTrades = filteredTrades.filter(
    (t) => t.amount < 0 || t.profit < 0
  ).length;

  const winRate =
    filteredTrades.length > 0
      ? ((winningTrades / filteredTrades.length) * 100).toFixed(1)
      : 0;

  const exportCSV = () => {
    const headers = ["Date", "Type", "Description", "Amount", "Balance"];
    const rows = filteredTrades.map((trade) => [
      new Date(
        (trade.transaction_time || trade.purchase_time) * 1000
      ).toLocaleString(),
      trade.action_type || "Trade",
      trade.longcode || trade.shortcode || "N/A",
      (trade.amount || trade.profit || 0).toFixed(2),
      (trade.balance_after || 0).toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trade_history_${Date.now()}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="animate-spin w-12 h-12 mx-auto mb-4 text-blue-500" />
          <p className="text-gray-400">Loading trade history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Trade History</h1>
          <p className="text-gray-400">
            View all your past trades and transactions
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Download size={20} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <DollarSign className="text-blue-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{filteredTrades.length}</p>
          <p className="text-sm text-gray-400">Total Trades</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp
            className={`mb-2 ${
              totalProfit >= 0 ? "text-green-500" : "text-red-500"
            }`}
            size={24}
          />
          <p
            className={`text-2xl font-bold ${
              totalProfit >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            ${totalProfit.toFixed(2)}
          </p>
          <p className="text-sm text-gray-400">Net Profit/Loss</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp className="text-green-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{winningTrades}</p>
          <p className="text-sm text-gray-400">Winning Trades</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Activity className="text-orange-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{winRate}%</p>
          <p className="text-sm text-gray-400">Win Rate</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              size={18}
            />
            <input
              type="text"
              placeholder="Search trades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
            {["all", "profit", "loss"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Trade History Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="overflow-x-auto">
          {filteredTrades.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Activity size={48} className="mx-auto mb-2 opacity-50" />
              <p>No trades found</p>
              <p className="text-sm mt-2">
                Try adjusting your filters or date range
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    Type
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    Description
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                    Amount
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTrades.map((trade, idx) => {
                  const amount = trade.amount || trade.profit || 0;
                  const isProfit = amount >= 0;

                  return (
                    <tr
                      key={idx}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="py-4 px-4 text-sm text-gray-400">
                        {new Date(
                          (trade.transaction_time || trade.purchase_time || 0) *
                            1000
                        ).toLocaleString()}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            isProfit
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {trade.action_type || (isProfit ? "WIN" : "LOSS")}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-400 max-w-md truncate">
                        {trade.longcode ||
                          trade.shortcode ||
                          trade.contract_type ||
                          "Trade"}
                      </td>
                      <td
                        className={`py-4 px-4 text-right font-medium ${
                          isProfit ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {isProfit ? "+" : ""}${amount.toFixed(2)}
                      </td>
                      <td className="py-4 px-4 text-right text-gray-400">
                        ${(trade.balance_after || 0).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
