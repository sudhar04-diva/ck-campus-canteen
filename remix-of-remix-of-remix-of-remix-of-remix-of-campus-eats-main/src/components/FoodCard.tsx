import React from 'react';
import { useApp } from '@/context/AppContext';
import { MenuItem } from '@/types';
import { Plus, Minus, ShoppingCart, Leaf } from 'lucide-react';

interface FoodCardProps {
  item: MenuItem;
  categoryAvailable: boolean;
}

export default function FoodCard({ item, categoryAvailable }: FoodCardProps) {
  const { cart, addToCart, updateQuantity } = useApp();
  const cartItem = cart.find(c => c.item.id === item.id);
  const qty = cartItem?.quantity ?? 0;

  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden flex gap-3 p-3 transition-all duration-200 hover:shadow-md">
      {/* Image */}
      <div className="relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className={`w-full h-full object-cover ${!categoryAvailable ? 'grayscale opacity-60' : ''}`}
        />
        {/* Veg/Non-veg indicator */}
        <div className={`absolute top-1 left-1 w-4 h-4 rounded flex items-center justify-center border ${
          item.isVeg ? 'border-emerald-500 bg-white' : 'border-red-500 bg-white'
        }`}>
          <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-red-500'}`} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-foreground text-sm leading-tight truncate">{item.name}</h3>
            <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2 leading-relaxed">{item.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex flex-col">
            <span className="font-bold text-primary text-base">₹{item.price}</span>
            {!categoryAvailable ? (
              <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full mt-1">
                Unavailable
              </span>
            ) : (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full mt-1 badge-available">
                ● Available
              </span>
            )}
          </div>

          {/* Add/Qty Controls */}
          {categoryAvailable && (
            qty === 0 ? (
              <button
                onClick={() => addToCart(item)}
                className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-white rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Add
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-primary rounded-xl overflow-hidden shadow-sm">
                <button
                  onClick={() => updateQuantity(item.id, qty - 1)}
                  className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-white font-bold text-sm min-w-[16px] text-center">{qty}</span>
                <button
                  onClick={() => updateQuantity(item.id, qty + 1)}
                  className="w-7 h-7 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
