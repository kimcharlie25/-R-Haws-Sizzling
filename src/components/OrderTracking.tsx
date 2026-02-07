import React, { useState } from 'react';
import { ArrowLeft, Clock, CheckCircle, XCircle, RefreshCw, Package, MapPin, Phone, User, Calendar, DollarSign, FileText, Search, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { OrderWithItems } from '../hooks/useOrders';

interface OrderTrackingProps {
  onBack: () => void;
}

const OrderTracking: React.FC<OrderTrackingProps> = ({ onBack }) => {
  const [searchType, setSearchType] = useState<'orderId' | 'phone'>('orderId');
  const [searchValue, setSearchValue] = useState('');
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-brand-500/10 text-brand-dark border-brand-500/30';
      case 'confirmed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'preparing':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'ready':
        return 'bg-brand-500 text-brand-dark border-brand-600';
      case 'completed':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      case 'cancelled':
        return 'bg-brand-dark text-brand-500 border-brand-dark';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="h-5 w-5" />;
      case 'confirmed':
        return <CheckCircle className="h-5 w-5" />;
      case 'preparing':
        return <RefreshCw className="h-5 w-5" />;
      case 'ready':
        return <Package className="h-5 w-5" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'Your order is pending confirmation.';
      case 'confirmed':
        return 'Your order has been confirmed!';
      case 'preparing':
        return 'Your order is being prepared.';
      case 'ready':
        return 'Your order is ready for pickup/delivery!';
      case 'completed':
        return 'Your order has been completed. Thank you!';
      case 'cancelled':
        return 'Your order has been cancelled.';
      default:
        return 'Processing your order...';
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatServiceType = (serviceType: string) => {
    return serviceType.charAt(0).toUpperCase() + serviceType.slice(1).replace('-', ' ');
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchValue.trim()) {
      setError('Please enter a search value');
      return;
    }

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      if (searchType === 'orderId') {
        // Search by order ID using database function for UUID text matching
        const { data: orderData, error: orderError } = await supabase
          .rpc('search_order_by_id', { search_term: searchValue.trim() });

        if (orderError) {
          // Fallback to client-side filtering if function doesn't exist yet
          console.warn('Database function not found, using fallback method:', orderError);
          const { data, error: fetchError } = await supabase
            .from('orders')
            .select(`
              *,
              order_items (*)
            `)
            .order('created_at', { ascending: false })
            .limit(100);

          if (fetchError) throw fetchError;

          const searchValueUpper = searchValue.trim().toUpperCase();
          const matchingOrder = data?.find(order =>
            order.id.slice(-8).toUpperCase().includes(searchValueUpper) ||
            order.id.toUpperCase().includes(searchValueUpper)
          );

          if (matchingOrder) {
            setOrder(matchingOrder as OrderWithItems);
          } else {
            setError('No order found with this ID');
          }
        } else if (orderData && orderData.length > 0) {
          // Fetch order items separately
          const { data: items, error: itemsError } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', orderData[0].id);

          if (itemsError) throw itemsError;

          setOrder({
            ...orderData[0],
            order_items: items || []
          } as OrderWithItems);
        } else {
          setError('No order found with this ID');
        }
      } else {
        // Search by phone number
        const { data, error: fetchError } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (*)
          `)
          .eq('contact_number', searchValue.trim())
          .order('created_at', { ascending: false })
          .limit(1);

        if (fetchError) throw fetchError;

        if (data && data.length > 0) {
          setOrder(data[0] as OrderWithItems);
        } else {
          setError('No order found with this phone number');
        }
      }
    } catch (err) {
      console.error('Error searching for order:', err);
      setError('Failed to search for order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchValue('');
    setOrder(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-brand-50">
      {/* Header */}
      <div className="bg-brand-500 shadow-md border-b border-brand-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="flex items-center space-x-2 text-brand-dark hover:bg-brand-dark/10 p-2 rounded-xl transition-all duration-200 font-bold"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back</span>
              </button>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">Track Sizzle</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-3xl shadow-sm p-8 mb-8 border border-brand-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-brand-500/20 rounded-2xl">
              <Search className="h-6 w-6 text-brand-dark" />
            </div>
            <h2 className="text-2xl font-black text-brand-dark italic tracking-tight">Search Order</h2>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            {/* Search Type Toggle */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSearchType('orderId')}
                className={`flex-1 px-4 py-3 rounded-2xl border-2 transition-all duration-300 font-black uppercase text-xs tracking-widest ${searchType === 'orderId'
                    ? 'border-brand-dark bg-brand-dark text-brand-500 shadow-lg'
                    : 'border-brand-100 bg-brand-50 text-brand-dark/40 hover:border-brand-500'
                  }`}
              >
                Order ID
              </button>
              <button
                type="button"
                onClick={() => setSearchType('phone')}
                className={`flex-1 px-4 py-3 rounded-2xl border-2 transition-all duration-300 font-black uppercase text-xs tracking-widest ${searchType === 'phone'
                    ? 'border-brand-dark bg-brand-dark text-brand-500 shadow-lg'
                    : 'border-brand-100 bg-brand-50 text-brand-dark/40 hover:border-brand-500'
                  }`}
              >
                Phone
              </button>
            </div>

            {/* Search Input */}
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type={searchType === 'phone' ? 'tel' : 'text'}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={searchType === 'orderId' ? 'ABC12345...' : '09XXXXXXXXX'}
                className="flex-1 px-5 py-4 bg-brand-50 border-2 border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-bold text-lg"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-10 py-4 bg-brand-dark text-brand-500 rounded-2xl hover:bg-brand-900 transition-all disabled:bg-brand-100 disabled:text-brand-dark/20 font-black text-lg shadow-xl active:scale-95"
              >
                {loading ? '...' : 'FIND ORDER'}
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Order Details */}
        {order && (
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Order Status</h2>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  <span className="font-medium capitalize">{order.status}</span>
                </div>
              </div>
              <p className="text-gray-600">{getStatusMessage(order.status)}</p>
            </div>

            {/* Order Information */}
            <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
              <h3 className="text-2xl font-black text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block italic">Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-brand-500/20 rounded-2xl">
                    <Package className="h-6 w-6 text-brand-dark" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-brand-dark/40 uppercase tracking-widest">Order ID</p>
                    <p className="font-black text-brand-dark text-lg">#{order.id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-brand-500/20 rounded-2xl">
                    <Calendar className="h-6 w-6 text-brand-dark" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-brand-dark/40 uppercase tracking-widest">Placed On</p>
                    <p className="font-bold text-brand-dark">{formatDateTime(order.created_at)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-brand-500/20 rounded-2xl">
                    <User className="h-6 w-6 text-brand-dark" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-brand-dark/40 uppercase tracking-widest">Customer</p>
                    <p className="font-bold text-brand-dark">{order.customer_name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-brand-500/20 rounded-2xl">
                    <DollarSign className="h-6 w-6 text-brand-dark" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-brand-dark/40 uppercase tracking-widest">Total Sizzle</p>
                    <p className="font-black text-brand-dark text-2xl">₱{order.total.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {order.address && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-1">Delivery Address</p>
                  <p className="text-gray-900">{order.address}</p>
                </div>
              )}

              {order.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-1">Special Instructions</p>
                  <p className="text-gray-900">{order.notes}</p>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
              <h3 className="text-2xl font-black text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block italic">Items</h3>
              <div className="space-y-4">
                {order.order_items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-5 bg-brand-50 rounded-2xl border border-brand-100/50">
                    <div className="flex-1">
                      <p className="text-lg font-black text-brand-dark">{item.name}</p>
                      {item.variation && (
                        <p className="text-xs font-bold text-brand-dark/50">SIZE: {item.variation.name}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-brand-dark/40">₱{item.unit_price.toFixed(2)} x {item.quantity}</p>
                      <p className="text-xl font-black text-brand-700">₱{item.subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search Again Button */}
            <div className="text-center pt-8">
              <button
                onClick={handleClearSearch}
                className="px-10 py-4 bg-brand-dark text-brand-500 rounded-2xl hover:bg-brand-900 transition-all font-black text-lg shadow-xl active:scale-95"
              >
                TRACK ANOTHER ORDER
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;

