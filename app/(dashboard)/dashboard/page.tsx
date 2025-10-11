"use client";

import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import { useMarketData } from "@/lib/hooks/useMarketData";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Bot,
  Users,
} from "lucide-react";
import { TradingViewWidget } from "@/components/charts/TradingViewWidget";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardPage() {
  const { ws, connected } = useDerivWebSocket();
  const { price: eurUsdPrice } = useMarketData("frxEURUSD", ws);
  const [balance, setBalance] = useState<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [positions, setPositions] = useState<any[]>([]);

  useEffect(() => {
    if (!ws || !connected) return;

    // Get balance
    ws.getBalance().then((data) => {
      if (data.balance) {
        setBalance(data.balance.balance);
      }
    });

    // Get positions
    ws.getPositions().then((data) => {
      if (data.portfolio) {
        setPositions(data.portfolio.contracts || []);
      }
    });
  }, [ws, connected]);

  const stats = [
    {
      label: "Balance",
      value: balance ? `$${balance.toFixed(2)}` : "Loading...",
      change: "+2.34%",
      icon: DollarSign,
      color: "text-blue-500",
    },
    {
      label: "Today P&L",
      value: "+$234.50",
      change: "+2.34%",
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      label: "Active Positions",
      value: positions.length.toString(),
      change: "Open",
      icon: Activity,
      color: "text-purple-500",
    },
    {
      label: "Active Bots",
      value: "2",
      change: "Running",
      icon: Bot,
      color: "text-orange-500",
    },
  ];

  const marketAssets = [
    {
      symbol: "frxEURUSD",
      name: "EUR/USD",
      price: eurUsdPrice,
      change: "+0.23%",
    },
    { symbol: "frxGBPUSD", name: "GBP/USD", price: null, change: "-0.12%" },
    { symbol: "frxUSDJPY", name: "USD/JPY", price: null, change: "+0.45%" },
    { symbol: "frxAUDUSD", name: "AUD/USD", price: null, change: "+0.18%" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={stat.color} size={24} />
              <span className="text-xs text-green-500">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Main Chart & Market Watch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TradingView Chart */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-xl font-bold mb-1">EUR/USD</h2>
            <p className="text-2xl font-bold text-green-500">
              {eurUsdPrice ? eurUsdPrice.toFixed(5) : "Loading..."}
              <span className="text-sm ml-2">+0.23%</span>
            </p>
          </div>
          <TradingViewWidget symbol="FX:EURUSD" height={400} />
        </div>

        {/* Market Watch */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Market Watch</h3>
          <div className="space-y-3">
            {marketAssets.map((asset, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-gray-800 border border-gray-700 hover:border-gray-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">{asset.name}</span>
                  {asset.change.startsWith("+") ? (
                    <TrendingUp size={16} className="text-green-500" />
                  ) : (
                    <TrendingDown size={16} className="text-red-500" />
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">
                    {asset.price ? asset.price.toFixed(5) : "Loading..."}
                  </span>
                  <span
                    className={
                      asset.change.startsWith("+")
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {asset.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Positions & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Positions */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Active Positions</h3>
          {positions.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Activity size={48} className="mx-auto mb-2 opacity-50" />
              <p>No active positions</p>
              <p className="text-sm">
                Start trading to see your positions here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {positions.map((pos, idx) => (
                <div
                  key={idx}
                  className="bg-gray-800 border border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{pos.contract_type}</span>
                    <span className="text-green-500 font-medium">
                      ${pos.payout ? pos.payout.toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400">
                    <p>Entry: ${pos.buy_price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-white">Quick Actions</h3>

          <div className="grid grid-cols-2 gap-3">
            {/* New Trade */}
            <Link
              href="/dashboard/trade"
              className="p-4 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-center"
            >
              <TrendingUp className="mx-auto mb-2" size={24} />
              <p className="text-sm font-medium">New Trade</p>
            </Link>

            {/* Create Bot */}
            <Link
              href="/dashboard/bots"
              className="p-4 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-center"
            >
              <Bot className="mx-auto mb-2" size={24} />
              <p className="text-sm font-medium">Create Bot</p>
            </Link>

            {/* Copy Trader */}
            <Link
              href="/dashboard/copy-trader"
              className="p-4 bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-center"
            >
              <Users className="mx-auto mb-2" size={24} />
              <p className="text-sm font-medium">Copy Trader</p>
            </Link>

            {/* View Analytics */}
            <Link
              href="/dashboard/analytics"
              className="p-4 bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors text-center"
            >
              <Activity className="mx-auto mb-2" size={24} />
              <p className="text-sm font-medium">View Analytics</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
