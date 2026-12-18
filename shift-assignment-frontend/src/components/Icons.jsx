/** Small inline icons (stroke follows the text colour). */
const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const IconHome = () => <svg {...base}><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></svg>;
export const IconCalendar = () => <svg {...base}><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>;
export const IconClock = () => <svg {...base}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>;
export const IconUserPlus = () => <svg {...base}><circle cx="10" cy="8.5" r="3.5" /><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M19 8v6M16 11h6" /></svg>;
export const IconList = () => <svg {...base}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></svg>;
export const IconLogout = () => <svg {...base}><path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></svg>;
export const IconInbox = () => <svg {...base} width="30" height="30"><path d="M4 13l2.5-7h11L20 13v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5z" /><path d="M4 13h4.5l1 2h5l1-2H20" /></svg>;

/** Brand mark: three staggered shift blocks. */
export const BrandMark = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="#F4B73F" />
    <rect x="6" y="7" width="12" height="4.5" rx="2.25" fill="#171B3A" />
    <rect x="11" y="13.75" width="15" height="4.5" rx="2.25" fill="#171B3A" />
    <rect x="6" y="20.5" width="9" height="4.5" rx="2.25" fill="#171B3A" />
  </svg>
);
