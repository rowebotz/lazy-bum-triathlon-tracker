import { Hono } from "hono";
import type { Env } from './core-utils';
import { triathlonRoutes } from "./triathlon-routes";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  triathlonRoutes(app);
  app.get('/api/test', (c) => c.json({ 
    success: true, 
    data: { name: 'Lazy Bum Triathlon API', status: 'ready' }
  }));
}