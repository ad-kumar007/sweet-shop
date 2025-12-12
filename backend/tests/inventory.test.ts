import request from 'supertest';
import app from '../src/app';
import { createTestUser, createTestSweet, generateTestToken } from './helpers';
import { prisma } from './setup';

describe('Inventory API', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    const { user: admin } = await createTestUser({ role: 'ADMIN', email: 'admin@test.com' });
    const { user } = await createTestUser({ role: 'USER', email: 'user@test.com' });
    adminToken = generateTestToken(admin);
    userToken = generateTestToken(user);
  });

  describe('POST /api/sweets/:id/purchase (Purchase Sweet)', () => {
    it('should decrease quantity when purchasing', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 2 });

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(8);
    });

    it('should default to quantity 1 if not specified', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(9);
    });

    it('should allow admin to purchase', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 3 });

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(7);
    });

    it('should return 400 when purchasing more than available', async () => {
      const sweet = await createTestSweet({ quantity: 5 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 10 });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Insufficient stock');
    });

    it('should return 400 when quantity is 0', async () => {
      const sweet = await createTestSweet({ quantity: 0 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Insufficient stock');
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/sweets/non-existent-id/purchase')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 });

      expect(response.status).toBe(404);
    });

    it('should return 400 for invalid quantity', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: -1 });

      expect(response.status).toBe(400);
    });

    it('should handle concurrent purchases correctly', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      // Make 5 concurrent purchases of 2 each
      const purchases = Array(5).fill(null).map(() =>
        request(app)
          .post(`/api/sweets/${sweet.id}/purchase`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ quantity: 2 })
      );

      const results = await Promise.all(purchases);
      
      // All should succeed
      results.forEach(res => {
        expect(res.status).toBe(200);
      });

      // Final quantity should be 0
      const updatedSweet = await prisma.sweet.findUnique({ where: { id: sweet.id } });
      expect(updatedSweet?.quantity).toBe(0);
    });
  });

  describe('POST /api/sweets/:id/restock (Restock Sweet - ADMIN only)', () => {
    it('should increase quantity when restocking', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 20 });

      expect(response.status).toBe(200);
      expect(response.body.quantity).toBe(30);
    });

    it('should return 403 when user tries to restock', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 20 });

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/sweets/non-existent-id/restock')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 20 });

      expect(response.status).toBe(404);
    });

    it('should return 400 for invalid quantity', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 0 });

      expect(response.status).toBe(400);
    });

    it('should return 400 for negative quantity', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: -5 });

      expect(response.status).toBe(400);
    });

    it('should return 400 when quantity is missing', async () => {
      const sweet = await createTestSweet({ quantity: 10 });

      const response = await request(app)
        .post(`/api/sweets/${sweet.id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(response.status).toBe(400);
    });
  });
});
