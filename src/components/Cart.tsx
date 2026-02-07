import React from 'react';
import { Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  cartItems: CartItem[];
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  onContinueShopping: () => void;
  onCheckout: () => void;
}

const Cart: React.FC<CartProps> = ({
  cartItems,
  updateQuantity,
  removeFromCart,
  clearCart,
  getTotalPrice,
  onContinueShopping,
  onCheckout
}) => {
  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-20 bg-brand-500/10 rounded-3xl border-2 border-dashed border-brand-200">
          <div className="text-7xl mb-6">🛒</div>
          <h2 className="text-3xl font-bold text-brand-dark mb-2">Your cart is empty</h2>
          <p className="text-brand-900/60 mb-8 text-lg">Add some delicious sizzling items to get started!</p>
          <button
            onClick={onContinueShopping}
            className="bg-brand-dark text-brand-500 px-10 py-4 rounded-xl hover:bg-brand-900 transition-all duration-300 font-bold shadow-lg"
          >
            Explore Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <button
          onClick={onContinueShopping}
          className="flex items-center space-x-2 text-brand-dark/70 hover:text-brand-dark transition-colors duration-200 self-start font-bold"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline">Continue Ordering</span>
          <span className="sm:hidden">Back</span>
        </button>

        <div className="flex items-center justify-between sm:justify-center flex-1">
          <h1 className="text-2xl sm:text-4xl font-bold text-brand-dark">Your Order</h1>
          <button
            onClick={clearCart}
            className="text-brand-dark/50 hover:text-brand-dark transition-colors duration-200 text-sm sm:text-base font-bold underline underline-offset-4"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-brand-100 overflow-hidden mb-8">
        {cartItems.map((item, index) => (
          <div key={item.id} className={`p-4 sm:p-6 ${index !== cartItems.length - 1 ? 'border-b border-brand-100' : ''}`}>
            {/* Mobile Layout */}
            <div className="block sm:hidden">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 pr-3">
                  <h3 className="text-base font-noto font-medium text-black mb-1">{item.name}</h3>
                  {item.selectedVariation && (
                    <p className="text-xs text-gray-500 mb-1">Size: {item.selectedVariation.name}</p>
                  )}
                  {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                    <p className="text-xs text-gray-500 mb-1">
                      Add-ons: {item.selectedAddOns.map(addOn =>
                        addOn.quantity && addOn.quantity > 1
                          ? `${addOn.name} x${addOn.quantity}`
                          : addOn.name
                      ).join(', ')}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-1 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 bg-brand-500/20 rounded-xl p-1 border border-brand-500/30">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 hover:bg-brand-500 rounded-lg transition-colors duration-200"
                  >
                    <Minus className="h-3 w-3 text-brand-dark" />
                  </button>
                  <span className="font-black text-brand-dark min-w-[24px] text-center text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 hover:bg-brand-500 rounded-lg transition-colors duration-200"
                  >
                    <Plus className="h-3 w-3 text-brand-dark" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-sm text-gray-500">₱{item.totalPrice} each</p>
                  <p className="text-lg font-semibold text-black">₱{item.totalPrice * item.quantity}</p>
                </div>
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden sm:flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-noto font-medium text-black mb-1">{item.name}</h3>
                {item.selectedVariation && (
                  <p className="text-sm text-gray-500 mb-1">Size: {item.selectedVariation.name}</p>
                )}
                {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                  <p className="text-sm text-gray-500 mb-1">
                    Add-ons: {item.selectedAddOns.map(addOn =>
                      addOn.quantity && addOn.quantity > 1
                        ? `${addOn.name} x${addOn.quantity}`
                        : addOn.name
                    ).join(', ')}
                  </p>
                )}
                <p className="text-lg font-semibold text-black">₱{item.totalPrice} each</p>
              </div>

              <div className="flex items-center space-x-4 ml-4">
                <div className="flex items-center space-x-3 bg-brand-500/20 rounded-xl p-1 border border-brand-500/30">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-2 hover:bg-brand-500 rounded-lg transition-colors duration-200"
                  >
                    <Minus className="h-4 w-4 text-brand-dark" />
                  </button>
                  <span className="font-black text-brand-dark min-w-[32px] text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-2 hover:bg-brand-500 rounded-lg transition-colors duration-200"
                  >
                    <Plus className="h-4 w-4 text-brand-dark" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-lg font-semibold text-black">₱{item.totalPrice * item.quantity}</p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-brand-dark rounded-3xl shadow-xl p-8 transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex items-center justify-between text-3xl font-black text-brand-500 mb-8">
          <span>Total Score:</span>
          <span>₱{(getTotalPrice() || 0).toFixed(2)}</span>
        </div>

        <button
          onClick={onCheckout}
          className="w-full bg-brand-500 text-brand-dark py-5 rounded-2xl hover:bg-[#ffcd7a] transition-all duration-300 font-black text-xl shadow-lg active:scale-95"
        >
          Check out Now
        </button>
      </div>
    </div>
  );
};

export default Cart;