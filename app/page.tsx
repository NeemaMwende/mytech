// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  Shield,
  Zap,
  BarChart3,
  Clock,
  ChevronRight,
  Menu,
  X,
  Star,
  CheckCircle2,
  ArrowUpRight,
  Copy,
} from "lucide-react";

export default function HomePage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("crypto");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: TrendingUp,
      title: "Advanced Trading Tools",
      description:
        "Professional-grade charting with 100+ technical indicators and drawing tools",
    },
    {
      icon: Copy,
      title: "Copy Trading",
      description:
        "Automatically replicate trades from top-performing traders in real-time",
    },
    {
      icon: Shield,
      title: "Bank-Level Security",
      description:
        "256-bit encryption, 2FA, and cold storage for maximum asset protection",
    },
    {
      icon: Zap,
      title: "Lightning Fast Execution",
      description:
        "Execute trades in milliseconds with our optimized matching engine",
    },
    {
      icon: BarChart3,
      title: "Real-Time Analytics",
      description:
        "Track performance, analyze trends, and make data-driven decisions",
    },
    {
      icon: Clock,
      title: "24/7 Trading",
      description: "Trade crypto markets around the clock with zero downtime",
    },
  ];

  const stats = [
    { value: "$2.5B+", label: "Trading Volume" },
    { value: "500K+", label: "Active Traders" },
    { value: "150+", label: "Crypto Assets" },
    { value: "99.9%", label: "Uptime" },
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "0",
      description: "Perfect for beginners",
      features: [
        "Basic trading interface",
        "Real-time market data",
        "50+ cryptocurrencies",
        "Mobile app access",
        "Email support",
      ],
      popular: false,
    },
    {
      name: "Professional",
      price: "29",
      description: "For serious traders",
      features: [
        "Everything in Starter",
        "Advanced charting tools",
        "Copy trading access",
        "Portfolio analytics",
        "Priority support",
        "Lower trading fees",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      price: "99",
      description: "Institutional-grade",
      features: [
        "Everything in Professional",
        "API access",
        "Custom trading bots",
        "Dedicated account manager",
        "Advanced risk management",
        "White-label solutions",
      ],
      popular: false,
    },
  ];

  const cryptoData = {
    crypto: [
      {
        symbol: "BTC",
        name: "Bitcoin",
        price: "$67,432.50",
        change: "+2.34%",
        positive: true,
      },
      {
        symbol: "ETH",
        name: "Ethereum",
        price: "$3,245.12",
        change: "+1.89%",
        positive: true,
      },
      {
        symbol: "BNB",
        name: "Binance Coin",
        price: "$412.34",
        change: "-0.45%",
        positive: false,
      },
      {
        symbol: "SOL",
        name: "Solana",
        price: "$156.78",
        change: "+5.67%",
        positive: true,
      },
      {
        symbol: "ADA",
        name: "Cardano",
        price: "$0.6234",
        change: "+3.21%",
        positive: true,
      },
    ],
    forex: [
      {
        symbol: "EUR/USD",
        name: "Euro/Dollar",
        price: "1.0845",
        change: "+0.12%",
        positive: true,
      },
      {
        symbol: "GBP/USD",
        name: "Pound/Dollar",
        price: "1.2567",
        change: "-0.08%",
        positive: false,
      },
      {
        symbol: "USD/JPY",
        name: "Dollar/Yen",
        price: "149.32",
        change: "+0.34%",
        positive: true,
      },
      {
        symbol: "AUD/USD",
        name: "Australian/Dollar",
        price: "0.6534",
        change: "+0.56%",
        positive: true,
      },
    ],
    indices: [
      {
        symbol: "S&P 500",
        name: "US 500",
        price: "5,234.56",
        change: "+0.87%",
        positive: true,
      },
      {
        symbol: "NASDAQ",
        name: "US Tech 100",
        price: "16,789.23",
        change: "+1.23%",
        positive: true,
      },
      {
        symbol: "DOW",
        name: "US 30",
        price: "38,456.78",
        change: "+0.45%",
        positive: true,
      },
      {
        symbol: "FTSE",
        name: "UK 100",
        price: "7,890.12",
        change: "-0.23%",
        positive: false,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Fixed Header */}
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-slate-900/95 backdrop-blur-md shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                TradingPro
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a
                href="#features"
                className="text-gray-300 hover:text-white transition"
              >
                Features
              </a>
              <a
                href="#markets"
                className="text-gray-300 hover:text-white transition"
              >
                Markets
              </a>
              <a
                href="#pricing"
                className="text-gray-300 hover:text-white transition"
              >
                Pricing
              </a>
              <a
                href="#about"
                className="text-gray-300 hover:text-white transition"
              >
                About
              </a>
            </nav>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              <a
                href="/login"
                className="text-gray-300 hover:text-white transition px-4 py-2"
              >
                Login
              </a>
              <a
                href="/signup"
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-6 py-2 rounded-lg font-semibold transition"
              >
                Sign Up
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800">
            <div className="px-4 py-4 space-y-3">
              <a
                href="#features"
                className="block text-gray-300 hover:text-white transition"
              >
                Features
              </a>
              <a
                href="#markets"
                className="block text-gray-300 hover:text-white transition"
              >
                Markets
              </a>
              <a
                href="#pricing"
                className="block text-gray-300 hover:text-white transition"
              >
                Pricing
              </a>
              <a
                href="#about"
                className="block text-gray-300 hover:text-white transition"
              >
                About
              </a>
              <div className="pt-4 space-y-2">
                <a
                  href="/login"
                  className="block w-full text-center border border-gray-600 px-4 py-2 rounded-lg"
                >
                  Login
                </a>
                <a
                  href="/signup"
                  className="block w-full text-center bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 rounded-lg"
                >
                  Sign Up
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                <Star className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-blue-400">
                  Trusted by 500K+ traders worldwide
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Trade Crypto Like a{" "}
                <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  Professional
                </span>
              </h1>
              <p className="text-xl text-gray-400 mb-8">
                Access advanced trading tools, copy successful traders, and
                trade 150+ cryptocurrencies with lightning-fast execution and
                bank-level security.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/signup"
                  className="inline-flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-8 py-4 rounded-lg font-semibold text-lg transition group"
                >
                  Start Trading Now
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition" />
                </a>
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center border border-gray-600 hover:border-gray-500 px-8 py-4 rounded-lg font-semibold text-lg transition"
                >
                  Watch Demo
                </a>
              </div>
            </div>

            {/* Chart Preview */}
            <div className="relative">
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold">BTC/USD</h3>
                    <p className="text-3xl font-bold text-green-400 mt-1">
                      $67,432.50
                    </p>
                    <p className="text-green-400 text-sm">+2.34% (24h)</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">24h Volume</div>
                    <div className="text-lg font-semibold">$42.5B</div>
                  </div>
                </div>
                <div className="h-64 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg flex items-end justify-around p-4">
                  {[40, 65, 45, 80, 60, 90, 75, 95, 70, 85, 100, 90].map(
                    (height, i) => (
                      <div
                        key={i}
                        className="w-8 bg-gradient-to-t from-blue-500 to-purple-600 rounded-t"
                        style={{ height: `${height}%` }}
                      />
                    )
                  )}
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-full blur-3xl" />
              <div className="absolute -top-6 -left-6 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-600/20 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-y border-slate-800 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Succeed
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Professional trading tools and features designed to give you an
              edge in the market
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 hover:border-blue-500/50 rounded-2xl p-6 transition-all hover:transform hover:scale-105"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Markets Section */}
      <section
        id="markets"
        className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-900/30"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Trade Your Favorite{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Markets
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Access crypto, forex, indices, and more with real-time pricing
            </p>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden">
            <div className="flex border-b border-slate-800">
              {["crypto", "forex", "indices"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 px-6 py-4 font-semibold capitalize transition ${
                    activeTab === tab
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {cryptoData[activeTab as keyof typeof cryptoData].map(
                  (item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center font-bold">
                          {item.symbol.substring(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold">{item.symbol}</div>
                          <div className="text-sm text-gray-400">
                            {item.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">{item.price}</div>
                        <div
                          className={`text-sm font-semibold ${
                            item.positive ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          {item.change}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="mt-6 text-center">
                <a
                  href="/signup"
                  className="inline-flex items-center text-blue-400 hover:text-blue-300 font-semibold transition"
                >
                  View All Markets
                  <ArrowUpRight className="ml-2 w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Choose Your{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Plan
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Start free and upgrade as you grow. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-slate-900/50 backdrop-blur-sm border rounded-2xl p-8 ${
                  plan.popular
                    ? "border-blue-500 transform scale-105"
                    : "border-slate-800"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-gray-400 mb-4">{plan.description}</p>
                  <div className="flex items-end justify-center">
                    <span className="text-5xl font-bold">${plan.price}</span>
                    <span className="text-gray-400 ml-2 mb-2">/month</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <CheckCircle2 className="w-5 h-5 text-green-400 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="/signup"
                  className={`block w-full text-center py-3 rounded-lg font-semibold transition ${
                    plan.popular
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                      : "border border-slate-700 hover:border-slate-600"
                  }`}
                >
                  Get Started
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Trading?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of traders who trust TradingPro for their crypto
            trading needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/signup"
              className="inline-flex items-center justify-center bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold text-lg transition"
            >
              Create Free Account
              <ChevronRight className="ml-2 w-5 h-5" />
            </a>
            <a
              href="#features"
              className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white/10 px-8 py-4 rounded-lg font-semibold text-lg transition"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">TradingPro</span>
              </div>
              <p className="text-gray-400 text-sm">
                Professional crypto trading platform trusted by traders
                worldwide.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Products</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-white transition">
                    Spot Trading
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Copy Trading
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Portfolio
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    API
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-white transition">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-white transition">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Cookie Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Disclaimer
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 TradingPro. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition">
                Twitter
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                Discord
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                Telegram
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
