// Illustrated icons for store categories and materials (drawn as inline SVG, 48x48).
// An icon is chosen by the admin, or picked automatically from the material's name.

const STORE_ICONS = {
  gravel: { label: 'ردم / رود بيس', bg: '#F3EBDD', svg: '<path d="M5 38c4-12 10-19 19-19s15 7 19 19z" fill="#C9A66B"/><path d="M10 38c3-8 8-13 14-13s11 5 14 13z" fill="#B58E55"/><circle cx="17" cy="33" r="2.6" fill="#8D6E43"/><circle cx="25" cy="29" r="2.2" fill="#E2C89A"/><circle cx="31" cy="34" r="2.8" fill="#8D6E43"/><circle cx="23" cy="35" r="1.8" fill="#E2C89A"/><rect x="4" y="38" width="40" height="3" rx="1.5" fill="#8D6E43"/>' },
  concrete: { label: 'خرسانة', bg: '#E9EDF1', svg: '<rect x="6" y="30" width="36" height="10" rx="1.5" fill="#9AA5B1"/><rect x="10" y="20" width="28" height="10" fill="#B7C0CA"/><rect x="19" y="8" width="10" height="12" fill="#CBD2D9"/><circle cx="14" cy="35" r="1.2" fill="#7B8794"/><circle cx="26" cy="36" r="1.4" fill="#7B8794"/><circle cx="35" cy="34" r="1.1" fill="#7B8794"/><circle cx="18" cy="25" r="1.1" fill="#8D99A6"/><circle cx="30" cy="24" r="1.3" fill="#8D99A6"/>' },
  brick: { label: 'طابوق', bg: '#FBE9E4', svg: '<g fill="#C8553D"><rect x="6" y="12" width="16" height="7" rx="1"/><rect x="24" y="12" width="18" height="7" rx="1"/><rect x="6" y="21" width="9" height="7" rx="1"/><rect x="17" y="21" width="16" height="7" rx="1"/><rect x="35" y="21" width="7" height="7" rx="1"/><rect x="6" y="30" width="16" height="7" rx="1"/><rect x="24" y="30" width="18" height="7" rx="1"/></g><g fill="#E07A5F"><rect x="6" y="12" width="16" height="2.2" rx="1"/><rect x="24" y="12" width="18" height="2.2" rx="1"/><rect x="17" y="21" width="16" height="2.2" rx="1"/><rect x="6" y="30" width="16" height="2.2" rx="1"/><rect x="24" y="30" width="18" height="2.2" rx="1"/></g>' },
  block: { label: 'طابوق مفرغ', bg: '#E9EDF1', svg: '<path d="M6 18l24-7 12 5v18l-24 7-12-5z" fill="#9AA5B1"/><path d="M6 18l12 5v18l-12-5z" fill="#7B8794"/><path d="M6 18l24-7 12 5-24 7z" fill="#CBD2D9"/><path d="M13 18.4l7-2 5 2-7 2z" fill="#52606D"/><path d="M24 15.2l7-2 5 2-7 2z" fill="#52606D"/>' },
  sheet: { label: 'شيت بلاستيك', bg: '#E3F2FD', svg: '<rect x="8" y="10" width="14" height="28" rx="7" fill="#64B5F6"/><ellipse cx="15" cy="13" rx="7" ry="3" fill="#90CAF9"/><ellipse cx="15" cy="13" rx="2.5" ry="1.1" fill="#1976D2"/><path d="M22 16h16c2 0 3 1 3 3v19H22z" fill="#BBDEFB"/><path d="M26 20v18M31 20v18M36 20v18" stroke="#90CAF9" stroke-width="1.5"/>' },
  bitumen: { label: 'بيتومين', bg: '#ECEFF1', svg: '<rect x="12" y="9" width="24" height="30" rx="3" fill="#37474F"/><rect x="12" y="15" width="24" height="3" fill="#546E7A"/><rect x="12" y="30" width="24" height="3" fill="#546E7A"/><ellipse cx="24" cy="10" rx="12" ry="3.2" fill="#263238"/><path d="M30 10c0 4 4 5 4 9a3 3 0 01-6 0c0-3 1-4 1-9z" fill="#111"/>' },
  lintel: { label: 'أعتاب', bg: '#E9EDF1', svg: '<rect x="5" y="10" width="38" height="9" rx="1.5" fill="#7B8794"/><rect x="5" y="10" width="38" height="3" rx="1.5" fill="#9AA5B1"/><rect x="7" y="19" width="9" height="21" fill="#CBD2D9"/><rect x="32" y="19" width="9" height="21" fill="#CBD2D9"/><path d="M7 26h9M7 33h9M32 26h9M32 33h9" stroke="#9AA5B1" stroke-width="1.4"/>' },
  paint: { label: 'صبغ / دهان', bg: '#E8F5E9', svg: '<path d="M9 22h22l-2 17a3 3 0 01-3 3H14a3 3 0 01-3-3z" fill="#90A4AE"/><path d="M9 22h22l-.6 5H9.6z" fill="#43A047"/><path d="M8 22a12 4 0 0124 0" fill="none" stroke="#546E7A" stroke-width="2"/><path d="M24 27v6a2 2 0 004 0v-6z" fill="#43A047"/><rect x="30" y="6" width="12" height="7" rx="2" fill="#FB8C00"/><path d="M36 13v6h-4" fill="none" stroke="#6D4C41" stroke-width="2.2" stroke-linecap="round"/>' },
  ceiling: { label: 'سقف مستعار', bg: '#DDE5EE', svg: '<path d="M4 14l20-8 20 8-20 8z" fill="#fff" stroke="#9AA5B1" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 10l20 8M34 10l-20 8M9 12l20 8M39 12l-20 8" stroke="#B7C0CA" stroke-width="1.2"/><path d="M24 22v6" stroke="#7B8794" stroke-width="2"/><path d="M17 28h14l3 8H14z" fill="#FFD54F"/><rect x="14" y="36" width="20" height="3" rx="1.5" fill="#FFB300"/>' },
  marble: { label: 'رخام', bg: '#DDE5EE', svg: '<path d="M6 30l22-10 14 6-22 10z" fill="#fff" stroke="#B7C0CA" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 30v5l14 6v-5z" fill="#CBD2D9"/><path d="M20 36v5l22-10v-5z" fill="#E4E7EB"/><path d="M13 29c4-1 5 2 9 1s5-4 9-3M22 33c3-2 6 0 10-3" fill="none" stroke="#9AA5B1" stroke-width="1.2" stroke-linecap="round"/><path d="M10 18l18-8 12 5-18 8z" fill="#fff" stroke="#B7C0CA" stroke-width="1.4" stroke-linejoin="round"/><path d="M16 17c3-1 5 1 8 0s4-3 8-2" fill="none" stroke="#9AA5B1" stroke-width="1.2" stroke-linecap="round"/>' },
  granite: { label: 'جرانيت', bg: '#ECEFF1', svg: '<path d="M6 26l22-10 14 6-22 10z" fill="#546E7A"/><path d="M6 26v7l14 6v-7z" fill="#37474F"/><path d="M20 32v7l22-10v-7z" fill="#455A64"/><g fill="#CFD8DC"><circle cx="15" cy="25" r="1"/><circle cx="22" cy="22" r="1.2"/><circle cx="27" cy="26" r=".9"/><circle cx="31" cy="21" r="1"/><circle cx="20" cy="28" r=".8"/><circle cx="35" cy="24" r="1.1"/></g><g fill="#263238"><circle cx="18" cy="23" r=".9"/><circle cx="25" cy="24" r="1"/><circle cx="30" cy="24" r=".8"/></g>' },
  tile: { label: 'سيراميك / بلاط', bg: '#E0F2F1', svg: '<g stroke="#fff" stroke-width="2"><rect x="7" y="7" width="17" height="17" rx="1.5" fill="#4DB6AC"/><rect x="24" y="7" width="17" height="17" rx="1.5" fill="#80CBC4"/><rect x="7" y="24" width="17" height="17" rx="1.5" fill="#80CBC4"/><rect x="24" y="24" width="17" height="17" rx="1.5" fill="#4DB6AC"/></g><path d="M11 11l5 5M28 28l5 5" stroke="#E0F2F1" stroke-width="1.6" stroke-linecap="round"/>' },
  skirting: { label: 'وزرة', bg: '#EFEBE9', svg: '<rect x="6" y="6" width="36" height="24" fill="#F5F5F5"/><rect x="6" y="26" width="36" height="7" fill="#8D6E63"/><rect x="6" y="26" width="36" height="2" fill="#A1887F"/><path d="M2 42l4-9h36l4 9z" fill="#D7CCC8"/><path d="M16 33l-3 9M26 33v9M34 33l3 9" stroke="#BCAAA4" stroke-width="1.3"/>' },
  door: { label: 'أبواب', bg: '#EFEBE9', svg: '<rect x="11" y="5" width="26" height="38" rx="1.5" fill="#6D4C41"/><rect x="14" y="8" width="20" height="35" fill="#A1887F"/><rect x="17" y="11" width="14" height="11" rx="1" fill="#8D6E63"/><rect x="17" y="26" width="14" height="13" rx="1" fill="#8D6E63"/><circle cx="31" cy="24" r="1.8" fill="#FFD54F"/>' },
  window: { label: 'نوافذ', bg: '#E3F2FD', svg: '<rect x="7" y="7" width="34" height="34" rx="2" fill="#90A4AE"/><rect x="10" y="10" width="13" height="28" fill="#BBDEFB"/><rect x="25" y="10" width="13" height="28" fill="#90CAF9"/><path d="M12 30l8-14M28 22l6-10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="5" y="40" width="38" height="3" rx="1.5" fill="#78909C"/>' },
  handrail: { label: 'هاندريل', bg: '#ECEFF1', svg: '<path d="M6 16l36-8" stroke="#546E7A" stroke-width="4" stroke-linecap="round"/><g stroke="#90A4AE" stroke-width="2.6" stroke-linecap="round"><path d="M10 16v24M19 14v24M28 12v24M37 10v24"/></g><path d="M5 42l38-8" stroke="#78909C" stroke-width="3" stroke-linecap="round"/>' },
  waterproof: { label: 'عزل مائي', bg: '#E3F2FD', svg: '<rect x="6" y="22" width="30" height="16" rx="8" fill="#37474F"/><circle cx="14" cy="30" r="8" fill="#455A64"/><circle cx="14" cy="30" r="3" fill="#90A4AE"/><path d="M28 22h14v4H30z" fill="#37474F"/><path d="M34 5c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z" fill="#29B6F6"/><path d="M31.5 15a3 3 0 002.5 3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' },
  fan: { label: 'مراوح', bg: '#E8EAF6', svg: '<rect x="6" y="6" width="36" height="36" rx="5" fill="#5C6BC0"/><circle cx="24" cy="24" r="14" fill="#E8EAF6"/><g fill="#3949AB"><path d="M24 24c-2-7 1-11 5-11s4 6-5 11z"/><path d="M24 24c7-2 11 1 11 5s-6 4-11-5z"/><path d="M24 24c2 7-1 11-5 11s-4-6 5-11z"/><path d="M24 24c-7 2-11-1-11-5s6-4 11 5z"/></g><circle cx="24" cy="24" r="2.6" fill="#1A237E"/>' },
  toilet: { label: 'أطقم صحية', bg: '#E3F2FD', svg: '<rect x="12" y="5" width="14" height="16" rx="2" fill="#fff" stroke="#90A4AE" stroke-width="1.6"/><rect x="15" y="3" width="8" height="3" rx="1.2" fill="#B0BEC5"/><path d="M11 22h27c0 8-5 12-12 12h-7c-5 0-8-5-8-12z" fill="#fff" stroke="#90A4AE" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="25" cy="23" rx="12" ry="2.6" fill="#B3E5FC" stroke="#90A4AE" stroke-width="1.4"/><path d="M17 34l-2 8h17l-2-8z" fill="#fff" stroke="#90A4AE" stroke-width="1.6" stroke-linejoin="round"/>' },
  sink: { label: 'مغاسل', bg: '#E3F2FD', svg: '<path d="M22 20v-8a5 5 0 0110 0v2" fill="none" stroke="#78909C" stroke-width="3" stroke-linecap="round"/><rect x="29" y="13" width="6" height="3" rx="1.5" fill="#78909C"/><path d="M5 22h38c0 9-6 13-14 13H19C11 35 5 31 5 22z" fill="#fff" stroke="#90A4AE" stroke-width="1.6"/><path d="M9 24h30c-1 5-5 8-11 8h-8c-6 0-10-3-11-8z" fill="#B3E5FC"/><rect x="20" y="35" width="8" height="8" fill="#B0BEC5"/>' },
  tank: { label: 'خزانات', bg: '#E3F2FD', svg: '<rect x="10" y="12" width="28" height="28" rx="4" fill="#1E88E5"/><ellipse cx="24" cy="12" rx="14" ry="4.5" fill="#42A5F5"/><rect x="20" y="5" width="8" height="5" rx="1.5" fill="#1565C0"/><path d="M10 21h28M10 30h28" stroke="#1565C0" stroke-width="2"/><rect x="36" y="33" width="7" height="3" rx="1.2" fill="#78909C"/>' },
  pump: { label: 'مضخات', bg: '#FFF3E0', svg: '<rect x="20" y="16" width="22" height="16" rx="3" fill="#EF6C00"/><path d="M25 18v12M30 18v12M35 18v12" stroke="#E65100" stroke-width="1.6"/><circle cx="14" cy="24" r="10" fill="#FB8C00"/><circle cx="14" cy="24" r="4" fill="#FFE0B2"/><rect x="10" y="6" width="8" height="9" rx="1.5" fill="#78909C"/><rect x="8" y="5" width="12" height="3" rx="1.2" fill="#546E7A"/><rect x="8" y="36" width="34" height="4" rx="2" fill="#546E7A"/><rect x="24" y="32" width="4" height="5" fill="#78909C"/><rect x="34" y="32" width="4" height="5" fill="#78909C"/>' },
  heater: { label: 'سخانات', bg: '#FFEBEE', svg: '<rect x="13" y="6" width="22" height="32" rx="8" fill="#ECEFF1" stroke="#90A4AE" stroke-width="1.6"/><path d="M24 15c3 4 5 6 5 9a5 5 0 01-10 0c0-3 2-5 5-9z" fill="#F4511E"/><path d="M24 21c1.5 2 2.2 3 2.2 4.2a2.2 2.2 0 01-4.4 0c0-1.2.7-2.2 2.2-4.2z" fill="#FFCA28"/><path d="M18 38v5M30 38v5" stroke="#1E88E5" stroke-width="3" stroke-linecap="round"/><path d="M30 38v5" stroke="#E53935" stroke-width="3" stroke-linecap="round"/>' },
  pipe: { label: 'مواسير / مناهيل', bg: '#E8F5E9', svg: '<path d="M6 15h17a10 10 0 0110 10v17" fill="none" stroke="#66BB6A" stroke-width="10"/><path d="M6 15h17a10 10 0 0110 10v17" fill="none" stroke="#A5D6A7" stroke-width="3" transform="translate(0 -2.4)"/><rect x="4" y="8" width="5" height="14" rx="1.5" fill="#2E7D32"/><rect x="26" y="39" width="14" height="5" rx="1.5" fill="#2E7D32"/>' },
  steel: { label: 'حديد تسليح', bg: '#ECEFF1', svg: '<g stroke-linecap="round" stroke-width="4"><path d="M5 14l38-4" stroke="#78909C"/><path d="M5 22l38-4" stroke="#607D8B"/><path d="M5 30l38-4" stroke="#78909C"/><path d="M5 38l38-4" stroke="#607D8B"/></g><g stroke="#B0BEC5" stroke-width="1.4"><path d="M10 11.5l2 4M18 10.7l2 4M26 9.8l2 4M34 9l2 4M10 27.5l2 4M18 26.7l2 4M26 25.8l2 4M34 25l2 4"/></g><path d="M14 8v34M32 6v34" stroke="#F57C00" stroke-width="2.4" stroke-linecap="round"/>' },
  cement: { label: 'أسمنت', bg: '#EFEBE9', svg: '<path d="M10 9c5 2 23 2 28 0l3 5v22l-3 5c-5-2-23-2-28 0l-3-5V14z" fill="#BCAAA4"/><path d="M7 14c8 2 26 2 34 0M7 36c8-2 26-2 34 0" fill="none" stroke="#8D6E63" stroke-width="1.6"/><rect x="14" y="19" width="20" height="11" rx="1.5" fill="#6D4C41"/><path d="M17 23h14M17 26.5h9" stroke="#EFEBE9" stroke-width="1.8" stroke-linecap="round"/>' },
  wood: { label: 'أخشاب', bg: '#EFEBE9', svg: '<rect x="5" y="10" width="38" height="8" rx="1.5" fill="#A1887F"/><rect x="5" y="20" width="38" height="8" rx="1.5" fill="#8D6E63"/><rect x="5" y="30" width="38" height="8" rx="1.5" fill="#A1887F"/><path d="M10 14c5-2 9 2 14 0s8-1 14 0M10 24c6 2 10-2 16 0s7 1 12 0M10 34c5-2 9 2 14 0s8-1 14 0" fill="none" stroke="#6D4C41" stroke-width="1.2" stroke-linecap="round"/>' },
  cable: { label: 'كهرباء', bg: '#FFF8E1', svg: '<path d="M27 4L11 27h11l-3 17 18-25H25z" fill="#FFB300" stroke="#F57F17" stroke-width="1.6" stroke-linejoin="round"/>' },
  box: { label: 'عام', bg: '#E6F1FB', svg: '<path d="M6 16l18-8 18 8v18l-18 8-18-8z" fill="#90CAF9"/><path d="M6 16l18 8v18L6 34z" fill="#42A5F5"/><path d="M24 24l18-8v18l-18 8z" fill="#64B5F6"/><path d="M15 12l18 8v6l-4 1.8v-6l-18-8z" fill="#E3F2FD"/>' },
};

// keyword -> icon, checked in order (the first match wins)
const STORE_ICON_RULES = [
  [/وزر/, 'skirting'], [/طابوق مفرغ|بلوك|block/i, 'block'], [/طابوق|طوب/, 'brick'],
  [/خزان|tank/i, 'tank'], [/سخان/, 'heater'], [/مضخ|pump/i, 'pump'], [/مغاسل|مغسل|حوض/, 'sink'], [/صحي|مرحاض|كرسي/, 'toilet'],
  [/مناهيل|منهول|مواسير|ماسور|صرف|سباك/, 'pipe'], [/مراوح|مروح|شفط/, 'fan'],
  [/باب|أبواب|ابواب/, 'door'], [/نوافذ|نافذ|شباك|شبابيك|ألومنيوم|المنيوم/, 'window'], [/هاندريل|درابزين/, 'handrail'],
  [/عزل/, 'waterproof'], [/سقف/, 'ceiling'], [/صبغ|دهان|بوية/, 'paint'],
  [/سيراميك|بورسلان|بلاط|تكسي/, 'tile'], [/جرانيت/, 'granite'], [/رخام/, 'marble'],
  [/أعتاب|اعتاب|lintel/i, 'lintel'], [/بيتومين/, 'bitumen'], [/شيت|بلاستيك|نايلون/, 'sheet'],
  [/رود بيس|دفان|ردم|رمل|حصى|كنكري/, 'gravel'], [/حديد|تسليح/, 'steel'], [/أسمنت|اسمنت/, 'cement'],
  [/خشب|أخشاب/, 'wood'], [/كابل|سلك|كهرب/, 'cable'], [/خرسان/, 'concrete'],
];

function storeIconKey(name, explicit, fallbackName) {
  if (explicit && STORE_ICONS[explicit]) return explicit;
  for (const text of [name, fallbackName]) {
    if (!text) continue;
    for (const [re, key] of STORE_ICON_RULES) if (re.test(text)) return key;
  }
  return 'box';
}

// Returns the HTML for an icon tile. size in px.
function storeIconHtml(key, size = 44) {
  const ic = STORE_ICONS[key] || STORE_ICONS.box;
  return `<span class="st-ic" style="width:${size}px;height:${size}px;background:${ic.bg}"><svg viewBox="0 0 48 48" width="${Math.round(size * .8)}" height="${Math.round(size * .8)}" aria-hidden="true">${ic.svg}</svg></span>`;
}

(function injectStoreIconStyles() {
  const s = document.createElement('style');
  s.textContent = `.st-ic{display:inline-flex;align-items:center;justify-content:center;border-radius:11px;flex-shrink:0}
.st-ic-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}
.st-ic-pick label{display:flex;flex-direction:column;align-items:center;gap:0;padding:3px;border:2px solid transparent;border-radius:13px;cursor:pointer}
.st-ic-pick input{position:absolute;opacity:0;width:0;height:0}
.st-ic-pick label:has(input:checked){border-color:#185FA5}
.st-ic-pick label:has(input:focus-visible){outline:2px solid #378ADD}`;
  document.head.appendChild(s);
})();

// Icon chooser for forms: a radio group named "icon"; '' means automatic.
function storeIconPickerHtml(current) {
  return `<div class="st-ic-pick" role="radiogroup" aria-label="الأيقونة">` +
    `<label title="تلقائي"><input type="radio" name="icon" value=""${current ? '' : ' checked'}><span class="st-ic" style="width:44px;height:44px;background:#f1f3f5;font-size:11px;color:#666">تلقائي</span></label>` +
    Object.entries(STORE_ICONS).map(([k, ic]) =>
      `<label title="${ic.label}"><input type="radio" name="icon" value="${k}"${current === k ? ' checked' : ''}>${storeIconHtml(k, 44)}</label>`).join('') + '</div>';
}
