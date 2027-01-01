import { useState } from 'react';
import { Product } from '../types';

const formatINR = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);

const products: Product[] = [
  {
    id: 'moringa-powder',
    name: 'Moringa Powder',
    description: 'Premium organic moringa leaf powder, packed with vitamins, minerals, and antioxidants for overall wellness.',
    price: 899,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Superfood Powders',
    inStock: true,
    weight: '100g',
    benefits: ['Rich in vitamins A, C, and E', 'High in calcium and potassium', 'Natural antioxidant properties']
  },
  {
    id: 'jamun-seed-powder',
    name: 'Jamun Seed Powder',
    description: 'Traditional Ayurvedic remedy made from jamun seeds, known for blood sugar management and digestive health.',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Ayurvedic Powders',
    inStock: true,
    weight: '50g',
    benefits: ['Supports blood sugar control', 'Aids digestion', 'Rich in antioxidants']
  },
  {
    id: 'italian-olive-oil',
    name: 'Italian Extra Virgin Olive Oil',
    description: 'Premium cold-pressed extra virgin olive oil from Italy, perfect for cooking and dressings.',
    price: 1299,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop',
    category: 'Oils',
    inStock: true,
    weight: '500ml',
    benefits: ['Heart-healthy monounsaturated fats', 'Rich in antioxidants', 'Supports healthy cholesterol levels']
  },
  {
    id: 'protein-energy-bars',
    name: 'Protein Energy Bars',
    description: 'Nutritious energy bars made with natural ingredients, perfect for on-the-go nutrition.',
    price: 799,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Snacks',
    inStock: true,
    weight: '12 bars (360g)',
    benefits: ['High protein content', 'Natural energy boost', 'Gluten-free and vegan']
  },
  {
    id: 'mushroom-coffee',
    name: 'Mushroom Coffee Blend',
    description: 'Adaptogenic coffee blend with lion\'s mane, chaga, and reishi mushrooms for focus and immunity.',
    price: 1199,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop',
    category: 'Beverages',
    inStock: true,
    weight: '200g',
    benefits: ['Enhanced focus and clarity', 'Immune system support', 'Natural energy without jitters']
  },
  {
    id: 'matcha-powder',
    name: 'Premium Matcha Powder',
    description: 'High-quality ceremonial grade matcha powder, rich in antioxidants and perfect for traditional tea preparation.',
    price: 999,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Superfood Powders',
    inStock: true,
    weight: '30g',
    benefits: ['High in antioxidants', 'Contains L-theanine for calm focus', 'Rich in chlorophyll and vitamins']
  },
  {
    id: 'makhana',
    name: 'Roasted Makhana',
    description: 'Lightly roasted fox nuts (makhana), a nutritious superfood snack that\'s gluten-free and packed with nutrients.',
    price: 549,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Snacks',
    inStock: true,
    weight: '200g',
    benefits: ['High in protein and healthy fats', 'Gluten-free and low calorie', 'Rich in calcium and magnesium']
  },
  {
    id: 'mocha-strawberry',
    name: 'Strawberry Flavored Mocha',
    description: 'Delicious strawberry-flavored mocha mix, perfect for a healthy and tasty beverage.',
    price: 499,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Beverages',
    inStock: true,
    weight: '200g',
    benefits: ['Antioxidant-rich strawberries', 'Natural sweetness', 'Supports overall wellness']
  },
  {
    id: 'mocha-butterscotch',
    name: 'Butterscotch Flavored Mocha',
    description: 'Creamy butterscotch-flavored mocha mix for a comforting and nutritious drink.',
    price: 499,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Beverages',
    inStock: true,
    weight: '200g',
    benefits: ['Comforting flavor profile', 'Natural ingredients', 'Energy-boosting properties']
  },
  {
    id: 'mocha-caramel',
    name: 'Caramel Flavored Mocha',
    description: 'Indulgent caramel-flavored mocha mix that\'s both delicious and health-conscious.',
    price: 499,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Beverages',
    inStock: true,
    weight: '200g',
    benefits: ['Rich caramel flavor', 'Natural sweeteners', 'Nutrient-dense formula']
  },
  {
    id: 'mocha-matcha',
    name: 'Matcha Flavored Mocha',
    description: 'Green tea-infused mocha blend combining the benefits of matcha with rich chocolate notes.',
    price: 599,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
    category: 'Beverages',
    inStock: true,
    weight: '200g',
    benefits: ['Matcha antioxidants', 'Calming L-theanine', 'Sustained energy']
  }
];

export default function Shop() {
  const [cart, setCart] = useState<{[key: string]: number}>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const addToCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const getCartTotal = () => {
    return products.reduce((total, product) => {
      return total + product.price * (cart[product.id] || 0);
    }, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-600 mb-3">Made for Indian wellness</p>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Flamoca Superfoods Shop</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover premium superfoods, clean nutrition and everyday wellness essentials.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-purple-50 hover:text-purple-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Cart Summary */}
        {getTotalItems() > 0 && (
          <div className="mb-8 bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-purple-800 font-medium">
                Cart: {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''} • {formatINR(getCartTotal())}
              </span>
              <button className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors">
                View Cart
              </button>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map(product => (
            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <div className="relative h-64 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">Out of Stock</span>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-purple-600 font-medium">{product.category}</span>
                  <span className="text-lg font-bold text-gray-900">{formatINR(product.price)}</span>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{product.description}</p>
                
                {product.weight && (
                  <p className="text-sm text-gray-500 mb-4">Weight: {product.weight}</p>
                )}
                
                {product.benefits && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Key Benefits:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {product.benefits.slice(0, 3).map((benefit, index) => (
                        <li key={index} className="flex items-center">
                          <span className="w-1.5 h-1.5 bg-purple-600 rounded-full mr-2"></span>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <button
                  onClick={() => addToCart(product.id)}
                  disabled={!product.inStock}
                  className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
                    product.inStock
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}