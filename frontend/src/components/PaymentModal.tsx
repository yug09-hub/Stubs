import { FormEvent, useEffect, useState } from 'react';
import { Booking, EventItem } from '../types';
import { formatPrice } from '../utils/eventStatus';
import {
  BANKS,
  PaymentMethod,
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvv,
  isValidExpiry,
  isValidUpiId,
} from '../utils/payment';

interface Props {
  event: EventItem;
  tickets: number;
  /** Creates the booking. Called only after the (simulated) payment goes through. */
  onPay: () => Promise<Booking>;
  onComplete: (booking: Booking) => void;
  onClose: () => void;
}

const METHODS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'upi', label: 'UPI', hint: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit / Debit card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Netbanking', hint: 'All major banks' },
];
const UPI_HANDLES = ['@okhdfcbank', '@oksbi', '@ybl', '@paytm'];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A demo checkout. It looks like a payment gateway, but nothing is charged and the card or UPI
 * details stay in this component: they are never stored or sent to any server.
 */
export function PaymentModal({ event, tickets, onPay, onComplete, onClose }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [upi, setUpi] = useState('');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [bank, setBank] = useState('');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'idle' | 'processing' | 'success'>('idle');
  const amount = tickets * event.ticketPrice;
  const busy = phase !== 'idle';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  function validate(): string {
    if (method === 'upi' && !isValidUpiId(upi)) return 'Enter a valid UPI ID, like name@okhdfcbank.';
    if (method === 'card') {
      if (!isValidCardNumber(card.number)) return 'Enter a valid card number. For this demo, use 4111 1111 1111 1111.';
      if (!card.name.trim()) return 'Enter the name on the card.';
      if (!isValidExpiry(card.expiry)) return 'Enter a card expiry in the future, as MM/YY.';
      if (!isValidCvv(card.cvv)) return 'Enter the 3 or 4 digit security code.';
    }
    if (method === 'netbanking' && !bank) return 'Choose your bank.';
    return '';
  }

  async function pay(e: FormEvent) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;
    setPhase('processing');
    try {
      await wait(1800); // pretend to talk to a bank
      const booking = await onPay();
      setPhase('success');
      await wait(900);
      onComplete(booking);
    } catch (err) {
      setPhase('idle');
      setError((err as Error).message);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-night/80 p-4 backdrop-blur-sm sm:items-center" onMouseDown={() => !busy && onClose()}>
      <form
        onSubmit={pay}
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-surface shadow-lift"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-violet-deep to-violet px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-white/70">Secure checkout · demo</p>
            <p className="font-display text-lg font-extrabold">Stubs · {event.name}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/70">{tickets} ticket{tickets > 1 ? 's' : ''}</p>
            <p className="font-display text-2xl font-extrabold">{formatPrice(amount)}</p>
          </div>
        </header>

        {phase === 'success' ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint/15 text-3xl text-mint">✓</span>
            <p className="font-display text-2xl font-extrabold">Payment successful</p>
            <p className="text-mute">Getting your ticket ready…</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-[230px_1fr]">
            <nav aria-label="Payment method" className="flex gap-2 border-b border-white/10 p-3 sm:flex-col sm:border-b-0 sm:border-r">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={busy}
                  aria-pressed={method === m.id}
                  onClick={() => {
                    setMethod(m.id);
                    setError('');
                  }}
                  className={`flex-1 rounded-xl px-3 py-3 text-left transition sm:flex-none ${
                    method === m.id ? 'bg-violet/20 ring-1 ring-violet' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="hidden text-xs text-mute sm:block">{m.hint}</span>
                </button>
              ))}
            </nav>

            <div className="space-y-4 p-6">
              {method === 'upi' && (
                <div className="space-y-3">
                  <label className="label" htmlFor="upi">UPI ID</label>
                  <input id="upi" className="field" placeholder="yourname@okhdfcbank" autoComplete="off" disabled={busy} value={upi} onChange={(e) => setUpi(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    {UPI_HANDLES.map((h) => (
                      <button key={h} type="button" disabled={busy} className="chip hover:bg-white/10" onClick={() => setUpi(`${upi.split('@')[0]}${h}`)}>
                        {h}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-mute">You will get a request in your UPI app. Approve it to pay.</p>
                </div>
              )}

              {method === 'card' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="cc-number">Card number</label>
                    <input id="cc-number" className="field" inputMode="numeric" placeholder="4111 1111 1111 1111" autoComplete="off" disabled={busy} value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="cc-name">Name on card</label>
                    <input id="cc-name" className="field" placeholder="As printed on the card" autoComplete="off" disabled={busy} value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label" htmlFor="cc-exp">Expiry</label>
                    <input id="cc-exp" className="field" inputMode="numeric" placeholder="MM/YY" autoComplete="off" disabled={busy} value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} />
                  </div>
                  <div>
                    <label className="label" htmlFor="cc-cvv">CVV</label>
                    <input id="cc-cvv" className="field" type="password" inputMode="numeric" maxLength={4} placeholder="•••" autoComplete="off" disabled={busy} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                  </div>
                  <p className="text-xs text-mute sm:col-span-2">Demo card: 4111 1111 1111 1111, any future expiry, any CVV. Please do not enter a real card.</p>
                </div>
              )}

              {method === 'netbanking' && (
                <div className="space-y-3">
                  <p className="label !mb-0">Choose your bank</p>
                  <div className="grid grid-cols-2 gap-2">
                    {BANKS.map((b) => (
                      <button key={b} type="button" disabled={busy} aria-pressed={bank === b} onClick={() => setBank(b)} className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold transition ${bank === b ? 'border-violet bg-violet/20' : 'border-white/10 hover:bg-white/5'}`}>
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}

              <button className="btn-primary w-full !py-3" disabled={busy}>
                {phase === 'processing' ? 'Processing payment…' : `Pay ${formatPrice(amount)}`}
              </button>
              <div className="flex items-center justify-between text-xs text-mute">
                <span>🔒 Demo checkout. Nothing is charged and no details are stored.</span>
                <button type="button" disabled={busy} className="font-semibold hover:text-ivory" onClick={onClose}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}