import { describe, it, expect } from 'vitest';
import { testServer } from '../helpers/testUtils';

describe('API Basic Endpoints E2E', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await testServer()
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/status', () => {
    it('should return server status', async () => {
      const response = await testServer()
        .get('/api/status')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: expect.objectContaining({
          status: 'running',
          environment: expect.any(String),
          timestamp: expect.any(String),
          uptime: expect.any(Number)
        })
      });
    });
  });

  describe('POST /api/echo', () => {
    it('should echo back the request body', async () => {
      const payload = {
        message: 'Hello World',
        nested: {
          value: 123
        }
      };

      const response = await testServer()
        .post('/api/echo')
        .send(payload)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: {
          received: payload,
          timestamp: expect.any(String)
        }
      });
    });

    it('should handle empty body', async () => {
      const response = await testServer()
        .post('/api/echo')
        .send({})
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.received).toEqual({});
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await testServer()
        .get('/non-existent-route')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: expect.stringContaining('not found')
        }
      });
    });
  });
});
