"use client";
import { AuthProvider } from "@/lib/auth/AuthProvider";

import { Sidebar } from "@/components/layout/Sidebar";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";
import { Search, Bell } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { connected, error } = useDerivWebSocket();

  return (
    <AuthProvider>
      <div className="flex h-screen bg-gray-950 text-gray-100">
        <Sidebar />

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="bg-gray-900 border-b border-gray-800 p-4 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search assets..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-blue-500 text-gray-100"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    connected ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span className="text-sm text-gray-400">
                  {connected ? "Connected" : "Disconnected"}
                </span>
              </div>

              <button className="relative p-2 hover:bg-gray-800 rounded-lg transition-colors">
                <Bell size={20} />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full" />
                <div>
                  <p className="text-sm font-medium">Demo Account</p>
                  <p className="text-xs text-gray-400">Balance: $10,000</p>
                </div>
              </div>
            </div>
          </header>

          {/* Error Banner */}
          {error && (
            <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2 text-red-400 text-sm">
              ⚠️ Connection Error: {error}
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
}
