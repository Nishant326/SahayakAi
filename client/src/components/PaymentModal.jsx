import { useState } from 'react';
import { X, ShieldCheck, Smartphone, CreditCard, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function PaymentModal({ volunteer, service, slot, onClose, onSuccess }) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [card, setCard] = useState({ number: '4242 •••• •••• 4242', expiry: '12/28', cvv: '123' });
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');

  const amount = volunteer?.fee ?? 49;

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);

    try {
      await new Promise((r) => setTimeout(r, 1000));

      const { data } = await api.post('/bookings/confirm', {
        volunteerId: volunteer._id,
        service,
        slot,
        amount,
      });

      setPaid(true);
      setTimeout(() => {
        onSuccess(data);
      }, 900);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-300 font-semibold">Sahayak AI • Secure Checkout</p>
            <h2 className="text-lg font-bold">Pay ₹{amount}</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Booking Summary */}
        <div className="bg-amber-50/70 border-b border-amber-100 px-6 py-3 text-xs text-slate-700 flex justify-between">
          <div>
            <p className="font-semibold text-slate-900">Volunteer: {volunteer?.name}</p>
            <p>{service}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-orange-700">{slot}</p>
            <p>1-on-1 Video Slot</p>
          </div>
        </div>

        {paid ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">Payment Successful!</h3>
            <p className="text-sm text-slate-500">Your slot with {volunteer?.name} is confirmed.</p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-6 space-y-4">
            {/* Payment Method Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  method === 'upi' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Smartphone className="w-4 h-4 text-orange-600" /> UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  method === 'card' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                <CreditCard className="w-4 h-4 text-orange-600" /> Card
              </button>
            </div>

            {method === 'upi' ? (
              <div className="space-y-3">
                {volunteer?.qrCodeUrl && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Scan Volunteer QR to Pay ₹{amount}
                    </p>
                    <img
                      src={volunteer.qrCodeUrl}
                      alt="Payment QR Code"
                      className="w-40 h-40 object-contain mx-auto rounded-xl border border-slate-200 bg-white p-1"
                    />
                    {volunteer?.upiId && (
                      <p className="text-[11px] font-mono text-slate-600">UPI: {volunteer.upiId}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {volunteer?.qrCodeUrl ? 'Or Enter Your UPI ID / Transaction Ref' : 'Enter UPI ID'}
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex gap-2">
                  {['GPay', 'PhonePe', 'Paytm'].map((app) => (
                    <span
                      key={app}
                      className="text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    required
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry</label>
                    <input
                      type="text"
                      required
                      value={card.expiry}
                      onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">CVV</label>
                    <input
                      type="password"
                      required
                      value={card.cvv}
                      onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</p>}

            <button
              type="submit"
              disabled={processing}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold py-3 rounded-full text-sm transition cursor-pointer shadow-md"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" />}
              {processing ? 'Processing Payment...' : `Pay ₹${amount} & Confirm Slot`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Test Checkout Interface • Instant Booking Confirmation
            </p>
          </form>
        )}
      </div>
    </div>
  );
}