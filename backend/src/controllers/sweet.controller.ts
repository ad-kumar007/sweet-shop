import { Request, Response, NextFunction } from 'express';
import { sweetService } from '../services/sweet.service';
import {
  createSweetSchema,
  updateSweetSchema,
  searchSweetSchema,
  purchaseSchema,
  restockSchema,
} from '../validators/sweet.validator';

export const createSweet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createSweetSchema.parse(req.body);
    const sweet = await sweetService.create(data);
    res.status(201).json(sweet);
  } catch (error) {
    next(error);
  }
};

export const listSweets = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const sweets = await sweetService.findAll();
    res.status(200).json(sweets);
  } catch (error) {
    next(error);
  }
};

export const searchSweets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = searchSweetSchema.parse(req.query);
    const sweets = await sweetService.search(filters);
    res.status(200).json(sweets);
  } catch (error) {
    next(error);
  }
};

export const updateSweet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = updateSweetSchema.parse(req.body);
    const sweet = await sweetService.update(id, data);
    res.status(200).json(sweet);
  } catch (error) {
    next(error);
  }
};

export const deleteSweet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await sweetService.delete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const purchaseSweet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { quantity } = purchaseSchema.parse(req.body);
    const sweet = await sweetService.purchase(id, quantity);
    res.status(200).json(sweet);
  } catch (error) {
    next(error);
  }
};

export const restockSweet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { quantity } = restockSchema.parse(req.body);
    const sweet = await sweetService.restock(id, quantity);
    res.status(200).json(sweet);
  } catch (error) {
    next(error);
  }
};
