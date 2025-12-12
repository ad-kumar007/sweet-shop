import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
  createSweet,
  listSweets,
  searchSweets,
  updateSweet,
  deleteSweet,
  purchaseSweet,
  restockSweet,
} from '../controllers/sweet.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List and search - any authenticated user
router.get('/', listSweets);
router.get('/search', searchSweets);

// CRUD operations - ADMIN only
router.post('/', authorize('ADMIN'), createSweet);
router.put('/:id', authorize('ADMIN'), updateSweet);
router.delete('/:id', authorize('ADMIN'), deleteSweet);

// Inventory operations
router.post('/:id/purchase', purchaseSweet); // Any authenticated user
router.post('/:id/restock', authorize('ADMIN'), restockSweet); // ADMIN only

export default router;
