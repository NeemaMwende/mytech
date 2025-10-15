"use client";

import { useState, useEffect } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Target,
  RefreshCw,
  Shield,
  ChevronUp,
  ChevronDown,
  Download,
} from "lucide-react";

// Interfaces
interface Trade {
  sell_time: number;
  buy_price: number;
  sell_price: number;
  symbol: string;
  contract_type: string;
  duration: number;
  transaction_id: number;
}

interface ProfitDataPoint {
  date: string;
  profit: number;
}

interface TradeDistribution {
  name: string;
  value: number;
  color: string;
}

interface AssetPerformance {
  asset: string;
  trades: number;
  profit: number;
  wins: number;
  winRate: number;
}

interface AnalyticsStats {
  totalProfit: number;
  winRate: number;
  totalTrades: number;
  avgProfitPerTrade: number;
}

interface AnalyticsData {
  profitData: ProfitDataPoint[];
  tradeDistribution: TradeDistribution[];
  assetPerformance: AssetPerformance[];
  stats: AnalyticsStats;
  performanceMetrics: {
    maxDrawdown: number;
    profitFactor: number;
    expectancy: number;
    bestStreak: number;
    worstStreak: number;
    avgWinLossRatio: number;
  };
}

export default function AnalyticsPage() {
  const { ws, connected } = useDerivWebSocket();
  const [timeRange, setTimeRange] = useState<string>("7d");
  const [loading, setLoading] = useState<boolean>(true);

  const [analytics, setAnalytics] = useState<AnalyticsData>({
    profitData: [],
    tradeDistribution: [],
    assetPerformance: [],
    stats: {
      totalProfit: 0,
      winRate: 0,
      totalTrades: 0,
      avgProfitPerTrade: 0,
    },
    performanceMetrics: {
      maxDrawdown: 0,
      profitFactor: 0,
      expectancy: 0,
      bestStreak: 0,
      worstStreak: 0,
      avgWinLossRatio: 0,
    },
  });

  // Calculate Performance Metrics
  const calculatePerformanceMetrics = (
    profitData: ProfitDataPoint[]
  ): typeof analytics.performanceMetrics => {
    if (profitData.length === 0) {
      return {
        maxDrawdown: 0,
        profitFactor: 0,
        expectancy: 0,
        bestStreak: 0,
        worstStreak: 0,
        avgWinLossRatio: 0,
      };
    }

    // Max Drawdown
    let peak = 0;
    let maxDrawdown = 0;
    let cumulative = 0;

    profitData.forEach((d) => {
      cumulative += d.profit;
      if (cumulative > peak) peak = cumulative;
      const drawdown = peak > 0 ? ((peak - cumulative) / peak) * 100 : 0;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    // Profit Factor
    const grossProfit = profitData
      .filter((d) => d.profit > 0)
      .reduce((sum, d) => sum + d.profit, 0);
    const grossLoss = Math.abs(
      profitData
        .filter((d) => d.profit < 0)
        .reduce((sum, d) => sum + d.profit, 0)
    );
    const profitFactor =
      grossLoss === 0 ? grossProfit : grossProfit / grossLoss;

    // Expectancy
    const expectancy =
      profitData.reduce((sum, d) => sum + d.profit, 0) / profitData.length;

    // Best Win Streak
    let maxWinStreak = 0;
    let currentWinStreak = 0;
    let lastWin = false;

    profitData.forEach((d) => {
      if (d.profit > 0) {
        currentWinStreak = lastWin ? currentWinStreak + 1 : 1;
        lastWin = true;
      } else {
        lastWin = false;
        currentWinStreak = 0;
      }
      if (currentWinStreak > maxWinStreak) maxWinStreak = currentWinStreak;
    });

    // Worst Loss Streak
    let maxLossStreak = 0;
    let currentLossStreak = 0;
    let lastLoss = false;

    profitData.forEach((d) => {
      if (d.profit < 0) {
        currentLossStreak = lastLoss ? currentLossStreak + 1 : 1;
        lastLoss = true;
      } else {
        lastLoss = false;
        currentLossStreak = 0;
      }
      if (currentLossStreak > maxLossStreak) maxLossStreak = currentLossStreak;
    });

    // Avg Win / Avg Loss Ratio
    const wins = profitData.filter((d) => d.profit > 0);
    const losses = profitData.filter((d) => d.profit < 0);
    const avgWin =
      wins.length > 0
        ? wins.reduce((sum, d) => sum + d.profit, 0) / wins.length
        : 0;
    const avgLoss =
      losses.length > 0
        ? Math.abs(losses.reduce((sum, d) => sum + d.profit, 0) / losses.length)
        : 0;
    const avgWinLossRatio = avgLoss === 0 ? avgWin : avgWin / avgLoss;

    return {
      maxDrawdown,
      profitFactor,
      expectancy,
      bestStreak: maxWinStreak,
      worstStreak: maxLossStreak,
      avgWinLossRatio,
    };
  };

  // Fetch Analytics Data
  useEffect(() => {
    if (!ws || !connected) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const now = Math.floor(Date.now() / 1000);
        const ranges: Record<string, number> = {
          "24h": now - 86400,
          "7d": now - 604800,
          "30d": now - 2592000,
          "90d": now - 7776000,
          "1y": now - 31536000,
        };

        // Fetch profit table
        const profitTable = await ws.send({
          profit_table: 1,
          description: 1,
          limit: 1000,
          date_from: ranges[timeRange],
        });

        if (profitTable.profit_table?.transactions) {
          const trades: Trade[] = profitTable.profit_table.transactions;

          // Calculate stats
          const totalProfit = trades.reduce(
            (sum, t) => sum + (t.sell_price - t.buy_price),
            0
          );
          const winningTrades = trades.filter(
            (t) => t.sell_price > t.buy_price
          ).length;
          const totalTrades = trades.length;
          const winRate =
            totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
          const avgProfit = totalTrades > 0 ? totalProfit / totalTrades : 0;

          // Group by date
          const profitByDate: Record<string, number> = {};
          trades.forEach((trade) => {
            const date = new Date(trade.sell_time * 1000).toLocaleDateString();
            profitByDate[date] =
              (profitByDate[date] || 0) + (trade.sell_price - trade.buy_price);
          });

          const profitData: ProfitDataPoint[] = Object.entries(
            profitByDate
          ).map(([date, profit]) => ({
            date: date.split("/").slice(0, 2).join("/"),
            profit,
          }));

          // Trade distribution
          const tradeDistribution: TradeDistribution[] = [
            { name: "Winning", value: winningTrades, color: "#10b981" },
            {
              name: "Losing",
              value: totalTrades - winningTrades,
              color: "#ef4444",
            },
          ];

          // Asset performance
          const assetStats: Record<
            string,
            { asset: string; trades: number; profit: number; wins: number }
          > = {};
          trades.forEach((trade) => {
            const symbol = trade.symbol || "Unknown";
            if (!assetStats[symbol]) {
              assetStats[symbol] = {
                asset: symbol,
                trades: 0,
                profit: 0,
                wins: 0,
              };
            }
            assetStats[symbol].trades++;
            assetStats[symbol].profit += trade.sell_price - trade.buy_price;
            if (trade.sell_price > trade.buy_price) assetStats[symbol].wins++;
          });

          const assetPerformance: AssetPerformance[] = Object.values(
            assetStats
          ).map((asset) => ({
            ...asset,
            winRate: asset.trades > 0 ? (asset.wins / asset.trades) * 100 : 0,
          }));

          // Calculate performance metrics
          const performanceMetrics = calculatePerformanceMetrics(profitData);

          setAnalytics({
            profitData,
            tradeDistribution,
            assetPerformance,
            stats: {
              totalProfit,
              winRate,
              totalTrades,
              avgProfitPerTrade: avgProfit,
            },
            performanceMetrics,
          });
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ws, connected, timeRange]);

  const exportCSV = () => {
    const headers = ["Date", "Profit/Loss"];
    const rows = analytics.profitData.map((d) => [d.date, d.profit.toFixed(2)]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics_${timeRange}_${Date.now()}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="animate-spin w-12 h-12 mx-auto mb-4 text-blue-500" />
          <p className="text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Profit",
      value: `${
        analytics.stats.totalProfit >= 0 ? "+" : ""
      }$${analytics.stats.totalProfit.toFixed(2)}`,
      change: `${timeRange}`,
      icon: TrendingUp,
      color:
        analytics.stats.totalProfit >= 0 ? "text-green-500" : "text-red-500",
    },
    {
      label: "Win Rate",
      value: `${analytics.stats.winRate.toFixed(1)}%`,
      change: `${analytics.stats.totalTrades} trades`,
      icon: Target,
      color: "text-blue-500",
    },
    {
      label: "Total Trades",
      value: analytics.stats.totalTrades.toString(),
      change: timeRange,
      icon: Activity,
      color: "text-purple-500",
    },
    {
      label: "Avg Profit/Trade",
      value: `${
        analytics.stats.avgProfitPerTrade >= 0 ? "+" : ""
      }$${analytics.stats.avgProfitPerTrade.toFixed(2)}`,
      change: "Expectancy",
      icon: DollarSign,
      color:
        analytics.stats.avgProfitPerTrade >= 0
          ? "text-orange-500"
          : "text-red-500",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-400">Performance tracking and statistics</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Download size={16} />
            Export
          </button>
          {["24h", "7d", "30d", "90d", "1y"].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timeRange === range
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-gray-900 border border-gray-800 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={stat.color} size={24} />
              <span className="text-xs text-gray-400">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {analytics.profitData.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <Activity
            size={48}
            className="mx-auto mb-4 opacity-50 text-gray-600"
          />
          <p className="text-gray-400 mb-2">No trading data available</p>
          <p className="text-sm text-gray-500">
            Start trading to see your analytics
          </p>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profit/Loss Chart */}
            <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Profit/Loss Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analytics.profitData}>
                  <defs>
                    <linearGradient
                      id="colorProfit"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#9ca3af" }}
                    formatter={(value: number) => [
                      `$${value.toFixed(2)}`,
                      "Profit",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorProfit)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Win/Loss Distribution */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Trade Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.tradeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analytics.tradeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {analytics.tradeDistribution.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm font-medium">
                      {item.value} trades
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <Shield className="text-blue-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Max Drawdown</p>
              <p className="text-2xl font-bold text-red-500">
                {analytics.performanceMetrics.maxDrawdown.toFixed(2)}%
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <Target className="text-green-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Profit Factor</p>
              <p className="text-2xl font-bold">
                {analytics.performanceMetrics.profitFactor.toFixed(2)}
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <Activity className="text-purple-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Expectancy</p>
              <p className="text-2xl font-bold text-green-500">
                ${analytics.performanceMetrics.expectancy.toFixed(2)}
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <ChevronUp className="text-orange-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Best Streak</p>
              <p className="text-2xl font-bold">
                {analytics.performanceMetrics.bestStreak} wins
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <ChevronDown className="text-red-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Worst Streak</p>
              <p className="text-2xl font-bold">
                {analytics.performanceMetrics.worstStreak} losses
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <DollarSign className="text-yellow-500 mb-3" size={24} />
              <p className="text-sm text-gray-400 mb-1">Avg Win / Avg Loss</p>
              <p className="text-2xl font-bold">
                {analytics.performanceMetrics.avgWinLossRatio.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Asset Performance */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Asset Performance</h3>
            {analytics.assetPerformance.length === 0 ? (
              <p className="text-center text-gray-400 py-8">
                No asset data available
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                        Asset
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                        Trades
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                        Profit/Loss
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                        Win Rate
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                        Performance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.assetPerformance.map((asset, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="py-4 px-4 font-medium">{asset.asset}</td>
                        <td className="py-4 px-4 text-right text-gray-400">
                          {asset.trades}
                        </td>
                        <td
                          className={`py-4 px-4 text-right font-medium ${
                            asset.profit >= 0
                              ? "text-green-500"
                              : "text-red-500"
                          }`}
                        >
                          {asset.profit >= 0 ? "+" : ""}$
                          {asset.profit.toFixed(2)}
                        </td>
                        <td className="py-4 px-4 text-right">
                          {asset.winRate.toFixed(1)}%
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-24 bg-gray-700 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  asset.winRate >= 70
                                    ? "bg-green-500"
                                    : asset.winRate >= 60
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                                }`}
                                style={{
                                  width: `${Math.min(asset.winRate, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Best Performing Assets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="text-green-500" size={20} />
                Best Performing Assets
              </h3>
              <div className="space-y-3">
                {analytics.assetPerformance
                  .sort((a, b) => b.profit - a.profit)
                  .slice(0, 5)
                  .map((asset, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{asset.asset}</p>
                        <p className="text-sm text-gray-400">
                          {asset.trades} trades
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-500">
                          +${asset.profit.toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-400">
                          {asset.winRate.toFixed(1)}% WR
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Activity className="text-blue-500" size={20} />
                Trading Statistics
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400">Total Trades</span>
                  <span className="font-bold">
                    {analytics.stats.totalTrades}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400">Win Rate</span>
                  <span className="font-bold text-blue-500">
                    {analytics.stats.winRate.toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400">Avg Profit/Trade</span>
                  <span
                    className={`font-bold ${
                      analytics.stats.avgProfitPerTrade >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {analytics.stats.avgProfitPerTrade >= 0 ? "+" : ""}$
                    {analytics.stats.avgProfitPerTrade.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400">Total P&L</span>
                  <span
                    className={`font-bold ${
                      analytics.stats.totalProfit >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {analytics.stats.totalProfit >= 0 ? "+" : ""}$
                    {analytics.stats.totalProfit.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <span className="text-gray-400">Best Asset</span>
                  <span className="font-bold text-green-500">
                    {analytics.assetPerformance.length > 0
                      ? analytics.assetPerformance.sort(
                          (a, b) => b.profit - a.profit
                        )[0].asset
                      : "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
