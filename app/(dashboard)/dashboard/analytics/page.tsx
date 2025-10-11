/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================
// app/(dashboard)/analytics/page.tsx
// Complete Advanced Analytics & Analysis
// ============================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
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
  Zap,
  AlertTriangle,
  Shield,
  TrendingDownIcon,
  ChevronUp,
  ChevronDown,
  Eye,
  BarChart3,
  Radio,
  Flame,
  Sparkles,
  Brain,
  Signal,
} from "lucide-react";

// Types
interface TickData {
  epoch: number;
  quote: number;
  symbol: string;
}

interface Trade {
  sell_time: number;
  buy_price: number;
  sell_price: number;
  symbol: string;
  contract_type: string;
  duration: number;
}

interface AnalyticsData {
  profitData: Array<{ date: string; profit: number }>;
  tradeDistribution: Array<{ name: string; value: number; color: string }>;
  assetPerformance: Array<any>;
  stats: {
    totalProfit: number;
    winRate: number;
    totalTrades: number;
    avgProfitPerTrade: number;
  };
  volatilityIndex: number;
  currentStreak: { type: "win" | "loss"; count: number };
  oddEvenAnalysis: { odd: number; even: number };
  probabilityScores: {
    nextWinProbability: number;
    volatilityScore: number;
    trendStrength: number;
    marketMomentum: number;
  };
  signalStrength: {
    bullish: number;
    bearish: number;
    neutral: number;
  };
}

export default function AdvancedAnalyticsPage() {
  const { ws, connected } = useDerivWebSocket();
  const [timeRange, setTimeRange] = useState("7d");
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [realtimeTicks, setRealtimeTicks] = useState<TickData[]>([]);
  const [marketScanResults, setMarketScanResults] = useState<any[]>([]);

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
    volatilityIndex: 0,
    currentStreak: { type: "win", count: 0 },
    oddEvenAnalysis: { odd: 0, even: 0 },
    probabilityScores: {
      nextWinProbability: 0,
      volatilityScore: 0,
      trendStrength: 0,
      marketMomentum: 0,
    },
    signalStrength: {
      bullish: 0,
      bearish: 0,
      neutral: 0,
    },
  });

  // Calculate Volatility Index from tick data
  const calculateVolatilityIndex = (ticks: number[]): number => {
    if (ticks.length < 2) return 0;

    const returns = ticks
      .slice(1)
      .map((price, i) => Math.log(price / ticks[i]));

    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance =
      returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) /
      returns.length;

    return Math.sqrt(variance) * Math.sqrt(252) * 100; // Annualized volatility
  };

  // Odd/Even Analysis
  const analyzeOddEven = (ticks: TickData[]) => {
    let odd = 0,
      even = 0;

    ticks.forEach((tick) => {
      const lastDigit = Math.floor(tick.quote * 100000) % 10;
      if (lastDigit % 2 === 0) even++;
      else odd++;
    });

    return { odd, even };
  };

  // Calculate Current Streak
  const calculateStreak = (trades: Trade[]) => {
    if (trades.length === 0) return { type: "win" as const, count: 0 };

    const sortedTrades = [...trades].sort((a, b) => b.sell_time - a.sell_time);
    let streak = 0;
    const type: "win" | "loss" =
      sortedTrades[0].sell_price > sortedTrades[0].buy_price ? "win" : "loss";

    for (const trade of sortedTrades) {
      const isWin = trade.sell_price > trade.buy_price;
      const currentType: "win" | "loss" = isWin ? "win" : "loss";

      if (currentType === type) {
        streak++;
      } else {
        break;
      }
    }

    return { type, count: streak };
  };

  // Calculate Probability Scores using Bayesian approach
  const calculateProbabilities = (trades: Trade[], ticks: TickData[]) => {
    const winningTrades = trades.filter(
      (t) => t.sell_price > t.buy_price
    ).length;
    const totalTrades = trades.length;
    const winRate = totalTrades > 0 ? winningTrades / totalTrades : 0;

    // Next win probability (Bayesian update)
    const nextWinProbability = ((winningTrades + 1) / (totalTrades + 2)) * 100;

    // Volatility score
    const prices = ticks.map((t) => t.quote);
    const volatilityScore = calculateVolatilityIndex(prices);

    // Trend strength (using linear regression)
    const trendStrength = calculateTrendStrength(prices);

    // Market momentum (rate of change)
    const momentum =
      prices.length > 10
        ? ((prices[prices.length - 1] - prices[prices.length - 10]) /
            prices[prices.length - 10]) *
          100
        : 0;

    return {
      nextWinProbability,
      volatilityScore,
      trendStrength,
      marketMomentum: momentum,
    };
  };

  // Calculate Trend Strength
  const calculateTrendStrength = (prices: number[]): number => {
    if (prices.length < 2) return 0;

    const n = prices.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = prices;

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgPrice = sumY / n;

    return (slope / avgPrice) * 100; // Normalized trend strength
  };

  // Signal Strength Analysis
  const analyzeSignalStrength = (ticks: TickData[], trades: Trade[]) => {
    const recentPrices = ticks.slice(-20).map((t) => t.quote);
    const sma5 = recentPrices.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const sma20 = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length;

    // RSI Calculation
    const gains = [];
    const losses = [];

    for (let i = 1; i < recentPrices.length; i++) {
      const change = recentPrices[i] - recentPrices[i - 1];
      if (change > 0) gains.push(change);
      else losses.push(Math.abs(change));
    }

    const avgGain =
      gains.length > 0 ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
    const avgLoss =
      losses.length > 0 ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    // Signal strength based on multiple indicators
    let bullish = 0,
      bearish = 0,
      neutral = 0;

    // SMA Signal
    if (sma5 > sma20) bullish += 30;
    else bearish += 30;

    // RSI Signal
    if (rsi < 30) bullish += 40; // Oversold
    else if (rsi > 70) bearish += 40; // Overbought
    else neutral += 40;

    // Recent win rate
    const recentWinRate =
      trades.slice(-10).filter((t) => t.sell_price > t.buy_price).length / 10;
    if (recentWinRate > 0.6) bullish += 30;
    else if (recentWinRate < 0.4) bearish += 30;
    else neutral += 30;

    const total = bullish + bearish + neutral;
    return {
      bullish: (bullish / total) * 100,
      bearish: (bearish / total) * 100,
      neutral: (neutral / total) * 100,
    };
  };

  // Quantum Signal Scanner (Pattern Recognition)
  const quantumSignalScanner = (ticks: TickData[]) => {
    const signals: {
      type: string;
      strength: number;
      direction: string;
      description: string;
    }[] = [];
    const prices = ticks.map((t) => t.quote);

    if (prices.length < 20) return signals;

    // Pattern 1: Double Bottom
    const recent = prices.slice(-20);
    const lowest = Math.min(...recent);
    const lowestIndices = recent
      .map((p, i) => (p === lowest ? i : -1))
      .filter((i) => i !== -1);

    if (
      lowestIndices.length >= 2 &&
      lowestIndices[lowestIndices.length - 1] - lowestIndices[0] > 5
    ) {
      signals.push({
        type: "DOUBLE_BOTTOM",
        strength: 85,
        direction: "BULLISH",
        description: "Strong support level detected",
      });
    }

    // Pattern 2: Moving Average Crossover
    const sma5 = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const sma10 = prices.slice(-10).reduce((a, b) => a + b, 0) / 10;
    const prevSma5 = prices.slice(-6, -1).reduce((a, b) => a + b, 0) / 5;
    const prevSma10 = prices.slice(-11, -1).reduce((a, b) => a + b, 0) / 10;

    if (prevSma5 < prevSma10 && sma5 > sma10) {
      signals.push({
        type: "GOLDEN_CROSS",
        strength: 90,
        direction: "BULLISH",
        description: "Bullish MA crossover",
      });
    } else if (prevSma5 > prevSma10 && sma5 < sma10) {
      signals.push({
        type: "DEATH_CROSS",
        strength: 90,
        direction: "BEARISH",
        description: "Bearish MA crossover",
      });
    }

    // Pattern 3: Volatility Spike
    const recentVolatility = calculateVolatilityIndex(prices.slice(-10));
    const olderVolatility = calculateVolatilityIndex(prices.slice(-20, -10));

    if (recentVolatility > olderVolatility * 1.5) {
      signals.push({
        type: "VOLATILITY_SPIKE",
        strength: 75,
        direction: "NEUTRAL",
        description: "High volatility detected - caution advised",
      });
    }

    // Pattern 4: Consecutive Rises/Falls
    let consecutiveUp = 0;
    let consecutiveDown = 0;

    for (let i = prices.length - 1; i > prices.length - 6 && i > 0; i--) {
      if (prices[i] > prices[i - 1]) consecutiveUp++;
      else if (prices[i] < prices[i - 1]) consecutiveDown++;
    }

    if (consecutiveUp >= 4) {
      signals.push({
        type: "MOMENTUM",
        strength: 80,
        direction: "BULLISH",
        description: "Strong upward momentum",
      });
    } else if (consecutiveDown >= 4) {
      signals.push({
        type: "MOMENTUM",
        strength: 80,
        direction: "BEARISH",
        description: "Strong downward momentum",
      });
    }

    return signals;
  };

  // Market Scanner
  const scanMarket = async () => {
    if (!ws || !connected) return;

    try {
      const symbols = [
        "frxEURUSD",
        "frxGBPUSD",
        "frxUSDJPY",
        "frxAUDUSD",
        "R_10",
        "R_50",
        "R_100",
      ];
      const scanResults = [];

      for (const symbol of symbols) {
        // Get ticks history
        const history = await ws.send({
          ticks_history: symbol,
          adjust_start_time: 1,
          count: 100,
          end: "latest",
          start: 1,
          style: "ticks",
        });

        if (history.history) {
          const prices = history.history.prices;
          const volatility = calculateVolatilityIndex(prices);
          const trend = calculateTrendStrength(prices);
          const lastPrice = prices[prices.length - 1];
          const change = ((lastPrice - prices[0]) / prices[0]) * 100;

          scanResults.push({
            symbol,
            lastPrice,
            change,
            volatility,
            trend,
            recommendation:
              trend > 2
                ? "STRONG_BUY"
                : trend > 0.5
                ? "BUY"
                : trend < -2
                ? "STRONG_SELL"
                : trend < -0.5
                ? "SELL"
                : "HOLD",
          });
        }
      }

      setMarketScanResults(scanResults);
    } catch (error) {
      console.error("Market scan failed:", error);
    }
  };

  // Fetch all analytics data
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

          // Basic stats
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

          const profitData = Object.entries(profitByDate).map(
            ([date, profit]) => ({
              date: date.split("/").slice(0, 2).join("/"),
              profit,
            })
          );

          // Trade distribution
          const tradeDistribution = [
            { name: "Winning", value: winningTrades, color: "#10b981" },
            {
              name: "Losing",
              value: totalTrades - winningTrades,
              color: "#ef4444",
            },
          ];

          // Asset performance
          const assetStats: Record<string, any> = {};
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

          const assetPerformance = Object.values(assetStats).map(
            (asset: any) => ({
              ...asset,
              winRate: asset.trades > 0 ? (asset.wins / asset.trades) * 100 : 0,
            })
          );

          // Get real-time ticks for volatility analysis
          const ticksData = await ws.send({
            ticks_history: "frxEURUSD",
            adjust_start_time: 1,
            count: 500,
            end: "latest",
            start: 1,
            style: "ticks",
          });

          const ticks: TickData[] = ticksData.history
            ? ticksData.history.times.map((time: number, i: number) => ({
                epoch: time,
                quote: ticksData.history.prices[i],
                symbol: "frxEURUSD",
              }))
            : [];

          setRealtimeTicks(ticks);

          // Calculate advanced metrics
          const volatilityIndex = calculateVolatilityIndex(
            ticks.map((t) => t.quote)
          );
          const currentStreak = calculateStreak(trades);
          const oddEvenAnalysis = analyzeOddEven(ticks);
          const probabilityScores = calculateProbabilities(trades, ticks);
          const signalStrength = analyzeSignalStrength(ticks, trades);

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
            volatilityIndex,
            currentStreak,
            oddEvenAnalysis,
            probabilityScores,
            signalStrength,
          });
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    scanMarket();
  }, [ws, connected, timeRange]);

  // Real-time tick subscription
  useEffect(() => {
    if (!ws || !connected) return;

    const unsubscribe = ws.subscribeTicks("frxEURUSD", (data: any) => {
      if (data.tick) {
        setRealtimeTicks((prev) => [
          ...prev.slice(-499),
          {
            epoch: data.tick.epoch,
            quote: data.tick.quote,
            symbol: data.tick.symbol,
          },
        ]);
      }
    });

    return unsubscribe;
  }, [ws, connected]);

  // Calculate quantum signals
  const quantumSignals = useMemo(
    () => quantumSignalScanner(realtimeTicks),
    [realtimeTicks]
  );

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="animate-spin w-12 h-12 mx-auto mb-4 text-blue-500" />
          <p className="text-gray-400">Loading advanced analytics...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "signals", label: "Quantum Signals", icon: Sparkles },
    { id: "probability", label: "Probability Analysis", icon: Brain },
    { id: "market", label: "Market Scanner", icon: Radio },
    { id: "advanced", label: "Advanced Metrics", icon: Activity },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Advanced Analytics & Analysis</h1>
          <p className="text-gray-400">
            Complete market analysis with AI-powered insights
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={scanMarket}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Radio size={16} className="animate-pulse" />
            Scan Market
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

      {/* Tab Navigation */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-2 flex gap-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                selectedTab === tab.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-gray-800"
              }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {selectedTab === "overview" && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
              <DollarSign className="mb-2" size={24} />
              <p className="text-3xl font-bold">
                ${analytics.stats.totalProfit.toFixed(2)}
              </p>
              <p className="text-sm opacity-90">Total Profit</p>
              <p className="text-xs mt-2 opacity-75">
                Win Rate: {analytics.stats.winRate.toFixed(1)}%
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 text-white">
              <Flame className="mb-2" size={24} />
              <p className="text-3xl font-bold">
                {analytics.currentStreak.count}
              </p>
              <p className="text-sm opacity-90">
                Current{" "}
                {analytics.currentStreak.type === "win" ? "Win" : "Loss"} Streak
              </p>
              <p className="text-xs mt-2 opacity-75">
                {analytics.stats.totalTrades} total trades
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 text-white">
              <Zap className="mb-2" size={24} />
              <p className="text-3xl font-bold">
                {analytics.volatilityIndex.toFixed(1)}%
              </p>
              <p className="text-sm opacity-90">Volatility Index</p>
              <p className="text-xs mt-2 opacity-75">
                {analytics.volatilityIndex > 30
                  ? "High"
                  : analytics.volatilityIndex > 15
                  ? "Medium"
                  : "Low"}{" "}
                volatility
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl p-6 text-white">
              <Target className="mb-2" size={24} />
              <p className="text-3xl font-bold">
                {analytics.probabilityScores.nextWinProbability.toFixed(1)}%
              </p>
              <p className="text-sm opacity-90">Next Win Probability</p>
              <p className="text-xs mt-2 opacity-75">Bayesian estimate</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profit Chart */}
            <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Profit/Loss Trend</h3>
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
                    formatter={(value: any) => [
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

            {/* Signal Strength Gauge */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Signal size={20} className="text-yellow-500" />
                Signal Strength
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      {
                        name: "Bullish",
                        value: analytics.signalStrength.bullish,
                        color: "#10b981",
                      },
                      {
                        name: "Bearish",
                        value: analytics.signalStrength.bearish,
                        color: "#ef4444",
                      },
                      {
                        name: "Neutral",
                        value: analytics.signalStrength.neutral,
                        color: "#6b7280",
                      },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {[
                      {
                        name: "Bullish",
                        value: analytics.signalStrength.bullish,
                        color: "#10b981",
                      },
                      {
                        name: "Bearish",
                        value: analytics.signalStrength.bearish,
                        color: "#ef4444",
                      },
                      {
                        name: "Neutral",
                        value: analytics.signalStrength.neutral,
                        color: "#6b7280",
                      },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm">Bullish</span>
                  </div>
                  <span className="text-sm font-medium">{analytics.signalStrength.bullish.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-sm">Bearish</span>
                  </div>
                  <span className="text-sm font-medium">{analytics.signalStrength.bearish.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
