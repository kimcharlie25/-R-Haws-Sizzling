import React, { useState } from 'react';
import { ArrowLeft, Clock, Upload, X, Check, Loader2 } from 'lucide-react';
import { CartItem, PaymentMethod, ServiceType } from '../types';
import { usePaymentMethods } from '../hooks/usePaymentMethods';
import { useOrders } from '../hooks/useOrders';
import { uploadReceiptToCloudinary, compressImage } from '../lib/cloudinary';

interface CheckoutProps {
  cartItems: CartItem[];
  totalPrice: number;
  onBack: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ cartItems, totalPrice, onBack }) => {
  const { paymentMethods } = usePaymentMethods();
  const { createOrder, creating, error } = useOrders();
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('dine-in');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pickupTime, setPickupTime] = useState('5-10');
  const [customTime, setCustomTime] = useState('');
  // Dine-in specific state
  const [partySize, setPartySize] = useState(1);
  const [dineInTime, setDineInTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [referenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [uiNotice, setUiNotice] = useState<string | null>(null);
  // Receipt upload state
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'compressing' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const copyOrderDetails = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setReceiptFile(file);
    setReceiptUrl(null);
    setUploadError(null);
    setUploadStatus('compressing');

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    try {
      // 1. Compress
      const compressedFile = await compressImage(file, 1200, 0.8);

      // 2. Upload
      setUploadStatus('uploading');
      setUploadingReceipt(true);
      const url = await uploadReceiptToCloudinary(compressedFile);

      setReceiptUrl(url);
      setUploadStatus('success');
    } catch (err) {
      console.error('Upload flow error:', err);
      setUploadStatus('error');
      setUploadError(err instanceof Error ? err.message : 'Failed to process receipt');
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleRetryUpload = () => {
    if (receiptFile) {
      // Simulate a change event or just call the logic
      const fakeEvent = { target: { files: [receiptFile] } } as any;
      handleReceiptFileChange(fakeEvent);
    }
  };


  const handleRemoveReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    setReceiptUrl(null);
    setUploadStatus('idle');
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // Set default payment method when payment methods are loaded
  React.useEffect(() => {
    if (paymentMethods.length > 0 && !paymentMethod) {
      setPaymentMethod(paymentMethods[0].id as PaymentMethod);
    }
  }, [paymentMethods, paymentMethod]);

  const selectedPaymentMethod = paymentMethods.find(method => method.id === paymentMethod);

  const handleProceedToPayment = () => {
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    let uploadedReceiptUrl = receiptUrl;

    // If upload failed previously or is still in progress, wait or try one last time
    if (receiptFile && !receiptUrl && !uploadingReceipt) {
      try {
        setUploadingReceipt(true);
        setUiNotice('Attempting final receipt upload...');
        const compressedFile = await compressImage(receiptFile, 1200, 0.8);
        uploadedReceiptUrl = await uploadReceiptToCloudinary(compressedFile);
        setReceiptUrl(uploadedReceiptUrl);
      } catch (err) {
        // We allow order placement even if receipt fails at the very end,
        // but we notify the user.
        console.error('Final upload attempt failed:', err);
      } finally {
        setUploadingReceipt(false);
      }
    } else if (uploadingReceipt) {
      setUiNotice('Still uploading receipt... please wait.');
      // Wait for existing upload to finish (crude wait)
      let attempts = 0;
      while (uploadingReceipt && attempts < 10) {
        await new Promise(r => setTimeout(r, 1000));
        attempts++;
      }
    }

    // Persist order to database
    let orderId: string;
    try {
      const mergedNotes = landmark ? `${notes ? notes + ' | ' : ''}Landmark: ${landmark}` : notes;
      const order = await createOrder({
        customerName,
        contactNumber,
        serviceType,
        address: serviceType === 'delivery' ? address : undefined,
        pickupTime: serviceType === 'pickup' ? (pickupTime === 'custom' ? customTime : `${pickupTime} minutes`) : undefined,
        partySize: serviceType === 'dine-in' ? partySize : undefined,
        dineInTime: serviceType === 'dine-in' ? dineInTime : undefined,
        paymentMethod,
        referenceNumber,
        notes: mergedNotes,
        total: totalPrice,
        items: cartItems,
        receiptUrl: uploadedReceiptUrl ?? undefined,
      });
      orderId = order.id;
    } catch (e) {
      const raw = e instanceof Error ? e.message : '';
      if (/insufficient stock/i.test(raw)) {
        setUiNotice(raw);
        return;
      }
      if (/rate limit/i.test(raw)) {
        setUiNotice('Too many orders: Please wait 1 minute before placing another order.');
      } else if (/missing identifiers/i.test(raw)) {
        setUiNotice('Too many orders: Please wait 1 minute before placing another order.');
      } else {
        setUiNotice('Too many orders: Please wait 1 minute before placing another order.');
      }
      return;
    }
    const timeInfo = serviceType === 'pickup'
      ? (pickupTime === 'custom' ? customTime : `${pickupTime} minutes`)
      : '';

    const dineInInfo = serviceType === 'dine-in'
      ? `👥 Party Size: ${partySize} person${partySize !== 1 ? 's' : ''}\n🕐 Preferred Time: ${new Date(dineInTime).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`
      : '';

    const orderDetails = `
🛒 R-Haws Sizzling ORDER
📋 Order Code: #${orderId.slice(-8).toUpperCase()}

👤 Customer: ${customerName}
📞 Contact: ${contactNumber}
📍 Service: ${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)}
${serviceType === 'delivery' ? `🏠 Address: ${address}${landmark ? `\n🗺️ Landmark: ${landmark}` : ''}` : ''}
${serviceType === 'pickup' ? `⏰ Pickup Time: ${timeInfo}` : ''}
${serviceType === 'dine-in' ? dineInInfo : ''}


📋 ORDER DETAILS:
${cartItems.map(item => {
      let itemDetails = `• ${item.name}`;
      if (item.selectedVariation) {
        itemDetails += ` (${item.selectedVariation.name})`;
      }
      if (item.selectedAddOns && item.selectedAddOns.length > 0) {
        itemDetails += ` + ${item.selectedAddOns.map(addOn =>
          addOn.quantity && addOn.quantity > 1
            ? `${addOn.name} x${addOn.quantity}`
            : addOn.name
        ).join(', ')}`;
      }
      itemDetails += ` x${item.quantity} - ₱${item.totalPrice * item.quantity}`;
      return itemDetails;
    }).join('\n')}

💰 TOTAL: ₱${totalPrice}
${serviceType === 'delivery' ? `🛵 DELIVERY FEE:` : ''}

💳 Payment: ${selectedPaymentMethod?.name || paymentMethod}
${uploadedReceiptUrl ? `📸 Payment Receipt: ${uploadedReceiptUrl}` : '📸 Payment Screenshot: Please attach your payment receipt screenshot'}

${notes ? `📝 Notes: ${notes}` : ''}

Please confirm this order to proceed. Thank you for choosing R-Haws Sizzling! 

📋 Order Code: #${orderId.slice(-8).toUpperCase()}
    `.trim();

    const pageId = '61579693577478';
    const encodedMessage = encodeURIComponent(orderDetails);
    const webLink = `https://m.me/${pageId}?text=${encodedMessage}`;

    // Best effort: copy order details so user can paste in Messenger if text cannot be prefilled
    await copyOrderDetails(orderDetails);

    // Use window.location for both mobile and desktop to avoid popup blocker
    // This will navigate away from the site but ensures the link always works
    window.location.href = webLink;

  };

  const isDetailsValid = customerName && contactNumber &&
    (serviceType !== 'delivery' || address) &&
    (serviceType !== 'pickup' || (pickupTime !== 'custom' || customTime)) &&
    (serviceType !== 'dine-in' || (partySize > 0 && dineInTime));

  if (step === 'details') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center mb-12">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-brand-dark/70 hover:text-brand-dark transition-colors duration-200 font-bold"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Return to Order</span>
          </button>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-dark ml-8 tracking-tight italic">Finalize Order</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
            <h2 className="text-3xl font-bold text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block">Order Summary</h2>

            <div className="space-y-4 mb-8">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 border-b border-brand-50">
                  <div>
                    <h4 className="font-bold text-brand-dark text-lg">{item.name}</h4>
                    {item.selectedVariation && (
                      <p className="text-sm text-brand-dark/60 font-medium">Size: {item.selectedVariation.name}</p>
                    )}
                    {item.selectedAddOns && item.selectedAddOns.length > 0 && (
                      <p className="text-sm text-brand-dark/60 font-medium">
                        Add-ons: {item.selectedAddOns.map(addOn => addOn.name).join(', ')}
                      </p>
                    )}
                    <p className="text-sm text-brand-dark/40 font-bold mt-1">₱{item.totalPrice} x {item.quantity}</p>
                  </div>
                  <span className="font-black text-brand-dark text-lg">₱{item.totalPrice * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <div className="flex items-center justify-between text-3xl font-black text-brand-dark">
                <span>Grand Total:</span>
                <span className="text-brand-700">₱{totalPrice}</span>
              </div>
            </div>
          </div>

          {/* Customer Details Form */}
          <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
            <h2 className="text-3xl font-bold text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block">Customer Details</h2>

            <form className="space-y-6">
              {/* Customer Information */}
              <div>
                <label className="block text-xs font-black text-brand-dark/50 uppercase tracking-widest mb-2">Full Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-5 py-4 bg-brand-50 border-2 border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-300 font-bold placeholder:text-brand-dark/20"
                  placeholder="Type your name..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-black text-brand-dark/50 uppercase tracking-widest mb-2">Contact Number *</label>
                <input
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full px-5 py-4 bg-brand-50 border-2 border-brand-100 rounded-2xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-300 font-bold placeholder:text-brand-dark/20"
                  placeholder="09XX XXX XXXX"
                  required
                />
              </div>

              {/* Service Type */}
              <div>
                <label className="block text-xs font-black text-brand-dark/50 uppercase tracking-widest mb-3">Service Type *</label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'dine-in', label: 'Dine In', icon: '🪑' },
                    { value: 'pickup', label: 'Pickup', icon: '🚶' },
                    { value: 'delivery', label: 'Delivery', icon: '🛵' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setServiceType(option.value as ServiceType)}
                      className={`p-4 rounded-2xl border-2 transition-all duration-300 transform active:scale-95 ${serviceType === option.value
                        ? 'border-brand-dark bg-brand-dark text-brand-500 shadow-xl -translate-y-1'
                        : 'border-brand-100 bg-brand-50 text-brand-dark/60 hover:border-brand-500'
                        }`}
                    >
                      <div className="text-3xl mb-1">{option.icon}</div>
                      <div className="text-xs font-black uppercase tracking-tighter leading-none">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dine-in Details */}
              {serviceType === 'dine-in' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Party Size *</label>
                    <div className="flex items-center space-x-4">
                      <button
                        type="button"
                        onClick={() => setPartySize(Math.max(1, partySize - 1))}
                        className="w-10 h-10 rounded-lg border-2 border-red-300 flex items-center justify-center text-red-600 hover:border-red-400 hover:bg-red-50 transition-all duration-200"
                      >
                        -
                      </button>
                      <span className="text-2xl font-semibold text-black min-w-[3rem] text-center">{partySize}</span>
                      <button
                        type="button"
                        onClick={() => setPartySize(Math.min(20, partySize + 1))}
                        className="w-10 h-10 rounded-lg border-2 border-red-300 flex items-center justify-center text-red-600 hover:border-red-400 hover:bg-red-50 transition-all duration-200"
                      >
                        +
                      </button>
                      <span className="text-sm text-gray-600 ml-2">person{partySize !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Preferred Time *</label>
                    <input
                      type="datetime-local"
                      value={dineInTime}
                      onChange={(e) => setDineInTime(e.target.value)}
                      className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Please select your preferred dining time</p>
                  </div>
                </>
              )}

              {/* Pickup Time Selection */}
              {serviceType === 'pickup' && (
                <div>
                  <label className="block text-sm font-medium text-black mb-3">Pickup Time *</label>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: '5-10', label: '5-10 minutes' },
                        { value: '15-20', label: '15-20 minutes' },
                        { value: '25-30', label: '25-30 minutes' },
                        { value: 'custom', label: 'Custom Time' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPickupTime(option.value)}
                          className={`p-3 rounded-lg border-2 transition-all duration-200 text-sm ${pickupTime === option.value
                            ? 'border-red-600 bg-red-600 text-white'
                            : 'border-red-300 bg-white text-gray-700 hover:border-red-400'
                            }`}
                        >
                          <Clock className="h-4 w-4 mx-auto mb-1" />
                          {option.label}
                        </button>
                      ))}
                    </div>

                    {pickupTime === 'custom' && (
                      <input
                        type="text"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                        placeholder="e.g., 45 minutes, 1 hour, 2:30 PM"
                        required
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Address */}
              {serviceType === 'delivery' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Delivery Address *</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter your complete delivery address"
                      rows={3}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Landmark</label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                      placeholder="e.g., Near McDonald's, Beside 7-Eleven, In front of school"
                    />
                  </div>
                </>
              )}

              {/* Special Notes */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">Special Instructions</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                  placeholder="Any special requests or notes..."
                  rows={3}
                />
              </div>

              <button
                onClick={handleProceedToPayment}
                disabled={!isDetailsValid}
                className={`w-full py-5 rounded-2xl font-black text-xl transition-all duration-300 transform shadow-xl active:scale-95 ${isDetailsValid
                  ? 'bg-brand-dark text-brand-500 hover:bg-brand-900 -translate-y-1 cursor-pointer'
                  : 'bg-brand-100 text-brand-dark/30 cursor-not-allowed opacity-50'
                  }`}
              >
                Continue to Payment
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Payment Step
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center mb-12">
        <button
          onClick={() => setStep('details')}
          className="flex items-center space-x-2 text-brand-dark/70 hover:text-brand-dark transition-colors duration-200 font-bold"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Edit Details</span>
        </button>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-dark ml-8 tracking-tight italic">Secure Payment</h1>
      </div>

      {uiNotice && (
        <div className="mb-4 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-800 p-4 text-sm">
          {uiNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payment Method Selection */}
        <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
          <h2 className="text-3xl font-bold text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block">Method</h2>

          <div className="grid grid-cols-1 gap-4 mb-8">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                className={`p-5 rounded-2xl border-2 transition-all duration-300 flex items-center space-x-4 transform active:scale-95 ${paymentMethod === method.id
                  ? 'border-brand-dark bg-brand-dark text-brand-500 shadow-xl'
                  : 'border-brand-100 bg-brand-50 text-brand-dark/60 hover:border-brand-500'
                  }`}
              >
                <div className={`p-2 rounded-xl ${paymentMethod === method.id ? 'bg-brand-500/20' : 'bg-brand-500/10'}`}>
                  <span className="text-2xl">💳</span>
                </div>
                <span className="font-black uppercase tracking-tight text-lg">{method.name}</span>
              </button>
            ))}
          </div>

          {/* Payment Details with QR Code */}
          {selectedPaymentMethod && (
            <div className="bg-brand-500/20 rounded-2xl p-6 mb-8 border border-brand-500/30">
              <h3 className="font-black text-brand-dark uppercase tracking-widest text-xs mb-4">Transfer Details</h3>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1 text-center md:text-left">
                  <p className="text-sm font-bold text-brand-dark/60 mb-1">{selectedPaymentMethod.name}</p>
                  <p className="font-mono text-2xl text-brand-dark font-black tracking-tight mb-1">{selectedPaymentMethod.account_number}</p>
                  <p className="text-sm font-bold text-brand-dark/60 mb-4">Holder: {selectedPaymentMethod.account_name}</p>
                  <div className="inline-block px-4 py-2 bg-brand-dark text-brand-500 rounded-lg text-xl font-black">
                    ₱{totalPrice.toFixed(2)}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <div className="p-3 bg-white rounded-2xl shadow-inner border-2 border-brand-500">
                    <img
                      src={selectedPaymentMethod.qr_code_url}
                      alt={`${selectedPaymentMethod.name} QR Code`}
                      className="w-32 h-32 rounded-lg"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.pexels.com/photos/8867482/pexels-photo-8867482.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop';
                      }}
                    />
                  </div>
                  <p className="text-[10px] font-black text-brand-dark/40 text-center mt-2 tracking-widest uppercase">Scan to Sizzle</p>
                </div>
              </div>
            </div>
          )}

          {/* Receipt Upload */}
          <div className="bg-brand-dark rounded-3xl p-6 border-2 border-brand-500/20 shadow-2xl">
            <h4 className="font-black text-brand-500 uppercase tracking-widest text-xs mb-4">📸 Receipt Attachment</h4>

            {!receiptPreview ? (
              <div>
                <label
                  htmlFor="receipt-upload"
                  className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-brand-500/40 rounded-2xl cursor-pointer bg-brand-dark/50 hover:bg-brand-900 transition-all group"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="h-10 w-10 text-brand-500 mb-3 group-hover:scale-110 transition-transform" />
                    <p className="text-sm font-bold text-brand-500/80">
                      Select Receipt Image
                    </p>
                    <p className="text-[10px] text-brand-500/40 mt-1 uppercase font-black">Optional but recommended</p>
                  </div>
                  <input
                    id="receipt-upload"
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif"
                    onChange={handleReceiptFileChange}
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border-2 border-brand-500 shadow-lg">
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="w-full h-56 object-cover"
                  />
                  <button
                    onClick={handleRemoveReceipt}
                    className="absolute top-3 right-3 p-2 bg-brand-dark text-brand-500 rounded-full hover:bg-red-600 transition-colors shadow-xl"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {uploadStatus === 'success' && receiptUrl ? (
                  <div className="flex items-center space-x-2 text-brand-dark bg-brand-500 px-4 py-3 rounded-xl border border-brand-600 shadow-sm animate-in fade-in zoom-in duration-300">
                    <Check className="h-5 w-5" />
                    <span className="text-xs font-black uppercase tracking-tight">Receipt Secured</span>
                  </div>
                ) : uploadStatus === 'error' ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-red-500 bg-red-50 px-4 py-3 rounded-xl border border-red-200">
                      <X className="h-5 w-5" />
                      <span className="text-xs font-black uppercase tracking-tight">Upload Failed</span>
                    </div>
                    {uploadError && <p className="text-[10px] text-red-400 font-bold px-1">{uploadError}</p>}
                    <button
                      type="button"
                      onClick={handleRetryUpload}
                      className="text-xs font-black text-brand-500 underline underline-offset-4 hover:text-brand-400 px-1"
                    >
                      RETRY UPLOAD
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-brand-500 bg-brand-500/10 px-4 py-3 rounded-xl border border-brand-500/20">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-xs font-black uppercase tracking-tight">
                      {uploadStatus === 'compressing' ? 'Shrinking Sizzle...' : 'Sending to Clouds...'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-xs text-gray-600 mt-3">
            {receiptFile ? 'Receipt will be uploaded automatically when you place your order.' : 'You can also attach your receipt in the Messenger conversation.'}
          </p>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-8">
        <h2 className="text-3xl font-bold text-brand-dark mb-8 border-b-4 border-brand-500 pb-2 inline-block">Review</h2>

        <div className="space-y-6 mb-8">
          <div className="bg-brand-50 rounded-2xl p-6 border border-brand-100 shadow-inner">
            <h4 className="font-black text-brand-dark/30 uppercase tracking-widest text-[10px] mb-4">Details</h4>
            <div className="space-y-2">
              <p className="text-sm font-bold text-brand-dark"><span className="opacity-40 uppercase mr-2">Lead:</span> {customerName}</p>
              <p className="text-sm font-bold text-brand-dark"><span className="opacity-40 uppercase mr-2">Wire:</span> {contactNumber}</p>
              <p className="text-sm font-bold text-brand-dark"><span className="opacity-40 uppercase mr-2">Mode:</span> {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)}</p>
              {serviceType === 'delivery' && (
                <>
                  <p className="text-sm font-bold text-brand-dark"><span className="opacity-40 uppercase mr-2">Zone:</span> {address}</p>
                  {landmark && <p className="text-sm font-bold text-brand-dark"><span className="opacity-40 uppercase mr-2">Mark:</span> {landmark}</p>}
                </>
              )}
            </div>
          </div>

          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 border-b border-brand-50">
              <div>
                <h4 className="font-bold text-brand-dark">{item.name}</h4>
                <p className="text-xs font-bold text-brand-dark/40">₱{item.totalPrice} x {item.quantity}</p>
              </div>
              <span className="font-black text-brand-dark">₱{item.totalPrice * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 mb-8">
          <div className="flex items-center justify-between text-3xl font-black text-brand-dark">
            <span>Grand Total:</span>
            <span className="text-brand-700">₱{totalPrice}</span>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={creating || uploadingReceipt}
          className={`w-full py-5 rounded-2xl font-black text-xl transition-all duration-300 transform shadow-xl active:scale-95 ${creating || uploadingReceipt
            ? 'bg-brand-100 text-brand-dark/30 cursor-not-allowed'
            : 'bg-brand-dark text-brand-500 hover:bg-brand-900 hover:-translate-y-1'}`}
        >
          {uploadingReceipt ? (
            <span className="flex items-center justify-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>UPLOADING RECEIPT...</span>
            </span>
          ) : creating ? (
            'PLACING ORDER...'
          ) : (
            'Place Order via Messenger'
          )}
        </button>
        {error && !uiNotice && (
          <p className="text-sm text-red-600 text-center mt-2">{error}</p>
        )}

        <p className="text-xs text-gray-500 text-center mt-3">
          You'll be redirected to Facebook Messenger to confirm your order. Don't forget to attach your payment screenshot!
        </p>
      </div>
    </div>
  );
};

export default Checkout;
