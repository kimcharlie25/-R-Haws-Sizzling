import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface FloatingCartButtonProps {
  itemCount: number;
  onCartClick: () => void;
}

const FloatingCartButton: React.FC<FloatingCartButtonProps> = ({ itemCount, onCartClick }) => {
  if (itemCount === 0) return null;

  return (
    <button
      onClick={onCartClick}
      className="fixed bottom-6 right-6 bg-brand-dark text-brand-500 p-5 rounded-full shadow-2xl hover:bg-brand-900 transition-all duration-300 transform hover:scale-110 z-40 md:hidden active:scale-95 border-2 border-brand-500/20"
    >
      <div className="relative">
        <ShoppingCart className="h-7 w-7" />
        <span className="absolute -top-3 -right-3 bg-brand-500 text-brand-dark text-xs rounded-full h-6 w-6 flex items-center justify-center font-black shadow-md">
          {itemCount}
        </span>
      </div>
    </button>
  );
};

export default FloatingCartButton;