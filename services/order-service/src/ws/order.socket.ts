import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

const clients = new Map<string, Set<WebSocket>>();

export function initWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '', 'http://localhost');
    const userId = url.searchParams.get('userId');
    if (!userId) {
      ws.close(4001, 'userId required');
      return;
    }

    if (!clients.has(userId)) clients.set(userId, new Set());
    clients.get(userId)!.add(ws);

    ws.on('close', () => {
      clients.get(userId)?.delete(ws);
    });

    ws.send(JSON.stringify({ type: 'connected', userId }));
  });
}

export function broadcastOrderUpdate(userId: string, order: unknown) {
  const userClients = clients.get(userId);
  if (!userClients) return;
  const message = JSON.stringify({ type: 'order_update', data: order });
  userClients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(message);
  });
}
