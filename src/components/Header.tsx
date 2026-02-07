import React from 'react';
import { ShoppingCart, Package } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useCategories } from '../hooks/useCategories';

interface HeaderProps {
  cartItemsCount: number;
  onCartClick: () => void;
  onMenuClick: () => void;
  onOrderTrackingClick?: () => void;
  onCategoryClick?: (categoryId: string) => void;
  selectedCategory?: string;
}

const Header: React.FC<HeaderProps> = ({ cartItemsCount, onCartClick, onMenuClick, onOrderTrackingClick, onCategoryClick, selectedCategory }) => {
  const { siteSettings, loading } = useSiteSettings();
  const { categories, loading: categoriesLoading } = useCategories();

  return (
    <header className="sticky top-0 z-50 bg-brand-500 backdrop-blur-sm border-b border-brand-600 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={onMenuClick}
            className="flex items-center space-x-2 text-brand-dark hover:opacity-80 transition-opacity duration-200"
          >
            {loading ? (
              <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
            ) : (
              <img
                src={siteSettings?.site_logo || "/logo.jpg"}
                alt={siteSettings?.site_name || "Beracah Cafe"}
                className="w-10 h-10 rounded-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/logo.jpg";
                }}
              />
            )}
            <h1 className="text-2xl font-humanist font-bold tracking-tight">
              {loading ? (
                <div className="w-24 h-6 bg-gray-200 rounded animate-pulse" />
              ) : (
                siteSettings?.site_name || "Beracah Cafe"
              )}
            </h1>
          </button>

          <div className="flex items-center space-x-2">
            {/*<button
              onClick={onOrderTrackingClick}
              className="flex items-center gap-2 px-3 py-2 text-brand-dark hover:bg-brand-600/20 rounded-lg transition-all duration-200 text-sm font-semibold"
            >
              <Package className="h-5 w-5" />
              <span className="hidden sm:inline text-brand-dark">Track Order</span>
            </button>*/}
            <button
              onClick={onCartClick}
              className="relative p-2 text-brand-dark hover:bg-brand-600/20 rounded-full transition-all duration-200"
            >
              <ShoppingCart className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-dark text-brand-500 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce-gentle shadow-sm">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Category Navigation */}
        <div className="hidden md:block border-t border-gray-100 py-2">
          <nav className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {categoriesLoading ? (
              <div className="flex space-x-8">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <>
                <button
                  onClick={() => onCategoryClick?.('all')}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-200 whitespace-nowrap border-2 ${selectedCategory === 'all' || !selectedCategory
                    ? 'bg-brand-dark text-brand-500 border-brand-dark shadow-sm'
                    : 'bg-brand-500/50 text-brand-dark border-brand-600 hover:bg-brand-400'
                    }`}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => onCategoryClick?.(category.id)}
                    className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-200 whitespace-nowrap border-2 ${selectedCategory === category.id
                      ? 'bg-brand-dark text-brand-500 border-brand-dark shadow-sm'
                      : 'bg-brand-500/50 text-brand-dark border-brand-600 hover:bg-brand-400'
                      }`}
                  >
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                  </button>
                ))}
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;