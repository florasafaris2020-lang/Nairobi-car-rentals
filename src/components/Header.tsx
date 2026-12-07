import { Phone } from 'lucide-react';
import { FLEET_PAGES } from '../data/cars';
import {
  BOOKING_REF,
  CONTACT_NAME,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_NUMBER_E164,
} from '../utils/booking';

interface HeaderProps {
  activePage: number | 'all';
  onSelectPage: (page: 1 | 2 | 3 | 4 | 5) => void;
}

export function Header({ activePage, onSelectPage }: HeaderProps) {
  const quickContactHref = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
    `Hello ${CONTACT_NAME}, I would like to ${BOOKING_REF}.`
  )}`;

  return (
    <header className="bg-white border-b border-[#E2E6DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: TSM Logo + "book under sleek12" directly underneath */}
        <a
          href="#top"
          className="flex flex-col items-start shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5A21] rounded-md"
        >
          <img
            src="/assets/aistudio/TSMlogo_49ae4545.png"
            alt="TSM Tours & Travel"
            referrerPolicy="no-referrer"
            className="h-24 sm:h-32 w-auto object-contain"
          />
          <span className="mt-1 text-sm sm:text-base font-bold tracking-wide text-[#2E5A21] whitespace-nowrap">
            {BOOKING_REF}
          </span>
        </a>

        {/* Zone 2: 5 Fleet Page Links */}
        <nav
          aria-label="Fleet pages"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4A5548]"
        >
          {FLEET_PAGES.map((p) => {
            const isActive = activePage === p.page;
            return (
              <button
                key={p.page}
                type="button"
                onClick={() => {
                  onSelectPage(p.page);
                  document.getElementById('fleet-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`py-1 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#F5820D] text-[#141A13] font-semibold'
                    : 'border-transparent hover:text-[#141A13] hover:border-[#C5CEC2]'
                }`}
              >
                Page {p.page}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <a
            href={quickContactHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2E5A21] text-white text-xs sm:text-sm font-semibold hover:bg-[#234619] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2E5A21]"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {CONTACT_NAME} · {WHATSAPP_NUMBER_DISPLAY}
            </span>
          </a>
        </div>
      </div>
    </header>
  );
}
