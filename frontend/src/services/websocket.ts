export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface DashboardEvent<T = any> {
  event: string;
  data: T;
  timestamp: string;
}

type EventListener = (payload: DashboardEvent) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners: Map<string, Set<EventListener>> = new Map();
  private statusListeners: Set<(status: WebSocketStatus) => void> = new Set();
  private reconnectTimeout: any = null;
  private heartbeatInterval: any = null;
  public status: WebSocketStatus = 'disconnected';

  constructor() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname || 'localhost';
    const defaultUrl = `${protocol}//${host}:8000/ws/dashboard`;
    this.url = import.meta.env.VITE_WS_URL || defaultUrl;
  }

  public connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.setStatus('connecting');

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.setStatus('connected');
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const parsed: DashboardEvent = JSON.parse(event.data);
          this.dispatchEvent(parsed.event, parsed);
          this.dispatchEvent('*', parsed);
        } catch (e) {
          // Non-json ping/pong or plain text
        }
      };

      this.ws.onclose = () => {
        this.setStatus('disconnected');
        this.stopHeartbeat();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.setStatus('error');
      };
    } catch (e) {
      this.setStatus('error');
      this.scheduleReconnect();
    }
  }

  private setStatus(status: WebSocketStatus) {
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  public onStatusChange(callback: (status: WebSocketStatus) => void): () => void {
    this.statusListeners.add(callback);
    callback(this.status);
    return () => this.statusListeners.delete(callback);
  }

  public on(event: string, callback: EventListener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  private dispatchEvent(event: string, payload: DashboardEvent) {
    const list = this.listeners.get(event);
    if (list) {
      list.forEach((callback) => {
        try {
          callback(payload);
        } catch (err) {
          console.error(`Error in WS listener for ${event}:`, err);
        }
      });
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send('ping');
      }
    }, 15000);
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) return;
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect();
    }, 4000);
  }
}

export const wsService = new WebSocketService();
