import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  Search,
  Trash2,
} from 'lucide-react';
import { CarCard, type CarBookingDates } from './components/CarCard';
import { Header } from './components/Header';
import { MpesaPaymentSection } from './components/MpesaPaymentSection';
import { CARS_FLEET, FLEET_PAGES, type CarVehicle } from './data/cars';
import {
  BOOKING_REF,
  CONTACT_NAME,
  WHATSAPP_NUMBER_DISPLAY,
  buildMultiBookingMessage,
  calculateRentalDays,
  formatKES,
  getTodayLocalISO,
  getWhatsAppLink,
} from './utils/booking';

export default function App() {
  const todayISO = getTodayLocalISO();

  const [activePage, setActivePage] = useState<1 | 2 | 3 | 4 | 5 | 'all'>(1);
  const [driveFilter, setDriveFilter] = useState<'all' | 'Self-Drive' | 'With Driver'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Store per-car dates across all 5 pages; Start Date defaults to today
  const [datesByCar, setDatesByCar] = useState<Record<string, CarBookingDates>>(() => {
    const initial: Record<string, CarBookingDates> = {};
    for (const car of CARS_FLEET) {
      initial[car.id] = { startDate: todayISO, endDate: '' };
    }
    return initial;
  });

  const handleChangeDates = (carId: string, next: CarBookingDates) => {
    setDatesByCar((prev) => ({
      ...prev,
      [carId]: next,
    }));
  };

  const handleClearCarEndDate = (carId: string) => {
    setDatesByCar((prev) => ({
      ...prev,
      [carId]: {
        startDate: prev[carId]?.startDate || todayISO,
        endDate: '',
      },
    }));
  };

  const filteredCars = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CARS_FLEET.filter((car) => {
      if (activePage !== 'all' && car.page !== activePage) return false;
      if (driveFilter !== 'all' && car.driveOption !== driveFilter) return false;
      if (query) {
        const haystack = `${car.name} ${car.category} ${car.driveOption} ${car.fuel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [activePage, driveFilter, searchQuery]);

  // Any cars where user has filled in a valid End Date
  const activeBookings = useMemo(() => {
    const items: Array<{
      car: CarVehicle;
      startDate: string;
      endDate: string;
      days: number;
      totalAmount: number;
    }> = [];

    for (const car of CARS_FLEET) {
      const d = datesByCar[car.id];
      if (!d || !d.startDate || !d.endDate) continue;
      const days = calculateRentalDays(d.startDate, d.endDate);
      if (days <= 0) continue;
      items.push({
        car,
        startDate: d.startDate,
        endDate: d.endDate,
        days,
        totalAmount: days * car.pricePerDay,
      });
    }
    return items;
  }, [datesByCar]);

  const grandTotalAmount = useMemo(
    () => activeBookings.reduce((sum, item) => sum + item.totalAmount, 0),
    [activeBookings]
  );

  const combinedWhatsAppUrl = useMemo(() => {
    if (activeBookings.length === 0) return '#';
    return getWhatsAppLink(buildMultiBookingMessage(activeBookings));
  }, [activeBookings]);

  const currentPageMeta =
    activePage === 'all'
      ? {
          title: 'Complete Fleet — All 5 Pages',
          description:
            'Browse all 28 vehicles across Pages 1 to 5. Select start and end dates under any car to calculate your final amount and book via WhatsApp.',
        }
      : FLEET_PAGES.find((p) => p.page === activePage) || FLEET_PAGES[0];

  const handlePageSelect = (page: 1 | 2 | 3 | 4 | 5 | 'all') => {
    setActivePage(page);
    document.getElementById('fleet-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#141A13]">
      <Header activePage={activePage} onSelectPage={(p) => setActivePage(p)} />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="bg-white border-b border-[#E2E6DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex flex-col items-start">
                <img
                  src="/assets/aistudio/TSMlogo_49ae4545.png"
                  alt="TSM Tours & Travel"
                  referrerPolicy="no-referrer"
                  className="h-40 sm:h-48 w-auto object-contain"
                />
                <span className="mt-1.5 text-base sm:text-lg font-bold tracking-wide text-[#2E5A21]">
                  {BOOKING_REF}
                </span>
              </div>

              <h1
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
                className="font-bold tracking-tight text-[#141A13] leading-[1.12] [text-wrap:balance] max-w-2xl"
              >
                Nairobi Car Rentals &amp; Safari Tour Fleet
              </h1>

              <p className="text-base sm:text-lg text-[#4A5548] max-w-2xl leading-relaxed">
                Explore all five pages of self-drive sedans, executive SUVs, family MPVs, and
                4x4 safari tour vehicles. Select your start and end dates directly underneath
                any vehicle to calculate the exact total and send your booking to WhatsApp.
              </p>

              <p className="text-xs sm:text-sm text-[#5A6658]">
                Nairobi daily rates displayed in KSh · Trips outside Nairobi available on custom
                quote · Same-day start &amp; end counts as 1 day
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="p-6 rounded-2xl bg-[#F4F7F2] border border-[#DCE4D7] space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#2E5A21]">{BOOKING_REF}</p>
                  <h2 className="mt-1 text-lg font-bold text-[#141A13]">Direct Booking Desk</h2>
                  <p className="mt-1 text-sm text-[#4A5548]">
                    Contact <span className="font-semibold text-[#141A13]">{CONTACT_NAME}</span>
                  </p>
                  <p className="font-mono-tabular text-base font-bold text-[#141A13] mt-0.5">
                    Tel / WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER_DISPLAY.replace('+', '')}?text=${encodeURIComponent(
                      `Hello ${CONTACT_NAME}, I would like to ${BOOKING_REF}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2E5A21] hover:bg-[#234619] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Message {CONTACT_NAME} on WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${WHATSAPP_NUMBER_DISPLAY}`}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4DBD0] bg-white hover:bg-[#F8F9F7] text-sm font-semibold text-[#141A13] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#2E5A21] shrink-0" aria-hidden="true" />
                    <span>Call {WHATSAPP_NUMBER_DISPLAY}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Fleet Directory & 5-Page Controls */}
        <section id="fleet-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          {/* 5-Page Navigation Tabs */}
          <div className="flex flex-col gap-5 pb-6 border-b border-[#E2E6DF]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2E5A21]">
                  {activePage === 'all' ? 'All 5 Fleet Pages' : `Page ${activePage} of 5`}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#141A13]">
                  {currentPageMeta.title}
                </h2>
                <p className="mt-1 text-sm text-[#4A5548] max-w-2xl">
                  {currentPageMeta.description}
                </p>
              </div>

              {/* Search & Drive Mode Filter */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#6B7768] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search car model..."
                    aria-label="Search vehicles"
                    className="w-full sm:w-52 min-h-[40px] pl-9 pr-3 py-2 text-sm bg-white border border-[#D4DBD0] rounded-lg text-[#141A13] placeholder:text-[#7D887A] focus:outline-none focus:ring-2 focus:ring-[#2E5A21]"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Filter by drive option"
                  className="inline-flex items-center p-1 bg-[#EBF0E8] rounded-lg shrink-0"
                >
                  {(['all', 'Self-Drive', 'With Driver'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setDriveFilter(option)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        driveFilter === option
                          ? 'bg-white text-[#141A13] shadow-sm'
                          : 'text-[#4A5548] hover:text-[#141A13]'
                      }`}
                    >
                      {option === 'all' ? 'All Options' : option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Five Pages Selector */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Fleet pages 1 to 5">
              {FLEET_PAGES.map((p) => {
                const isActive = activePage === p.page;
                return (
                  <button
                    key={p.page}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActivePage(p.page)}
                    className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#2E5A21] text-white'
                        : 'bg-white border border-[#D4DBD0] text-[#2C352A] hover:bg-[#F1F4EF]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'all'}
                onClick={() => setActivePage('all')}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activePage === 'all'
                    ? 'bg-[#F5820D] text-white'
                    : 'bg-white border border-[#D4DBD0] text-[#2C352A] hover:bg-[#F1F4EF]'
                }`}
              >
                View All 5 Pages ({CARS_FLEET.length})
              </button>
            </div>
          </div>

          {/* Vehicle Grid */}
          {filteredCars.length === 0 ? (
            <div className="my-12 p-10 bg-white border border-[#E2E6DF] rounded-xl text-center space-y-3">
              <p className="text-base font-semibold text-[#141A13]">
                No vehicles match your current filter on this page.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDriveFilter('all');
                  setActivePage('all');
                }}
                className="px-4 py-2 rounded-lg bg-[#2E5A21] text-white text-sm font-semibold hover:bg-[#234619] transition-colors cursor-pointer"
              >
                Show All 5 Pages
              </button>
            </div>
          ) : activePage === 'all' ? (
            <div className="mt-8 space-y-12">
              {FLEET_PAGES.map((pageInfo) => {
                const pageCars = filteredCars.filter((c) => c.page === pageInfo.page);
                if (pageCars.length === 0) return null;
                return (
                  <div key={pageInfo.page} className="space-y-5">
                    <div className="flex items-baseline justify-between border-b border-[#E2E6DF] pb-2">
                      <h3 className="text-xl font-bold text-[#141A13]">
                        Page {pageInfo.page} — {pageInfo.title}
                      </h3>
                      <span className="text-xs font-medium text-[#5A6658]">
                        {pageCars.length} vehicles
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {pageCars.map((car) => (
                        <CarCard
                          key={car.id}
                          car={car}
                          bookingDates={datesByCar[car.id] || { startDate: todayISO, endDate: '' }}
                          onChangeDates={handleChangeDates}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map((car) => (
                <CarCard
                  key={car.id}
                  car={car}
                  bookingDates={datesByCar[car.id] || { startDate: todayISO, endDate: '' }}
                  onChangeDates={handleChangeDates}
                />
              ))}
            </div>
          )}

          {/* Bottom 5-Page Pagination Bar */}
          {activePage !== 'all' && (
            <div className="mt-10 pt-6 border-t border-[#E2E6DF] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                disabled={activePage === 1}
                onClick={() => handlePageSelect((activePage - 1) as 1 | 2 | 3 | 4 | 5)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4DBD0] bg-white text-sm font-semibold text-[#141A13] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F1F4EF] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous Page</span>
              </button>

              <div className="flex items-center gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handlePageSelect(num)}
                    aria-current={activePage === num ? 'page' : undefined}
                    className={`min-w-[40px] min-h-[40px] px-3 rounded-lg text-sm font-mono-tabular font-semibold transition-colors cursor-pointer ${
                      activePage === num
                        ? 'bg-[#2E5A21] text-white'
                        : 'bg-white border border-[#D4DBD0] text-[#2C352A] hover:bg-[#F1F4EF]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={activePage === 5}
                onClick={() => handlePageSelect((activePage + 1) as 1 | 2 | 3 | 4 | 5)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4DBD0] bg-white text-sm font-semibold text-[#141A13] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F1F4EF] transition-colors cursor-pointer"
              >
                <span>Next Page</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        {/* Bottom Booking Summary & Final Amount to Pay (when 1+ cars have End Date filled) */}
        <section
          aria-labelledby="final-summary-heading"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
        >
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#ECEFE9]">
              <div>
                <p className="text-xs font-semibold text-[#2E5A21]">{BOOKING_REF}</p>
                <h2
                  id="final-summary-heading"
                  className="mt-1 text-xl sm:text-2xl font-bold text-[#141A13]"
                >
                  Final Amount to Pay &amp; WhatsApp Summary
                </h2>
                <p className="mt-1 text-sm text-[#4A5548]">
                  {activeBookings.length === 0
                    ? 'Fill in an End Date underneath any vehicle above to compute your rental days and send your full booking details to S.Lakhani on WhatsApp.'
                    : `${activeBookings.length} vehicle${activeBookings.length === 1 ? '' : 's'} ready for booking with ${CONTACT_NAME} (${WHATSAPP_NUMBER_DISPLAY}).`}
                </p>
              </div>

              <div className="text-left md:text-right shrink-0">
                <p className="text-xs text-[#5A6658]">Final Amount to Pay</p>
                <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#2E5A21]">
                  {formatKES(grandTotalAmount)}
                </p>
              </div>
            </div>

            {activeBookings.length > 0 && (
              <div className="mt-5 space-y-4">
                <div className="divide-y divide-[#ECEFE9]">
                  {activeBookings.map(({ car, startDate, endDate, days, totalAmount }) => (
                    <div
                      key={car.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#141A13]">
                          {car.name} · <span className="font-medium text-[#5A6658]">{car.driveOption}</span>
                        </p>
                        <p className="text-xs text-[#5A6658] font-mono-tabular mt-0.5">
                          {startDate} to {endDate} · {days} {days === 1 ? 'day' : 'days'} ×{' '}
                          {formatKES(car.pricePerDay)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="font-mono-tabular text-base font-bold text-[#141A13]">
                          {formatKES(totalAmount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleClearCarEndDate(car.id)}
                          aria-label={`Remove ${car.name} from booking summary`}
                          className="p-2 rounded-lg text-[#6B7768] hover:text-[#B45309] hover:bg-[#FEF3C7]/50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#ECEFE9] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#5A6658]">
                    Full message includes vehicle details, dates, total days, final amount, and Lipa na M-Pesa Paybill 400200 / Account 1061895.
                  </p>
                  <a
                    href={combinedWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2E5A21] hover:bg-[#234619] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Send Full Message to WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Payment Section: LIPA NA M-PESA (replaces footer altogether) */}
        <MpesaPaymentSection />
      </main>
    </div>
  );
}
