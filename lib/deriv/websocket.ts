/* eslint-disable @typescript-eslint/no-explicit-any */
export class DerivWebSocket {
  private ws: WebSocket | null = null;
  private messageQueue: any[] = [];
  private subscribers: Map<string, Set<(data: any) => void>> = new Map();
  private reqId = 1;

  constructor(private appId: string) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(
          `wss://ws.derivws.com/websockets/v3?app_id=${this.appId}`
        );

        this.ws.onopen = () => {
          console.log("✅ Connected to Deriv WebSocket");
          this.processQueue();
          resolve();
        };

        this.ws.onmessage = (event) => {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        };

        this.ws.onerror = (event) => {
          console.error("❌ WebSocket error event:", event);
          if (event instanceof Event) {
            console.error(
              "Possible causes: invalid app_id, network issue, or SSL blocked"
            );
          }
          reject(new Error("WebSocket connection failed"));
        };

        this.ws.onclose = () => {
          console.log("🔌 Disconnected from Deriv");
          setTimeout(() => this.connect(), 5000);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleMessage(data: any) {
    const msgType = data.msg_type;
    const subscribers = this.subscribers.get(msgType);

    if (subscribers) {
      subscribers.forEach((callback) => callback(data));
    }

    // Handle tick data (price updates)
    if (data.tick) {
      const tickSubscribers = this.subscribers.get("tick");
      if (tickSubscribers) {
        tickSubscribers.forEach((callback) => callback(data));
      }
    }
  }

  subscribe(msgType: string, callback: (data: any) => void) {
    if (!this.subscribers.has(msgType)) {
      this.subscribers.set(msgType, new Set());
    }
    this.subscribers.get(msgType)!.add(callback);

    return () => {
      const subs = this.subscribers.get(msgType);
      if (subs) {
        subs.delete(callback);
      }
    };
  }

  send(request: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const reqId = this.reqId++;
      const message = { ...request, req_id: reqId };

      const unsubscribe = this.subscribe("*", (data) => {
        if (data.req_id === reqId) {
          unsubscribe();
          if (data.error) {
            reject(data.error);
          } else {
            resolve(data);
          }
        }
      });

      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(message));
      } else {
        this.messageQueue.push(message);
      }
    });
  }

  private processQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.ws?.send(JSON.stringify(message));
    }
  }

  // Subscribe to real-time ticks (price updates)
  subscribeTicks(symbol: string, callback: (tick: any) => void) {
    this.send({
      ticks: symbol,
      subscribe: 1,
    });

    return this.subscribe("tick", callback);
  }

  // Get active symbols (available markets)
  async getActiveSymbols() {
    return this.send({
      active_symbols: "brief",
      product_type: "basic",
    });
  }

  // Authorize user
  async authorize(token: string) {
    return this.send({
      authorize: token,
    });
  }

  // Get account balance
  async getBalance() {
    return this.send({
      balance: 1,
      subscribe: 1,
    });
  }

  // Get open positions
  async getPositions() {
    return this.send({
      portfolio: 1,
    });
  }

  // Buy contract
  async buyContract(params: {
    amount: number;
    basis: "stake" | "payout";
    contract_type: string;
    currency: string;
    duration: number;
    duration_unit: string;
    symbol: string;
  }) {
    return this.send({
      buy: 1,
      price: params.amount,
      parameters: params,
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
