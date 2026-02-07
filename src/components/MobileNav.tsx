import React from 'react';
import { useCategories } from '../hooks/useCategories';

interface MobileNavProps {
  activeCategory: string;
  onCategoryClick: (categoryId: string) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ activeCategory, onCategoryClick }) => {
  const { categories } = useCategories();

  return (
    <div className="sticky top-16 z-40 bg-brand-500 backdrop-blur-md border-b border-brand-600 md:hidden shadow-md">
      <div className="flex overflow-x-auto scrollbar-hide px-4 py-3">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryClick(category.id)}
            className={`flex-shrink-0 flex items-center space-x-2 px-5 py-2.5 rounded-full mr-3 transition-all duration-300 border-2 ${activeCategory === category.id
                ? 'bg-brand-dark text-brand-500 border-brand-dark shadow-lg scale-105'
                : 'bg-brand-500/50 text-brand-dark border-brand-600'
              }`}
          >
            <span className="text-xl">{category.icon}</span>
            <span className="text-sm font-bold whitespace-nowrap">{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileNav;