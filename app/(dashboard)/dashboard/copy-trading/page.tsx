/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import {
  Users,
  TrendingUp,
  Star,
  Copy,
  DollarSign,
  RefreshCw,
} from "lucide-react";

interface Trader {
  id: string;
  loginid: string;
  token: string;
  totalProfit: number;
  totalTrades: number;
  winRate: number;
  followers: number;
  rating: number;
  riskLevel: "Low" | "Medium" | "High";
}

export default function CopyTradingPage() {
  const { ws, connected } = useDerivWebSocket();
  const [following, setFollowing] = useState<string[]>([]);
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);
  const [myStats, setMyStats] = useState({
    following: 0,
    copyProfit: 0,
    copiedTrades: 0,
    avgWinRate: 0,
  });

  useEffect(() => {
    if (!ws || !connected) return;

    const fetchCopyTradingData = async () => {
      try {
        setLoading(true);

        // Get copy trading statistics
        const copyStats = await ws.send({
          copytrading_statistics: 1,
        });

        if (copyStats.copytrading_statistics) {
          const stats = copyStats.copytrading_statistics;

          // Transform traders data
          const tradersData: Trader[] = (stats.traders || []).map(
            (trader: any) => ({
              id: trader.loginid,
              loginid: trader.loginid,
              token: trader.token || "",
              totalProfit: trader.total_profit || 0,
              totalTrades: trader.trades || 0,
              winRate: trader.win_rate || 0,
              followers: trader.copiers || 0,
              rating: trader.performance_probability || 0,
              riskLevel: calculateRiskLevel(
                trader.avg_duration,
                trader.max_trade_stake
              ),
            })
          );

          setTraders(tradersData);

          // Calculate my stats from following
          const myFollowing = following.length;
          const myProfit = tradersData
            .filter((t) => following.includes(t.id))
            .reduce((sum, t) => sum + t.totalProfit, 0);
          const myTrades = tradersData
            .filter((t) => following.includes(t.id))
            .reduce((sum, t) => sum + t.totalTrades, 0);
          const avgWin = tradersData
            .filter((t) => following.includes(t.id))
            .reduce((sum, t, i, arr) => sum + t.winRate / arr.length, 0);

          setMyStats({
            following: myFollowing,
            copyProfit: myProfit,
            copiedTrades: myTrades,
            avgWinRate: avgWin,
          });
        }
      } catch (error) {
        console.error("Failed to fetch copy trading data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCopyTradingData();
  }, [ws, connected, following]);

  const calculateRiskLevel = (
    avgDuration: number,
    maxStake: number
  ): "Low" | "Medium" | "High" => {
    if (maxStake > 100 || avgDuration < 300) return "High";
    if (maxStake > 50 || avgDuration < 600) return "Medium";
    return "Low";
  };

  const toggleFollow = async (traderId: string) => {
    if (!ws || !connected) return;

    try {
      if (following.includes(traderId)) {
        // Unfollow
        await ws.send({
          copy_stop: traderId,
        });
        setFollowing((prev) => prev.filter((id) => id !== traderId));
      } else {
        // Follow
        await ws.send({
          copy_start: traderId,
          assets: "all",
        });
        setFollowing((prev) => [...prev, traderId]);
      }
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="animate-spin w-12 h-12 mx-auto mb-4 text-blue-500" />
          <p className="text-gray-400">Loading copy trading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Copy Trading</h1>
        <p className="text-gray-400">
          Follow successful traders and copy their strategies
        </p>
      </div>

      {/* My Copy Trading Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Users className="text-blue-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{myStats.following}</p>
          <p className="text-sm text-gray-400">Following</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp className="text-green-500 mb-2" size={24} />
          <p className="text-2xl font-bold">${myStats.copyProfit.toFixed(2)}</p>
          <p className="text-sm text-gray-400">Copy Profit</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Copy className="text-purple-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{myStats.copiedTrades}</p>
          <p className="text-sm text-gray-400">Copied Trades</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Star className="text-yellow-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{myStats.avgWinRate.toFixed(0)}%</p>
          <p className="text-sm text-gray-400">Avg Win Rate</p>
        </div>
      </div>

      {/* Top Traders */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Available Traders</h2>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {traders.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Users size={48} className="mx-auto mb-2 opacity-50" />
            <p>No traders available for copy trading</p>
            <p className="text-sm mt-2">
              This feature requires authentication with a trading account
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {traders.map((trader) => (
              <div
                key={trader.id}
                className="bg-gray-800 border border-gray-700 rounded-xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-xl font-bold">
                      {trader.loginid.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold">{trader.loginid}</h3>
                      <div className="flex items-center gap-1 text-yellow-500 text-sm">
                        <Star size={14} fill="currentColor" />
                        <span>{trader.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      trader.riskLevel === "Low"
                        ? "bg-green-500/20 text-green-400"
                        : trader.riskLevel === "Medium"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {trader.riskLevel} Risk
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Total Profit</p>
                    <p
                      className={`font-bold ${
                        trader.totalProfit >= 0
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      ${trader.totalProfit.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Win Rate</p>
                    <p className="font-bold">{trader.winRate.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Total Trades</p>
                    <p className="font-bold">{trader.totalTrades}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Followers</p>
                    <p className="font-bold">{trader.followers}</p>
                  </div>
                </div>

                <button
                  onClick={() => toggleFollow(trader.id)}
                  className={`w-full py-2 rounded-lg font-medium transition-colors ${
                    following.includes(trader.id)
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {following.includes(trader.id) ? "Unfollow" : "Follow & Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8">
        <h3 className="text-2xl font-bold mb-4">How Copy Trading Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
              <span className="text-2xl font-bold">1</span>
            </div>
            <h4 className="font-bold mb-2">Choose a Trader</h4>
            <p className="text-sm text-gray-200">
              Browse traders and analyze their performance metrics
            </p>
          </div>
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
              <span className="text-2xl font-bold">2</span>
            </div>
            <h4 className="font-bold mb-2">Set Your Amount</h4>
            <p className="text-sm text-gray-200">
              Decide how much capital to allocate for copying
            </p>
          </div>
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
              <span className="text-2xl font-bold">3</span>
            </div>
            <h4 className="font-bold mb-2">Auto Copy</h4>
            <p className="text-sm text-gray-200">
              Their trades are automatically replicated to your account
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
