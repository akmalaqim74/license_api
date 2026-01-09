// UMAI Restaurant Slot Monitor Configuration

export const umaiConfig = {
  // UMAI API settings
  apiUrl: 'https://letsumai.com/widget/api/v2/slots',
  venueApiKey: '66dc62cf-5737-4026-9d8b-084781b709e8',
  origin: 'https://reservation.umai.io',
  referer: 'https://reservation.umai.io/',

  // Default booking settings
  defaultPartySize: 4,

  // Smart checking logic settings
  daysAfterClosedDate: 5, // Check closed date + next 5 days = 6 total
  maxDaysToScan: 30, // Don't scan more than 30 days ahead when looking for first closed date

  // Scheduler settings
  checkIntervalSeconds: 15, // Run every 15 seconds

  // Booking URL template
  bookingUrlTemplate: 'https://reservation.umai.io/widget/rembayung?date={DATE}&party_size={PARTY_SIZE}',

  // Session names (for reference)
  sessionNames: [
    'First Session',
    'Second Session',
    'Third Session',
    'Fourth Session'
  ],

  // Telegram configuration
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    defaultChatId: process.env.TELEGRAM_DEFAULT_CHAT_ID || '',
    botUsername: process.env.TELEGRAM_BOT_USERNAME || '',
    enabled: !!process.env.TELEGRAM_BOT_TOKEN
  }
};

// Helper function to generate booking URL
export function generateBookingUrl(date: string, partySize: number): string {
  return umaiConfig.bookingUrlTemplate
    .replace('{DATE}', date)
    .replace('{PARTY_SIZE}', partySize.toString());
}

// Helper function to add days to a date
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Helper function to format date as YYYY-MM-DD
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
