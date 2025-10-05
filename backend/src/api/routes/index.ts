import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /api/status
 * Endpoint de status del servidor
 */
router.get('/status', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'running',
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }
  });
});

/**
 * POST /api/echo
 * Echo endpoint para testing
 */
router.post('/echo', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      received: req.body,
      timestamp: new Date().toISOString()
    }
  });
});

export default router;
