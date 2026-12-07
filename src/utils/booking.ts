import type { CarVehicle } from '../data/cars';

export const WHATSAPP_NUMBER_DISPLAY = '+254101490036';
export const WHATSAPP_NUMBER_E164 = '254101490036';
export const CONTACT_NAME = 'S.Lakhani';
export const BOOKING_REF = 'book under sleek12';
export const MPESA_PAYBILL = '400200';
export const MPESA_ACCOUNT = '1061895';

export function getTodayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateRentalDays(startISO: string, endISO: string): number {
  if (!startISO || !endISO) return 0;
  const startParts = startISO.split('-').map(Number);
  const endParts = endISO.split('-').map(Number);
  if (startParts.length !== 3 || endParts.length !== 3) return 0;

  const [sy, sm, sd] = startParts;
  const [ey, em, ed] = endParts;
  if (!sy || !sm || !sd || !ey || !em || !ed) return 0;

  const startUTC = Date.UTC(sy, sm - 1, sd);
  const endUTC = Date.UTC(ey, em - 1, ed);
  const diffDays = Math.round((endUTC - startUTC) / 86400000);
  if (diffDays < 0) return 0;

  // Same day = 1 day, Today + Tomorrow = 2 days
  return diffDays + 1;
}

export function formatKES(amount: number): string {
  return `KSh ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatReadableDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function buildSingleBookingMessage(
  car: CarVehicle,
  startDate: string,
  endDate: string,
  days: number,
  totalAmount: number,
  customerNote?: string
): string {
  const lines = [
    `Hello ${CONTACT_NAME}, I would like to ${BOOKING_REF}:`,
    '',
    `Vehicle: ${car.name} (${car.driveOption})`,
    `Category: ${car.category} (${car.seats} Seater, ${car.transmission}, ${car.fuel})`,
    `Daily Rate: ${formatKES(car.pricePerDay)} / day`,
    `Start Date: ${formatReadableDate(startDate)} (${startDate})`,
    `End Date: ${formatReadableDate(endDate)} (${endDate})`,
    `Rental Duration: ${days} ${days === 1 ? 'day' : 'days'}`,
    `Final Amount to Pay: ${formatKES(totalAmount)}`,
    '',
    'Payment Details (LIPA NA M-PESA):',
    `Paybill Number: ${MPESA_PAYBILL}`,
    `Account Number: ${MPESA_ACCOUNT}`,
  ];

  if (customerNote && customerNote.trim()) {
    lines.push('', `Pickup / Trip Note: ${customerNote.trim()}`);
  }

  return lines.join('\n');
}

export function buildMultiBookingMessage(
  items: Array<{
    car: CarVehicle;
    startDate: string;
    endDate: string;
    days: number;
    totalAmount: number;
  }>
): string {
  const grandTotal = items.reduce((sum, item) => sum + item.totalAmount, 0);
  const lines = [
    `Hello ${CONTACT_NAME}, I would like to ${BOOKING_REF} for the following vehicle(s):`,
    '',
  ];

  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.car.name} (${item.car.driveOption})`,
      `   Rate: ${formatKES(item.car.pricePerDay)}/day`,
      `   Dates: ${item.startDate} to ${item.endDate} (${item.days} ${item.days === 1 ? 'day' : 'days'})`,
      `   Subtotal: ${formatKES(item.totalAmount)}`,
      ''
    );
  });

  lines.push(
    `FINAL AMOUNT TO PAY: ${formatKES(grandTotal)}`,
    '',
    'Payment Details (LIPA NA M-PESA):',
    `Paybill Number: ${MPESA_PAYBILL}`,
    `Account Number: ${MPESA_ACCOUNT}`
  );

  return lines.join('\n');
}

export function getWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(message)}`;
}
