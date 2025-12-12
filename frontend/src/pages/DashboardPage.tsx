import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Package, Loader2 } from 'lucide-react';
import { sweetsApi } from '../services/api';
import SweetCard from '../components/SweetCard';
import SearchFilters from '../components/SearchFilters';
import type { SearchFilters as SearchFiltersType, Sweet } from '../types';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<SearchFiltersType>({});
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  // Fetch sweets
  const { data: sweets = [], isLoading, error } = useQuery({
    queryKey: ['sweets', filters],
    queryFn: () => {
      const hasFilters = filters.name || filters.category || filters.minPrice !== undefined || filters.maxPrice !== undefined;
      return hasFilters ? sweetsApi.search(filters) : sweetsApi.getAll();
    },
  });

  // Get unique categories for filter dropdown
  const categories = useMemo(() => {
    const cats = new Set(sweets.map((s: Sweet) => s.category));
    return Array.from(cats).sort();
  }, [sweets]);

  // Purchase mutation
  const purchaseMutation = useMutation({
    mutationFn: (id: string) => sweetsApi.purchase(id, 1),
    onMutate: (id) => {
      setPurchasingId(id);
    },
    onSuccess: (updatedSweet) => {
      queryClient.invalidateQueries({ queryKey: ['sweets'] });
      toast.success(`Purchased ${updatedSweet.name}!`);
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      const message = error.response?.data?.message || 'Purchase failed';
      toast.error(message);
    },
    onSettled: () => {
      setPurchasingId(null);
    },
  });

  const handlePurchase = (id: string) => {
    purchaseMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load sweets. Please try again.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Sweet Shop</h1>
        <p className="text-gray-600">Browse and purchase delicious sweets</p>
      </div>

      {/* Search and Filters */}
      <SearchFilters
        filters={filters}
        onFilterChange={setFilters}
        categories={categories}
      />

      {/* Sweets Grid */}
      {sweets.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No sweets found</p>
          <p className="text-gray-400">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sweets.map((sweet: Sweet) => (
            <SweetCard
              key={sweet.id}
              sweet={sweet}
              onPurchase={handlePurchase}
              isPurchasing={purchasingId === sweet.id}
            />
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-md">
          <p className="text-gray-500 text-sm">Total Sweets</p>
          <p className="text-2xl font-bold text-gray-800">{sweets.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-md">
          <p className="text-gray-500 text-sm">Categories</p>
          <p className="text-2xl font-bold text-gray-800">{categories.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-md">
          <p className="text-gray-500 text-sm">In Stock</p>
          <p className="text-2xl font-bold text-green-600">
            {sweets.filter((s: Sweet) => s.quantity > 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
