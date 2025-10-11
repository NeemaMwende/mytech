import { useEffect, useState, useRef } from "react";
import { DerivWebSocket } from "../deriv/websocket";

export function useDerivWebSocket() {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<DerivWebSocket | null>(null);

  useEffect(() => {
    const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID || "1089";
    wsRef.current = new DerivWebSocket(appId);

    wsRef.current
      .connect()
      .then(() => setConnected(true))
      .catch((err) => setError(err.message));

    return () => {
      wsRef.current?.disconnect();
    };
  }, []);

  return {
    ws: wsRef.current,
    connected,
    error,
  };
}
