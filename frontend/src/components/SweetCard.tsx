import { ShoppingCart, Package } from 'lucide-react';
import type { Sweet } from '../types';

interface SweetCardProps {
  sweet: Sweet;
  onPurchase: (id: string) => void;
  isPurchasing?: boolean;
}

export default function SweetCard({ sweet, onPurchase, isPurchasing }: SweetCardProps) {
  const isOutOfStock = sweet.quantity === 0;

  return (
    <div className="card hover:shadow-xl transition-shadow duration-300">
      {/* Image placeholder with gradient */}
      <div className="h-40 bg-gradient-to-br from-orange-200 via-pink-200 to-purple-200 flex items-center justify-center">
        <Package className="h-16 w-16 text-white/80" />
      </div>

      <div className="p-4">
        {/* Category badge */}
        <span className="inline-block px-2 py-1 text-xs font-medium bg-orange-100 text-orange-600 rounded-full mb-2">
          {sweet.category}
        </span>

        {/* Name */}
        <h3 className="text-lg font-semibold text-gray-800 mb-1">{sweet.name}</h3>

        {/* Price and Stock */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-2xl font-bold text-orange-500">
            ${sweet.price.toFixed(2)}
          </span>
          <span
            className={`text-sm font-medium ${
              isOutOfStock ? 'text-red-500' : 'text-green-600'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : `${sweet.quantity} in stock`}
          </span>
        </div>

        {/* Purchase Button */}
        <button
          onClick={() => onPurchase(sweet.id)}
          disabled={isOutOfStock || isPurchasing}
          className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'btn-primary'
          }`}
        >
          <ShoppingCart className="h-5 w-5" />
          <span>{isPurchasing ? 'Purchasing...' : 'Purchase'}</span>
        </button>
      </div>
    </div>
  );
}
