"use client"

import { useState } from "react";
import { Bot, Play, Pause, Trash2, Plus, TrendingUp } from "lucide-react";

export default function BotsPage() {
  const [bots, setBots] = useState([
    {ssss
      id: 1,
      name: "RSI Scalper",
      status: "running",
      profit: "+$124.50",
      trades: 45,
      winRate: 68,
      strategy: "RSI < 30 Buy, RSI > 70 Sell",
    },
    {
      id: 2,
      name: "MA Crossover",
      status: "paused",
      profit: "+$89.20",
      trades: 32,
      winRate: 62,
      strategy: "5 MA crosses 20 MA",
    },
  ]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Trading Bots</h1>
          <p className="text-gray-400">Automate your trading strategies</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors flex items-center gap-2">
          <Plus size={20} />
          Create Bot
        </button>
      </div>

      {/* Bot Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Bot className="text-blue-500 mb-2" size={24} />
          <p className="text-2xl font-bold">{bots.length}</p>
          <p className="text-sm text-gray-400">Total Bots</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <Play className="text-green-500 mb-2" size={24} />
          <p className="text-2xl font-bold">
            {bots.filter((b) => b.status === "running").length}
          </p>
          <p className="text-sm text-gray-400">Active</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp className="text-green-500 mb-2" size={24} />
          <p className="text-2xl font-bold">+$213.70</p>
          <p className="text-sm text-gray-400">Total Profit</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <TrendingUp className="text-purple-500 mb-2" size={24} />
          <p className="text-2xl font-bold">65%</p>
          <p className="text-sm text-gray-400">Avg Win Rate</p>
        </div>
      </div>

      {/* Bots List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {bots.map((bot) => (
          <div
            key={bot.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-bold">{bot.name}</h3>
                  <p className="text-sm text-gray-400">{bot.strategy}</p>
                </div>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  bot.status === "running"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-gray-700 text-gray-400"
                }`}
              >
                {bot.status}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Profit</p>
                <p className="font-bold text-green-500">{bot.profit}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Trades</p>
                <p className="font-bold">{bot.trades}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Win Rate</p>
                <p className="font-bold">{bot.winRate}%</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                {bot.status === "running" ? (
                  <Pause size={16} />
                ) : (
                  <Play size={16} />
                )}
                {bot.status === "running" ? "Pause" : "Start"}
              </button>
              <button className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bot Builder CTA */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-center">
        <Bot size={48} className="mx-auto mb-4" />
        <h3 className="text-2xl font-bold mb-2">
          Create Your First Trading Bot
        </h3>
        <p className="text-gray-200 mb-4">
          Use our visual bot builder to automate your strategies
        </p>
        <button className="px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition-colors">
          Open Bot Builder
        </button>
      </div>
    </div>
  );
}
