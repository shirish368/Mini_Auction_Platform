import { io } from 'socket.io-client';
import { mockSocket } from './mockSocket';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const FORWARDED_EVENTS = ['bid:new', 'auction:ended', 'auction:updated', 'notification:new'];

class RealSocketClient {
  constructor() {
    this.socket = null;
    this.token = null;
    this.listeners = new Map(); // event -> Set<handler>
    this.joinedAuctions = new Set();
  }

  ensureSocket() {
    if (this.socket) return this.socket;

    const options = {
      autoConnect: true,
      ...(this.token ? { auth: { token: this.token } } : {}),
    };

    const sock = io(SOCKET_URL, options);

    sock.on('connect', () => {
      for (const auctionId of this.joinedAuctions) {
        sock.emit('auction:join', { auctionId });
      }
    });

    for (const eventName of FORWARDED_EVENTS) {
      sock.on(eventName, (payload) => {
        const handlers = this.listeners.get(eventName);
        if (!handlers) return;
        handlers.forEach((fn) => {
          try {
            fn(payload);
          } catch {
            // isolate subscriber errors
          }
        });
      });
    }

    this.socket = sock;
    return sock;
  }

  connect(token) {
    const nextToken = token || null;
    if (this.socket && this.token === nextToken) {
      if (!this.socket.connected) this.socket.connect();
      return;
    }

    this.token = nextToken;
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.ensureSocket();
  }

  disconnect() {
    this.token = null;
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    // If there are active rooms or listeners from a public view, lazily drop back to guest on next join
  }

  joinAuction(auctionId) {
    if (!auctionId) return;
    this.joinedAuctions.add(auctionId);
    const sock = this.ensureSocket();
    if (sock.connected) {
      sock.emit('auction:join', { auctionId });
    }
  }

  leaveAuction(auctionId) {
    if (!auctionId) return;
    this.joinedAuctions.delete(auctionId);
    if (this.socket && this.socket.connected) {
      this.socket.emit('auction:leave', { auctionId });
    }
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(handler);
    return () => {
      this.listeners.get(event)?.delete(handler);
    };
  }
}

export const socketClient = useMock ? mockSocket : new RealSocketClient();
