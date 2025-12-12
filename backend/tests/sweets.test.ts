import request from 'supertest';
import app from '../src/app';
import { createTestUser, createTestSweet, generateTestToken } from './helpers';
import { prisma } from './setup';

describe('Sweets API', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    const { user: admin } = await createTestUser({ role: 'ADMIN', email: 'admin@test.com' });
    const { user } = await createTestUser({ role: 'USER', email: 'user@test.com' });
    adminToken = generateTestToken(admin);
    userToken = generateTestToken(user);
  });

  describe('POST /api/sweets (Create Sweet - ADMIN only)', () => {
    it('should create a sweet when admin', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Gulab Jamun',
          category: 'Indian',
          price: 5.99,
          quantity: 50,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Gulab Jamun');
      expect(response.body.category).toBe('Indian');
      expect(response.body.price).toBe(5.99);
      expect(response.body.quantity).toBe(50);
    });

    it('should return 403 when user tries to create sweet', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Gulab Jamun',
          category: 'Indian',
          price: 5.99,
          quantity: 50,
        });

      expect(response.status).toBe(403);
    });

    it('should return 400 for invalid data', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: '',
          category: 'Indian',
          price: -5,
          quantity: 50,
        });

      expect(response.status).toBe(400);
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Gulab Jamun',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/sweets (List Sweets)', () => {
    it('should list all sweets', async () => {
      await createTestSweet({ name: 'Sweet 1' });
      await createTestSweet({ name: 'Sweet 2' });

      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });

    it('should return empty array when no sweets exist', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/sweets/search (Search Sweets)', () => {
    beforeEach(async () => {
      await createTestSweet({ name: 'Gulab Jamun', category: 'Indian', price: 5.99 });
      await createTestSweet({ name: 'Rasgulla', category: 'Indian', price: 4.99 });
      await createTestSweet({ name: 'Chocolate Truffle', category: 'Chocolate', price: 8.99 });
      await createTestSweet({ name: 'Dark Chocolate', category: 'Chocolate', price: 6.99 });
    });

    it('should search by name', async () => {
      const response = await request(app)
        .get('/api/sweets/search?name=gulab')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Gulab Jamun');
    });

    it('should search by category', async () => {
      const response = await request(app)
        .get('/api/sweets/search?category=chocolate')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
    });

    it('should filter by min price', async () => {
      const response = await request(app)
        .get('/api/sweets/search?minPrice=6')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      response.body.forEach((sweet: { price: number }) => {
        expect(sweet.price).toBeGreaterThanOrEqual(6);
      });
    });

    it('should filter by max price', async () => {
      const response = await request(app)
        .get('/api/sweets/search?maxPrice=5.99')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      response.body.forEach((sweet: { price: number }) => {
        expect(sweet.price).toBeLessThanOrEqual(5.99);
      });
    });

    it('should filter by price range', async () => {
      const response = await request(app)
        .get('/api/sweets/search?minPrice=5&maxPrice=7')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
    });

    it('should combine multiple filters', async () => {
      const response = await request(app)
        .get('/api/sweets/search?category=chocolate&minPrice=7')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Chocolate Truffle');
    });

    it('should return empty array when no matches', async () => {
      const response = await request(app)
        .get('/api/sweets/search?name=nonexistent')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe('PUT /api/sweets/:id (Update Sweet - ADMIN only)', () => {
    it('should update a sweet when admin', async () => {
      const sweet = await createTestSweet({ name: 'Original Name' });

      const response = await request(app)
        .put(`/api/sweets/${sweet.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Name',
          price: 12.99,
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated Name');
      expect(response.body.price).toBe(12.99);
    });

    it('should return 403 when user tries to update', async () => {
      const sweet = await createTestSweet();

      const response = await request(app)
        .put(`/api/sweets/${sweet.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Updated Name',
        });

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .put('/api/sweets/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Name',
        });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/sweets/:id (Delete Sweet - ADMIN only)', () => {
    it('should delete a sweet when admin', async () => {
      const sweet = await createTestSweet();

      const response = await request(app)
        .delete(`/api/sweets/${sweet.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(204);

      // Verify deletion
      const deleted = await prisma.sweet.findUnique({ where: { id: sweet.id } });
      expect(deleted).toBeNull();
    });

    it('should return 403 when user tries to delete', async () => {
      const sweet = await createTestSweet();

      const response = await request(app)
        .delete(`/api/sweets/${sweet.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .delete('/api/sweets/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });
});
