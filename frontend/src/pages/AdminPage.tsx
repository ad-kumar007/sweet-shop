import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Package, Loader2, X } from 'lucide-react';
import { sweetsApi } from '../services/api';
import type { Sweet, CreateSweetInput, UpdateSweetInput } from '../types';

const sweetSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().positive('Price must be positive'),
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative'),
});

type SweetFormData = z.infer<typeof sweetSchema>;

export default function AdminPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [restockId, setRestockId] = useState<string | null>(null);
  const [restockAmount, setRestockAmount] = useState('');

  const { data: sweets = [], isLoading } = useQuery({
    queryKey: ['sweets'],
    queryFn: sweetsApi.getAll,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SweetFormData>({
    resolver: zodResolver(sweetSchema),
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: CreateSweetInput) => sweetsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sweets'] });
      toast.success('Sweet created successfully!');
      closeModal();
    },
    onError: () => toast.error('Failed to create sweet'),
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSweetInput }) =>
      sweetsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sweets'] });
      toast.success('Sweet updated successfully!');
      closeModal();
    },
    onError: () => toast.error('Failed to update sweet'),
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: sweetsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sweets'] });
      toast.success('Sweet deleted successfully!');
    },
    onError: () => toast.error('Failed to delete sweet'),
  });

  // Restock mutation
  const restockMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      sweetsApi.restock(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sweets'] });
      toast.success('Stock updated successfully!');
      setRestockId(null);
      setRestockAmount('');
    },
    onError: () => toast.error('Failed to restock'),
  });

  const openCreateModal = () => {
    setEditingSweet(null);
    reset({ name: '', category: '', price: 0, quantity: 0 });
    setIsModalOpen(true);
  };

  const openEditModal = (sweet: Sweet) => {
    setEditingSweet(sweet);
    reset({
      name: sweet.name,
      category: sweet.category,
      price: sweet.price,
      quantity: sweet.quantity,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSweet(null);
    reset();
  };

  const onSubmit = (data: SweetFormData) => {
    if (editingSweet) {
      updateMutation.mutate({ id: editingSweet.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this sweet?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleRestock = (id: string) => {
    const quantity = parseInt(restockAmount);
    if (quantity > 0) {
      restockMutation.mutate({ id, quantity });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Panel</h1>
          <p className="text-gray-600">Manage your sweet inventory</p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary flex items-center space-x-2">
          <Plus className="h-5 w-5" />
          <span>Add Sweet</span>
        </button>
      </div>

      {/* Sweets Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sweet
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Restock
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sweets.map((sweet: Sweet) => (
              <tr key={sweet.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 bg-gradient-to-br from-orange-200 to-pink-200 rounded-lg flex items-center justify-center">
                      <Package className="h-5 w-5 text-orange-500" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{sweet.name}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-600 rounded-full">
                    {sweet.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${sweet.price.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`text-sm font-medium ${
                      sweet.quantity === 0 ? 'text-red-500' : 'text-green-600'
                    }`}
                  >
                    {sweet.quantity}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {restockId === sweet.id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="1"
                        value={restockAmount}
                        onChange={(e) => setRestockAmount(e.target.value)}
                        className="w-20 px-2 py-1 border rounded text-sm"
                        placeholder="Qty"
                      />
                      <button
                        onClick={() => handleRestock(sweet.id)}
                        className="text-green-600 hover:text-green-700"
                        disabled={restockMutation.isPending}
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => setRestockId(null)}
                        className="text-gray-400 hover:text-gray-500"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setRestockId(sweet.id)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      + Restock
                    </button>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => openEditModal(sweet)}
                    className="text-orange-600 hover:text-orange-700 mr-3"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(sweet.id)}
                    className="text-red-600 hover:text-red-700"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {sweets.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No sweets yet. Add your first sweet!</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editingSweet ? 'Edit Sweet' : 'Add New Sweet'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-500">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  placeholder="Gulab Jamun"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="label">Category</label>
                <input
                  type="text"
                  {...register('category')}
                  className={`input ${errors.category ? 'input-error' : ''}`}
                  placeholder="Indian"
                />
                {errors.category && (
                  <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('price')}
                    className={`input ${errors.price ? 'input-error' : ''}`}
                    placeholder="9.99"
                  />
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-500">{errors.price.message}</p>
                  )}
                </div>

                <div>
                  <label className="label">Quantity</label>
                  <input
                    type="number"
                    {...register('quantity')}
                    className={`input ${errors.quantity ? 'input-error' : ''}`}
                    placeholder="50"
                  />
                  {errors.quantity && (
                    <p className="mt-1 text-sm text-red-500">{errors.quantity.message}</p>
                  )}
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 btn btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1 btn btn-primary"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                  ) : editingSweet ? (
                    'Update'
                  ) : (
                    'Create'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
