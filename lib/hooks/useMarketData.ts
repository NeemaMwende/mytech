/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { DerivWebSocket } from "../deriv/websocket";

export function useMarketData(symbol: string, ws: DerivWebSocket | null) {
  const [price, setPrice] = useState<number | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (!ws || !symbol) return;

    const unsubscribe = ws.subscribeTicks(symbol, (data) => {
      if (data.tick) {
        const tick = {
          time: new Date(data.tick.epoch * 1000),
          price: data.tick.quote,
          symbol: data.tick.symbol,
        };

        setPrice(data.tick.quote);
        setHistory((prev) => [...prev.slice(-99), tick]);
      }
    });

    return unsubscribe;
  }, [ws, symbol]);

  return { price, history };
}
