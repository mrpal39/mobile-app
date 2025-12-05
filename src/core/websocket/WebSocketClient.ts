/**
 * WebSocket Client
 * Production-grade WebSocket implementation with:
 * - Auto-reconnect with exponential backoff
 * - Keepalive ping/pong
 * - Connection state management
 * - Message queue for offline
 * - Tenant-aware connection
 */

import { tokenManager } from '../auth/TokenManager';
import { tenantResolver } from '../tenant/TenantResolver';
import { WS_CONFIG } from '../../config/constants';
import type { WebSocketMessage, WebSocketConnectionState } from '../../types';

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private reconnectTimeout?: NodeJS.Timeout;
  private pingInterval?: NodeJS.Timeout;
  private messageQueue: WebSocketMessage[] = [];
  private isManualClose = false;
  private messageHandlers: Map<string, Set<(data: any) => void>> = new Map();
  private connectionState: WebSocketConnectionState = {
    is_connected: false,
    is_connecting: false,
    reconnect_attempts: 0,
  };

  constructor() {
    // URL will be resolved on connect
    this.url = '';
  }

  /**
   * Connect to WebSocket
   */
  async connect(): Promise<void> {
    if (this.connectionState.is_connecting || this.connectionState.is_connected) {
      return;
    }

    this.connectionState.is_connecting = true;
    this.isManualClose = false;

    try {
      // Resolve WebSocket URL
      this.url = await tenantResolver.resolveWebSocketUrl();

      // Get access token
      const accessToken = await tokenManager.getAccessToken();
      if (!accessToken) {
        throw new Error('No access token available');
      }

      // Get tenant info
      const tenantId = await tenantResolver.getTenantId();
      const tenantSlug = await tenantResolver.getTenantSlug();

      // Build connection URL with query params
      const queryParams = new URLSearchParams({ token: accessToken });
      if (tenantId) {
        queryParams.append('tenant_id', tenantId);
      } else if (tenantSlug) {
        queryParams.append('tenant_slug', tenantSlug);
      }

      const wsUrl = `${this.url}?${queryParams.toString()}`;

      console.log('[WebSocket] Connecting to:', this.url);

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('[WebSocket] Connected');
        this.connectionState.is_connected = true;
        this.connectionState.is_connecting = false;
        this.connectionState.reconnect_attempts = 0;
        this.reconnectAttempts = 0;
        this.connectionState.last_connected = Date.now();
        this.connectionState.error = undefined;

        this.startKeepalive();
        this.flushMessageQueue();

        this.emit('connection', { status: 'connected' });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('[WebSocket] Failed to parse message:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('[WebSocket] Closed:', event.code, event.reason);
        this.connectionState.is_connected = false;
        this.connectionState.is_connecting = false;
        this.stopKeepalive();

        // Handle different close codes
        if (event.code === 4001) {
          // Unauthorized
          this.connectionState.error = 'Unauthorized - Please re-authenticate';
          this.emit('error', { code: 4001, message: 'Unauthorized' });
          return; // Don't reconnect for auth errors
        }

        if (event.code === 4003) {
          // Missing tenant
          this.connectionState.error = 'Tenant context not found';
          this.emit('error', { code: 4003, message: 'Tenant context not found' });
          return; // Don't reconnect for tenant errors
        }

        // Reconnect if not manual close
        if (!this.isManualClose && this.reconnectAttempts < WS_CONFIG.MAX_RECONNECT_ATTEMPTS) {
          this.scheduleReconnect();
        } else if (this.reconnectAttempts >= WS_CONFIG.MAX_RECONNECT_ATTEMPTS) {
          this.connectionState.error = 'Max reconnection attempts reached';
          this.emit('error', { code: 'MAX_RECONNECT_ATTEMPTS', message: 'Max reconnection attempts reached' });
        }

        this.emit('disconnect', { code: event.code, reason: event.reason });
      };

      this.ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error);
        this.connectionState.error = 'WebSocket connection error';
        this.emit('error', { error, message: 'WebSocket connection error' });
      };
    } catch (error) {
      console.error('[WebSocket] Failed to connect:', error);
      this.connectionState.is_connecting = false;
      this.connectionState.error = error instanceof Error ? error.message : 'Connection failed';
      this.emit('error', { error, message: 'Failed to establish connection' });

      // Schedule reconnect
      if (!this.isManualClose) {
        this.scheduleReconnect();
      }
    }
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectAttempts++;
    this.connectionState.reconnect_attempts = this.reconnectAttempts;

    const delay = Math.min(
      WS_CONFIG.RECONNECT_DELAY * Math.pow(2, this.reconnectAttempts - 1) + Math.random() * 1000,
      WS_CONFIG.MAX_RECONNECT_DELAY
    );

    console.log(`[WebSocket] Reconnecting in ${Math.round(delay)}ms (attempt ${this.reconnectAttempts})`);

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  /**
   * Start keepalive ping/pong
   */
  private startKeepalive(): void {
    this.stopKeepalive();

    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({
          type: 'ping',
          timestamp: new Date().toISOString(),
        });
      }
    }, WS_CONFIG.PING_INTERVAL);
  }

  /**
   * Stop keepalive
   */
  private stopKeepalive(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = undefined;
    }
  }

  /**
   * Handle incoming messages
   */
  private handleMessage(data: any): void {
    const { type, ...rest } = data;

    // Handle pong response
    if (type === 'pong') {
      return;
    }

    // Handle error events
    if (type === 'error') {
      this.emit('error', rest);
      return;
    }

    // Call registered handlers
    const handlers = this.messageHandlers.get(type);
    if (handlers) {
      handlers.forEach((handler) => handler(rest));
    }

    // Emit generic message event
    this.emit('message', { type, ...rest });
  }

  /**
   * Send message
   */
  send(message: WebSocketMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message for when connection is established
      this.messageQueue.push(message);
    }
  }

  /**
   * Flush queued messages
   */
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      const message = this.messageQueue.shift();
      if (message) {
        this.ws.send(JSON.stringify(message));
      }
    }
  }

  /**
   * Register message handler
   */
  on(event: string, handler: (data: any) => void): void {
    if (!this.messageHandlers.has(event)) {
      this.messageHandlers.set(event, new Set());
    }
    this.messageHandlers.get(event)?.add(handler);
  }

  /**
   * Unregister message handler
   */
  off(event: string, handler: (data: any) => void): void {
    this.messageHandlers.get(event)?.delete(handler);
  }

  /**
   * Emit event to handlers
   */
  private emit(event: string, data: any): void {
    const handlers = this.messageHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  /**
   * Close connection
   */
  close(): void {
    this.isManualClose = true;
    this.stopKeepalive();

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = undefined;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.connectionState.is_connected = false;
    this.connectionState.is_connecting = false;
  }

  /**
   * Get connection state
   */
  getConnectionState(): WebSocketConnectionState {
    return { ...this.connectionState };
  }

  /**
   * Check if connected
   */
  get isConnected(): boolean {
    return this.connectionState.is_connected && this.ws?.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
export const webSocketClient = new WebSocketClient();

