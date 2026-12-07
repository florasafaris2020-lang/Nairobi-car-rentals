import { useState } from 'react';
import { Check, Copy, MessageCircle, Phone } from 'lucide-react';
import {
  BOOKING_REF,
  CONTACT_NAME,
  MPESA_ACCOUNT,
  MPESA_PAYBILL,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_NUMBER_E164,
} from '../utils/booking';

export function MpesaPaymentSection() {
  const [copiedField, setCopiedField] = useState<'paybill' | 'account' | null>(null);

  const handleCopy = async (value: string, field: 'paybill' | 'account') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const whatsappDirect = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
    `Hello ${CONTACT_NAME}, I would like to ${BOOKING_REF} and confirm M-Pesa payment.`
  )}`;

  return (
    <section
      id="lipa-na-mpesa"
      aria-labelledby="mpesa-heading"
      className="bg-[#EEF3EB] border-t border-[#D6DFD1] py-12 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Official LIPA NA M-PESA Paybill Attachment */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-md rounded-xl overflow-hidden border border-[#DCE4D7] bg-white">
              <img
                src="/assets/aistudio/TSMMpesapaybill_5c73d854.png"
                alt="LIPA NA M-PESA Pay Bill Number 400200 Account Number 1061895"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain block"
              />
            </div>
          </div>

          {/* Right: Step-by-step Payment & S.Lakhani Contact */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#008C45]">
                Official Mobile Payment · {BOOKING_REF}
              </p>
              <h2
                id="mpesa-heading"
                className="mt-1 text-2xl sm:text-3xl font-bold text-[#141A13]"
              >
                Lipa na M-Pesa Payment Details
              </h2>
              <p className="mt-2 text-sm text-[#4A5548] leading-relaxed">
                Complete your vehicle booking payment via M-Pesa Paybill using the details
                below, then share your confirmation message on WhatsApp with {CONTACT_NAME}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8F9F7] border border-[#E2E6DF] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5A6658]">Pay Bill Number</p>
                  <p className="mt-0.5 font-mono-tabular text-2xl font-bold text-[#141A13]">
                    {MPESA_PAYBILL}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(MPESA_PAYBILL, 'paybill')}
                  aria-label="Copy Pay Bill Number"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DBD0] bg-white text-xs font-semibold text-[#141A13] hover:bg-[#F1F4EF] transition-colors cursor-pointer"
                >
                  {copiedField === 'paybill' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#008C45]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9F7] border border-[#E2E6DF] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5A6658]">Account Number</p>
                  <p className="mt-0.5 font-mono-tabular text-2xl font-bold text-[#141A13]">
                    {MPESA_ACCOUNT}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(MPESA_ACCOUNT, 'account')}
                  aria-label="Copy Account Number"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DBD0] bg-white text-xs font-semibold text-[#141A13] hover:bg-[#F1F4EF] transition-colors cursor-pointer"
                >
                  {copiedField === 'account' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#008C45]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5A6658]">Booking Contact · {BOOKING_REF}</p>
                <p className="text-base font-bold text-[#141A13]">
                  {CONTACT_NAME} · Tel / WhatsApp {WHATSAPP_NUMBER_DISPLAY}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={`tel:${WHATSAPP_NUMBER_DISPLAY}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4DBD0] bg-white hover:bg-[#F4F6F2] text-sm font-semibold text-[#141A13] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#2E5A21]" aria-hidden="true" />
                  <span>Call</span>
                </a>
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#008C45] hover:bg-[#007338] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp {CONTACT_NAME}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
