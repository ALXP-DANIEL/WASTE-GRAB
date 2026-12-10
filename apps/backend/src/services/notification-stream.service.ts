import type { Response } from "express";

type NotificationStreamClient = {
  write: (event: string, data?: unknown) => void;
  close: () => void;
};

const clientsByUserId = new Map<string, Set<NotificationStreamClient>>();

export function registerNotificationStream(userId: string, res: Response): () => void {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const heartbeat = setInterval(() => {
    res.write(": ping\n\n");
  }, 25000);

  let serverlessTimer: ReturnType<typeof setTimeout> | undefined;

  const client: NotificationStreamClient = {
    write: (event, data = {}) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    },
    close: () => {
      clearInterval(heartbeat);
      if (serverlessTimer) {
        clearTimeout(serverlessTimer);
      }
      res.end();
    },
  };

  let clients = clientsByUserId.get(userId);
  if (!clients) {
    clients = new Set<NotificationStreamClient>();
    clientsByUserId.set(userId, clients);
  }

  clients.add(client);
  if (process.env.VERCEL === "1") {
    res.write("retry: 5000\n\n");
    serverlessTimer = setTimeout(() => {
      client.close();
    }, 20000);
  }
  client.write("ready");

  return () => {
    clearInterval(heartbeat);
    if (serverlessTimer) {
      clearTimeout(serverlessTimer);
    }
    clients?.delete(client);
    if (clients?.size === 0) {
      clientsByUserId.delete(userId);
    }
  };
}

export function emitNotificationEvent(userId: string): void {
  const clients = clientsByUserId.get(userId);
  if (!clients) {
    return;
  }

  for (const client of clients) {
    client.write("notification");
  }
}

export function emitPickupUpdateEvent(userId: string, pickupId: string): void {
  const clients = clientsByUserId.get(userId);
  if (!clients) {
    return;
  }

  for (const client of clients) {
    client.write("pickup-update", { pickupId });
  }
}
