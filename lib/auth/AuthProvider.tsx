/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useDerivWebSocket } from "@/lib/hooks/useDerivWS";

const AuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { ws, connected } = useDerivWebSocket();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("deriv_token");
    if (ws && connected && token) {
      ws.authorize(token).then((data: any) => {
        if (data.authorize) {
          setIsAuthorized(true);
          setUser(data.authorize);
        }
      });
    }
  }, [ws, connected]);

  return (
    <AuthContext.Provider value={{ isAuthorized, user, ws }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
