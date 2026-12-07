import { useRef, useState } from 'react';
import { Calendar, Car, ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import type { CarVehicle } from '../data/cars';
import {
  buildSingleBookingMessage,
  calculateRentalDays,
  formatKES,
  getTodayLocalISO,
  getWhatsAppLink,
} from '../utils/booking';

export interface CarBookingDates {
  startDate: string;
  endDate: string;
}

interface CarCardProps {
  car: CarVehicle;
  bookingDates: CarBookingDates;
  onChangeDates: (carId: string, next: CarBookingDates) => void;
}

export function CarCard({ car, bookingDates, onChangeDates }: CarCardProps) {
  const todayISO = getTodayLocalISO();
  const [imgError, setImgError] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const endDateInputRef = useRef<HTMLInputElement>(null);

  const { startDate, endDate } = bookingDates;
  const days = calculateRentalDays(startDate, endDate);
  const totalAmount = days > 0 ? days * car.pricePerDay : 0;

  const isDateInvalid = Boolean(endDate && startDate && endDate < startDate);
  const isReadyToBook = Boolean(startDate && endDate && days > 0 && !isDateInvalid);

  const whatsappMessage = isReadyToBook
    ? buildSingleBookingMessage(car, startDate, endDate, days, totalAmount)
    : '';
  const whatsappUrl = isReadyToBook ? getWhatsAppLink(whatsappMessage) : '#';

  const handleStartDateChange = (rawValue: string) => {
    setValidationMsg('');
    // Prevent backdating strictly
    const safeStart = !rawValue || rawValue < todayISO ? todayISO : rawValue;
    let nextEnd = endDate;
    if (nextEnd && nextEnd < safeStart) {
      nextEnd = '';
    }
    onChangeDates(car.id, { startDate: safeStart, endDate: nextEnd });
  };

  const handleEndDateChange = (rawValue: string) => {
    setValidationMsg('');
    if (!rawValue) {
      onChangeDates(car.id, { startDate, endDate: '' });
      return;
    }
    const minAllowed = startDate >= todayISO ? startDate : todayISO;
    if (rawValue < minAllowed) {
      setValidationMsg('End date cannot be earlier than the start date.');
      onChangeDates(car.id, { startDate, endDate: minAllowed });
      return;
    }
    onChangeDates(car.id, { startDate, endDate: rawValue });
  };

  const handleBlockedSend = () => {
    setValidationMsg('Please choose an End Date to calculate total days and amount.');
    endDateInputRef.current?.focus();
    endDateInputRef.current?.showPicker?.();
  };

  return (
    <article className="bg-white border border-[#E2E6DF] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md">
      {/* Vehicle Photograph */}
      <div className="relative aspect-[4/3] w-full bg-[#EFF2EC] overflow-hidden">
        {!imgError ? (
          <img
            src={car.image}
            alt={`${car.name} — ${car.driveOption}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2EB] to-[#E0E7DC] text-[#2E5A21] p-6 text-center">
            <Car className="w-10 h-10 mb-2 opacity-70" aria-hidden="true" />
            <span className="text-sm font-semibold">{car.name}</span>
          </div>
        )}
      </div>

      {/* Vehicle Info & Specifications */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5A6658]">
              {car.category} · {car.driveOption}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#141A13] leading-snug">
              {car.name}
            </h3>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono-tabular text-base font-semibold text-[#2E5A21]">
              {formatKES(car.pricePerDay)}
            </p>
            <p className="text-xs text-[#6B7768]">per day</p>
          </div>
        </div>

        <p className="mt-2.5 text-xs text-[#5A6658]">
          {car.seats} Seats · {car.transmission} · {car.fuel}
        </p>
        <p className="mt-1 text-xs text-[#6B7768]">{car.highlights}</p>

        {/* Calendar Date Fields Underneath Each Car */}
        <div className="mt-4 pt-4 border-t border-[#ECEFE9] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`start-${car.id}`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#2C352A] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#2E5A21]" aria-hidden="true" />
                <span>Start Date</span>
              </label>
              <input
                id={`start-${car.id}`}
                type="date"
                min={todayISO}
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tabular bg-[#F8F9F7] border border-[#D4DBD0] rounded-lg text-[#141A13] focus:outline-none focus:ring-2 focus:ring-[#2E5A21] focus:border-[#2E5A21]"
              />
            </div>

            <div>
              <label
                htmlFor={`end-${car.id}`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#2C352A] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#F5820D]" aria-hidden="true" />
                <span>End Date</span>
              </label>
              <input
                ref={endDateInputRef}
                id={`end-${car.id}`}
                type="date"
                min={startDate >= todayISO ? startDate : todayISO}
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                aria-describedby={validationMsg ? `err-${car.id}` : undefined}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tabular bg-[#F8F9F7] border border-[#D4DBD0] rounded-lg text-[#141A13] focus:outline-none focus:ring-2 focus:ring-[#2E5A21] focus:border-[#2E5A21]"
              />
            </div>
          </div>

          {validationMsg && (
            <p
              id={`err-${car.id}`}
              role="alert"
              className="text-xs font-medium text-[#B45309]"
            >
              {validationMsg}
            </p>
          )}
        </div>

        {/* Bottom Pricing Summary & WhatsApp Action */}
        <div className="mt-4 pt-4 border-t border-[#ECEFE9] space-y-3 mt-auto">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#5A6658]">
              {isReadyToBook
                ? `Total (${days} ${days === 1 ? 'day' : 'days'})`
                : 'Final Amount to Pay'}
            </span>
            <span className="font-mono-tabular text-lg font-bold text-[#141A13]">
              {isReadyToBook ? formatKES(totalAmount) : 'Select end date'}
            </span>
          </div>

          {isReadyToBook ? (
            <div className="space-y-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2E5A21] hover:bg-[#234619] text-white text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2E5A21]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Book via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setShowPreview((prev) => !prev)}
                className="w-full py-1.5 inline-flex items-center justify-center gap-1 text-xs font-medium text-[#5A6658] hover:text-[#141A13] transition-colors cursor-pointer"
              >
                <span>{showPreview ? 'Hide WhatsApp message' : 'Preview WhatsApp message'}</span>
                {showPreview ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              {showPreview && (
                <pre className="p-3 rounded-lg bg-[#F4F6F2] border border-[#E2E6DF] text-[11px] leading-relaxed text-[#2C352A] whitespace-pre-wrap font-mono-tabular">
                  {whatsappMessage}
                </pre>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleBlockedSend}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5820D] hover:bg-[#DC7208] text-white text-sm font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F5820D]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Select End Date to Book</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
