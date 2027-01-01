// What time of year it is for the person looking at the screen.
// It only looks at the date and the time zone the computer is set to. It never asks where anybody is.

const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
const SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Norfolk|Noumea)$|^America\/(Argentina\/.+|Buenos_Aires|Santiago|Punta_Arenas|Coyhaique|Montevideo|Asuncion|Sao_Paulo|Campo_Grande)$|^Africa\/(Johannesburg|Maseru|Mbabane|Maputo|Harare|Gaborone|Windhoek)$|^Atlantic\/Stanley$|^Indian\/(Mauritius|Reunion|Antananarivo)$/;
// Close to the equator it is warm all year.
const WARM = /^Asia\/(Singapore|Kuala_Lumpur|Kuching|Brunei|Jakarta|Pontianak|Makassar|Jayapura|Dili|Bangkok|Phnom_Penh|Vientiane|Saigon|Ho_Chi_Minh|Manila|Colombo)$|^Africa\/(Lagos|Accra|Abidjan|Nairobi|Kampala|Dar_es_Salaam|Kinshasa|Douala|Libreville|Luanda|Dakar|Addis_Ababa|Kigali)$|^America\/(Bogota|Lima|Caracas|Panama|Guayaquil|Manaus|Fortaleza|Recife|Bahia|Belem|Costa_Rica|Managua|Guatemala|El_Salvador|Tegucigalpa|Puerto_Rico|Santo_Domingo|Jamaica|Havana|Guyana)$|^Pacific\/(Honolulu|Guam|Fiji|Port_Moresby|Tahiti|Apia)$/;

export function seasonOn(date, zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  if (WARM.test(zone)) return 'summer';
  const quarter = Math.floor(((date.getMonth() + 1) % 12) / 3); // December, January and February are 0
  return SEASONS[(quarter + (SOUTH.test(zone) ? 2 : 0)) % 4];
}

const lunar = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' });
export function holidayOn(date) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  if (day >= 1218 && day <= 1226) return 'christmas';
  if (day === 1231 || day === 101) return 'newYear';
  if (day === 214) return 'valentine';
  if (day >= 1025 && day <= 1031) return 'halloween';
  const parts = Object.fromEntries(lunar.formatToParts(date).map(({ type, value }) => [type, value]));
  if (parts.month === '1' && Number(parts.day) <= 3) return 'lunarNewYear';
  if (parts.month === '8' && Number(parts.day) >= 14 && Number(parts.day) <= 16) return 'fullMoon';
  return null;
}
export const HOLIDAYS = ['christmas', 'newYear', 'lunarNewYear', 'valentine', 'fullMoon', 'halloween'];

// 0 and 1 are new moon, 0.5 is full moon. Counted from the new moon of January 6, 2000.
export const moonOn = (date) => ((((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1) + 1) % 1;
