// frontend/components/FlagEmoji.js
// Maps article.locale to a flag emoji with extended coverage.
// Falls back to 🌍 for "global"/unknown.

const FLAG_MAP = {
  // Global / generic
  global: '🌍', world: '🌍', international: '🌐', '': '🌍', null: '🌍', undefined: '🌍',

  // Europe
  uk: '🇬🇧', gb: '🇬🇧', eu: '🇪🇺', de: '🇩🇪', fr: '🇫🇷', es: '🇪🇸', it: '🇮🇹', pt: '🇵🇹',
  nl: '🇳🇱', be: '🇧🇪', lu: '🇱🇺', at: '🇦🇹', ch: '🇨🇭', se: '🇸🇪', no: '🇳🇴', dk: '🇩🇰',
  fi: '🇫🇮', is: '🇮🇸', ie: '🇮🇪', gr: '🇬🇷', cy: '🇨🇾', mt: '🇲🇹', pl: '🇵🇱', cz: '🇨🇿',
  sk: '🇸🇰', hu: '🇭🇺', ro: '🇷🇴', bg: '🇧🇬', rs: '🇷🇸', hr: '🇭🇷', si: '🇸🇮', ba: '🇧🇦',
  al: '🇦🇱', me: '🇲🇪', mk: '🇲🇰', lv: '🇱🇻', lt: '🇱🇹', ee: '🇪🇪', by: '🇧🇾', ua: '🇺🇦',
  md: '🇲🇩', ge: '🇬🇪', am: '🇦🇲', az: '🇦🇿', tr: '🇹🇷', ru: '🇷🇺', kz: '🇰🇿', kg: '🇰🇬',
  tj: '🇹🇯', uz: '🇺🇿', tm: '🇹🇲',

  // Africa
  za: '🇿🇦', ng: '🇳🇬', gh: '🇬🇭', ke: '🇰🇪', tz: '🇹🇿', ug: '🇺🇬', et: '🇪🇹', dz: '🇩🇿',
  ma: '🇲🇦', tn: '🇹🇳', ly: '🇱🇾', eg: '🇪🇬', sd: '🇸🇩', ss: '🇸🇸', cm: '🇨🇲', cg: '🇨🇬',
  cd: '🇨🇩', ga: '🇬🇦', gq: '🇬🇶', st: '🇸🇹', ao: '🇦🇴', zw: '🇿🇼', zm: '🇿🇲', mw: '🇲🇼',
  mz: '🇲🇿', ls: '🇱🇸', sz: '🇸🇿', bw: '🇧🇼', na: '🇳🇦', mu: '🇲🇺', sc: '🇸🇨', cv: '🇨🇻',
  mr: '🇲🇷', sn: '🇸🇳', gm: '🇬🇲', gn: '🇬🇳', gw: '🇬🇼', sl: '🇸🇱', lr: '🇱🇷', ci: '🇨🇮',
  tg: '🇹🇬', bj: '🇧🇯', ne: '🇳🇪', ml: '🇲🇱', bf: '🇧🇫', td: '🇹🇩', cf: '🇨🇫', dj: '🇩🇯',
  so: '🇸🇴', km: '🇰🇲',

  // Americas
  ca: '🇨🇦', us: '🇺🇸', mx: '🇲🇽', gt: '🇬🇹', bz: '🇧🇿', sv: '🇸🇻', hn: '🇭🇳', ni: '🇳🇮', cr: '🇨🇷',
  pa: '🇵🇦', co: '🇨🇴', ve: '🇻🇪', ec: '🇪🇨', pe: '🇵🇪', bo: '🇧🇴', py: '🇵🇾', uy: '🇺🇾',
  ar: '🇦🇷', br: '🇧🇷', cl: '🇨🇱', cu: '🇨🇺', jm: '🇯🇲', ht: '🇭🇹', do: '🇩🇴', pr: '🇵🇷',

  // Asia
  in: '🇮🇳', pk: '🇵🇰', bd: '🇧🇩', lk: '🇱🇰', mv: '🇲🇻', bt: '🇧🇹', np: '🇳🇵', cn: '🇨🇳', hk: '🇭🇰',
  tw: '🇹🇼', mn: '🇲🇳', kr: '🇰🇷', kp: '🇰🇵', jp: '🇯🇵', ph: '🇵🇭', th: '🇹🇭', la: '🇱🇦', vn: '🇻🇳',
  kh: '🇰🇭', my: '🇲🇾', sg: '🇸🇬', id: '🇮🇩', tl: '🇹🇱', bn: '🇧🇳', mm: '🇲🇲',

  // Middle East & Gulf
  il: '🇮🇱', ps: '🇵🇸', jo: '🇯🇴', sy: '🇸🇾', lb: '🇱🇧', ir: '🇮🇷', iq: '🇮🇶', sa: '🇸🇦', ye: '🇾🇪',
  om: '🇴🇲', ae: '🇦🇪', qa: '🇶🇦', kw: '🇰🇼', bh: '🇧🇭',

  // Oceania
  au: '🇦🇺', nz: '🇳🇿', fj: '🇫🇯', pg: '🇵🇬', sb: '🇸🇧', vu: '🇻🇺', nc: '🇳🇨', wf: '🇼🇫', to: '🇹🇴',
  tv: '🇹🇻', nr: '🇳🇷', ki: '🇰🇮', mh: '🇲🇭', fm: '🇫🇲', pw: '🇵🇼', gu: '🇬🇺', mp: '🇲🇵', as: '🇦🇸',

  // Regional fallbacks
  'west-africa': '🌍', 'east-africa': '🌍', 'north-africa': '🌍', 'central-africa': '🌍',
  'southern-africa': '🌍', 'sub-saharan-africa': '🌍', 'southeast-asia': '🌏', 'middle-east': '🌐',
  caribbean: '🏝️', balkans: '🌍', scandinavia: '🇸🇪', europe: '🇪🇺', asia: '🌏', americas: '🌎', oceania: '🌊',
};

function normalizeLocale(locale) {
  if (!locale) return 'global';
  const str = String(locale).toLowerCase().trim();
  const isoMatch = str.match(/[-_]([a-z]{2})$/); // e.g. en-US -> us
  if (isoMatch && isoMatch[1]) return isoMatch[1];
  return str;
}

export default function FlagEmoji({ locale, style }) {
  const code = normalizeLocale(locale);
  const emoji = FLAG_MAP[code] || '🌍';
  return (
    <span
      aria-label={`Flag: ${code}`}
      title={code}
      style={{ fontSize: '1.3em', lineHeight: 1, display: 'inline-block', verticalAlign: 'middle', transform: 'translateY(-1px)', ...style }}
    >
      {emoji}
    </span>
  );
}
