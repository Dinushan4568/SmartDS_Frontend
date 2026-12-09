import {
  LanguageCode,
  LanguageOption,
  LocaleCode,
  LocalizedNotification,
} from './types';

export const LANGUAGE_STORAGE_KEY = 'smartds_language';
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const LANGUAGE_LOCALE_MAP: Record<LanguageCode, LocaleCode> = {
  en: 'en-LK',
  si: 'si-LK',
  ta: 'ta-LK',
};

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: 'en',
    locale: 'en-LK',
    nativeName: 'English',
    englishName: 'English',
    shortBadge: 'EN',
  },
  {
    code: 'si',
    locale: 'si-LK',
    nativeName: 'සිංහල',
    englishName: 'Sinhala',
    shortBadge: 'සිං',
  },
  {
    code: 'ta',
    locale: 'ta-LK',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    shortBadge: 'தமி',
  },
] as const;

export function isValidLanguage(value: unknown): value is LanguageCode {
  return value === 'en' || value === 'si' || value === 'ta';
}

function toValidDate(
  value: string | number | Date | null | undefined
): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateForLanguage(
  value: string | number | Date | null | undefined,
  language: LanguageCode,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = toValidDate(value);
  if (!date) return '—';
  const locale = LANGUAGE_LOCALE_MAP[language];
  try {
    return new Intl.DateTimeFormat(
      locale,
      options ?? {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      }
    ).format(date);
  } catch {
    return date.toLocaleDateString('en-LK');
  }
}

export function formatTimeForLanguage(
  value: string | number | Date | null | undefined,
  language: LanguageCode,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = toValidDate(value);
  if (!date) return '—';
  const locale = LANGUAGE_LOCALE_MAP[language];
  try {
    return new Intl.DateTimeFormat(
      locale,
      options ?? {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }
    ).format(date);
  } catch {
    return date.toLocaleTimeString('en-LK');
  }
}

export function formatDateTimeForLanguage(
  value: string | number | Date | null | undefined,
  language: LanguageCode,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = toValidDate(value);
  if (!date) return '—';
  const locale = LANGUAGE_LOCALE_MAP[language];
  try {
    return new Intl.DateTimeFormat(
      locale,
      options ?? {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }
    ).format(date);
  } catch {
    return date.toLocaleString('en-LK');
  }
}

export function formatNumberForLanguage(
  value: number | string | null | undefined,
  language: LanguageCode,
  options?: Intl.NumberFormatOptions
): string {
  if (value === null || value === undefined || value === '') return '0';
  const numeric = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(numeric)) return String(value);
  const locale = LANGUAGE_LOCALE_MAP[language];
  try {
    return new Intl.NumberFormat(locale, options).format(numeric);
  } catch {
    return numeric.toLocaleString('en-LK');
  }
}

export function formatCurrencyForLanguage(
  value: number | string | null | undefined,
  language: LanguageCode,
  options?: Intl.NumberFormatOptions
): string {
  const numeric =
    value === null || value === undefined || value === ''
      ? 0
      : typeof value === 'number'
        ? value
        : Number(value);
  if (Number.isNaN(numeric)) return 'LKR 0.00';
  const locale = LANGUAGE_LOCALE_MAP[language];
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'LKR',
      currencyDisplay: 'code',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options,
    }).format(numeric);
  } catch {
    return `LKR ${numeric.toFixed(2)}`;
  }
}

export function formatRelativeTimeForLanguage(
  value: string | number | Date | null | undefined,
  language: LanguageCode
): string {
  const date = toValidDate(value);
  if (!date) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));

  if (diffSec < 60) {
    if (language === 'si') return 'දැන්ම';
    if (language === 'ta') return 'இப்போது';
    return 'Just now';
  }
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    if (language === 'si') return `මිනිත්තු ${mins}කට පෙර`;
    if (language === 'ta') return `${mins} நிமிடத்திற்கு முன்`;
    return `${mins}m ago`;
  }
  if (diffSec < 86400) {
    const hours = Math.floor(diffSec / 3600);
    if (language === 'si') return `පැය ${hours}කට පෙර`;
    if (language === 'ta') return `${hours} மணி நேரத்திற்கு முன்`;
    return `${hours}h ago`;
  }
  const days = Math.floor(diffSec / 86400);
  if (language === 'si') return `දින ${days}කට පෙර`;
  if (language === 'ta') return `${days} நாளுக்கு முன்`;
  return `${days}d ago`;
}

export function localizeFieldForLanguage(
  enValue: string | null | undefined,
  siValue: string | null | undefined,
  taValue: string | null | undefined,
  language: LanguageCode
): string {
  if (language === 'si' && siValue && siValue.trim()) {
    return siValue.trim();
  }
  if (language === 'ta' && taValue && taValue.trim()) {
    return taValue.trim();
  }
  return enValue?.trim() || siValue?.trim() || taValue?.trim() || '';
}

const NOTIFICATION_TITLE_MAP: Record<string, { si: string; ta: string }> = {
  'New Account Registration Pending Approval': {
    si: 'අනුමැතිය අපේක්ෂිත නව ගිණුම් ලියාපදිංචිය',
    ta: 'ஒப்புதலுக்காகக் காத்திருக்கும் புதிய கணக்குப் பதிவு',
  },
  'Password Reset Authorization Request': {
    si: 'මුරපදය යළි සැකසීමේ අවසර ඉල්ලීම',
    ta: 'கடவுச்சொல் மீட்டமைப்பு அனுமதி கோரிக்கை',
  },
  'Requisition Submitted Successfully': {
    si: 'භාණ්ඩ ඉල්ලීම සාර්ථකව ඉදිරිපත් කරන ලදී',
    ta: 'பொருள் கோரிக்கை வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது',
  },
  'New Item Requisition for Section Review': {
    si: 'අංශ සමාලෝචනය සඳහා නව භාණ්ඩ ඉල්ලීම',
    ta: 'பிரிவு மறுஆய்வுக்கு புதிய பொருள் கோரிக்கை',
  },
  'Item Requisition Awaiting Review / Approval': {
    si: 'සමාලෝචනය / අනුමැතිය අපේක්ෂිත භාණ්ඩ ඉල්ලීම',
    ta: 'மறுஆய்வு / ஒப்புதலுக்காகக் காத்திருக்கும் பொருள் கோரிக்கை',
  },
  'New Requisition Filed (Pipeline)': {
    si: 'නව භාණ්ඩ ඉල්ලීමක් ගොනු කරන ලදී',
    ta: 'புதிய பொருள் கோரிக்கை பதிவு செய்யப்பட்டது',
  },
  'Requisition Awaiting Final Approval': {
    si: 'අවසන් අනුමැතිය අපේක්ෂිත භාණ්ඩ ඉල්ලීම',
    ta: 'இறுதி ஒப்புதலுக்காகக் காத்திருக்கும் கோரிக்கை',
  },
  'Requisition Recommended by Section Head': {
    si: 'අංශ ප්‍රධානී විසින් නිර්දේශ කරන ලද භාණ්ඩ ඉල්ලීම',
    ta: 'பிரிவுத் தலைவரால் பரிந்துரைக்கப்பட்ட கோரிக்கை',
  },
  'Requisition Approved - Ready to Issue 📦': {
    si: 'භාණ්ඩ ඉල්ලීම අනුමතයි - නිකුත් කිරීමට සූදානම්',
    ta: 'கோரிக்கை அங்கீகரிக்கப்பட்டது - வழங்கத் தயார்',
  },
  'Requisition Approved! ✅': {
    si: 'භාණ්ඩ ඉල්ලීම අනුමත කරන ලදී',
    ta: 'பொருள் கோரிக்கை அங்கீகரிக்கப்பட்டது',
  },
  'Requisition Rejected ❌': {
    si: 'භාණ්ඩ ඉල්ලීම ප්‍රතික්ෂේප කරන ලදී',
    ta: 'பொருள் கோரிக்கை நிராகரிக்கப்பட்டது',
  },
  'Items Issued - Please Confirm Receipt': {
    si: 'භාණ්ඩ නිකුත් කර ඇත - ලැබීම තහවුරු කරන්න',
    ta: 'பொருட்கள் வழங்கப்பட்டன - பெற்றதை உறுதிப்படுத்தவும்',
  },
  'Goods Receipt Confirmed': {
    si: 'භාණ්ඩ ලැබීම තහවුරු කරන ලදී',
    ta: 'பொருட்கள் பெறப்பட்டது உறுதிப்படுத்தப்பட்டது',
  },
  'Low Stock Alert': {
    si: 'අඩු තොග අනතුරු ඇඟවීම',
    ta: 'குறைந்த இருப்பு எச்சரிக்கை',
  },
  'Leave Application Submitted': {
    si: 'නිවාඩු අයදුම්පත ඉදිරිපත් කරන ලදී',
    ta: 'விடுமுறை விண்ணப்பம் சமர்ப்பிக்கப்பட்டது',
  },
  'New Leave Request for Review': {
    si: 'සමාලෝචනය සඳහා නව නිවාඩු ඉල්ලීම',
    ta: 'மறுஆய்வுக்கு புதிய விடுமுறை கோரிக்கை',
  },
  'Acting Officer Duty Request': {
    si: 'වැඩබලන නිලධාරී රාජකාරි ඉල්ලීම',
    ta: 'பதில் அதிகாரி கடமை கோரிக்கை',
  },
  'Leave Forwarded for Final Approval': {
    si: 'අවසන් අනුමැතිය සඳහා යොමු කළ නිවාඩුව',
    ta: 'இறுதி ஒப்புதலுக்கு அனுப்பப்பட்ட விடுமுறை',
  },
  'Leave Recommended by Section Head': {
    si: 'අංශ ප්‍රධානී විසින් නිර්දේශ කළ නිවාඩුව',
    ta: 'பிரிவுத் தலைவரால் பரிந்துரைக்கப்பட்ட விடுமுறை',
  },
  'Leave Request Approved! ✅': {
    si: 'නිවාඩු ඉල්ලීම අනුමත කරන ලදී',
    ta: 'விடுமுறை கோரிக்கை அங்கீகரிக்கப்பட்டது',
  },
  'Duty Coverage Active: Leave Approved': {
    si: 'රාජකාරි ආවරණය සක්‍රීයයි: නිවාඩුව අනුමතයි',
    ta: 'கடமைப் பொறுப்பு செயலில்: விடுமுறை அங்கீகரிக்கப்பட்டது',
  },
  'Leave Approved - Register Entry Required': {
    si: 'නිවාඩුව අනුමතයි - ලේඛනයේ සටහන් කිරීම අවශ්‍යයි',
    ta: 'விடுமுறை அங்கீகரிக்கப்பட்டது - பதிவேட்டில் பதிவு தேவை',
  },
  'Recommended Leave Approved': {
    si: 'නිර්දේශිත නිවාඩුව අනුමත කරන ලදී',
    ta: 'பரிந்துரைக்கப்பட்ட விடுமுறை அங்கீகரிக்கப்பட்டது',
  },
  'Leave Request Rejected ❌': {
    si: 'නිවාඩු ඉල්ලීම ප්‍රතික්ෂේප කරන ලදී',
    ta: 'விடுமுறை கோரிக்கை நிராகரிக்கப்பட்டது',
  },
  'Leave Request Rejected': {
    si: 'නිවාඩු ඉල්ලීම ප්‍රතික්ෂේප කරන ලදී',
    ta: 'விடுமுறை கோரிக்கை நிராகரிக்கப்பட்டது',
  },
  'Duty Coverage Relieved': {
    si: 'වැඩබලන රාජකාරියෙන් නිදහස් කරන ලදී',
    ta: 'பதில் கடமையிலிருந்து விடுவிக்கப்பட்டது',
  },
  'SmartDS Account Activated! ✅': {
    si: 'SmartDS ගිණුම සක්‍රීය කරන ලදී',
    ta: 'SmartDS கணக்கு செயல்படுத்தப்பட்டது',
  },
  'Password Reset Authorized! 🔑': {
    si: 'මුරපදය යළි සැකසීම අනුමත කරන ලදී',
    ta: 'கடவுச்சொல் மீட்டமைப்பு அனுமதிக்கப்பட்டது',
  },
};

export function translateSystemNotification(
  title: string,
  message: string,
  language: LanguageCode
): LocalizedNotification {
  if (language === 'en') {
    return { title, message };
  }

  let translatedTitle = title;
  const exactTitle = NOTIFICATION_TITLE_MAP[title];
  if (exactTitle) {
    translatedTitle = exactTitle[language];
  } else if (title.startsWith('Special Duty Assigned: ')) {
    const dutyName = title.slice('Special Duty Assigned: '.length);
    translatedTitle =
      language === 'si'
        ? `විශේෂ රාජකාරිය පවරන ලදී: ${dutyName}`
        : `சிறப்பு கடமை ஒதுக்கப்பட்டது: ${dutyName}`;
  } else if (title.startsWith('Special Duty Relieved: ')) {
    const dutyName = title.slice('Special Duty Relieved: '.length);
    translatedTitle =
      language === 'si'
        ? `විශේෂ රාජකාරිය ඉවත් කරන ලදී: ${dutyName}`
        : `சிறப்பு கடமை நீக்கப்பட்டது: ${dutyName}`;
  }

  let translatedMessage = message;

  // Match well-known backend system templates while preserving all dynamic values
  const patterns: Array<{
    regex: RegExp;
    si: (m: RegExpMatchArray) => string;
    ta: (m: RegExpMatchArray) => string;
  }> = [
    {
      regex: /^(.+) \((.+)\) registered with role (.+) and is awaiting your review & activation\.$/,
      si: (m) =>
        `${m[1]} (${m[2]}) ${m[3]} භූමිකාව සමඟ ලියාපදිංචි වී ඇති අතර ඔබගේ සමාලෝචනය හා සක්‍රීය කිරීම අපේක්ෂා කරයි.`,
      ta: (m) =>
        `${m[1]} (${m[2]}) ${m[3]} பாத்திரத்துடன் பதிவு செய்துள்ளார்; உங்கள் மறுஆய்வு மற்றும் செயல்பாட்டிற்காகக் காத்திருக்கிறது.`,
    },
    {
      regex: /^Officer (.+) \((.+)\) submitted a password reset request\. System Maintainer authorization required\.$/,
      si: (m) =>
        `නිලධාරී ${m[1]} (${m[2]}) මුරපදය යළි සැකසීමේ ඉල්ලීමක් ඉදිරිපත් කර ඇත. පද්ධති නඩත්තුකරුගේ අනුමැතිය අවශ්‍ය වේ.`,
      ta: (m) =>
        `அதிகாரி ${m[1]} (${m[2]}) கடவுச்சொல் மீட்டமைப்பு கோரிக்கையை சமர்ப்பித்துள்ளார். கணினி பராமரிப்பாளர் அனுமதி தேவை.`,
    },
    {
      regex: /^Your item requisition (.+) for (\d+) item\(s\) has been submitted for branch review\.$/,
      si: (m) =>
        `භාණ්ඩ ${m[2]}ක් සඳහා ඔබගේ භාණ්ඩ ඉල්ලීම (${m[1]}) අංශ සමාලෝචනය සඳහා ඉදිරිපත් කරන ලදී.`,
      ta: (m) =>
        `${m[2]} பொருட்களுக்கான உங்கள் கோரிக்கை (${m[1]}) பிரிவு மறுஆய்வுக்கு சமர்ப்பிக்கப்பட்டது.`,
    },
    {
      regex: /^(.+) submitted item requisition (.+) \((\d+) item kinds\) requiring your recommendation\.$/,
      si: (m) =>
        `${m[1]} විසින් භාණ්ඩ වර්ග ${m[3]}ක් සඳහා ඉදිරිපත් කළ ${m[2]} භාණ්ඩ ඉල්ලීමට ඔබගේ නිර්දේශය අවශ්‍ය වේ.`,
      ta: (m) =>
        `${m[1]} சமர்ப்பித்த பொருள் கோரிக்கை ${m[2]} (${m[3]} வகை பொருட்கள்) உங்கள் பரிந்துரையை கோருகிறது.`,
    },
    {
      regex: /^Your leave request (.+) \((.+), (.+) days\) has been APPROVED by Higher Authority (.+)\.$/,
      si: (m) =>
        `ඔබගේ නිවාඩු ඉල්ලීම ${m[1]} (${m[2]}, දින ${m[3]}) ඉහළ බලධාරී ${m[4]} විසින් අනුමත කරන ලදී.`,
      ta: (m) =>
        `உங்கள் விடுமுறை கோரிக்கை ${m[1]} (${m[2]}, ${m[3]} நாட்கள்) உயர் அதிகாரி ${m[4]} அவர்களால் அங்கீகரிக்கப்பட்டது.`,
    },
    {
      regex: /^Your leave request (.+) was rejected by (.+) (.+)\. Reason: (.+)$/,
      si: (m) =>
        `ඔබගේ නිවාඩු ඉල්ලීම ${m[1]}, ${m[2]} ${m[3]} විසින් ප්‍රතික්ෂේප කරන ලදී. හේතුව: ${m[4]}`,
      ta: (m) =>
        `உங்கள் விடுமுறை கோரிக்கை ${m[1]}, ${m[2]} ${m[3]} அவர்களால் நிராகரிக்கப்பட்டது. காரணம்: ${m[4]}`,
    },
    {
      regex: /^Your leave request (.+) has been recommended by Section Head (.+) and forwarded to Higher Authority for final decision\.$/,
      si: (m) =>
        `ඔබගේ නිවාඩු ඉල්ලීම ${m[1]} අංශ ප්‍රධානී ${m[2]} විසින් නිර්දේශ කර අවසන් තීරණය සඳහා ඉහළ බලධාරී වෙත යොමු කරන ලදී.`,
      ta: (m) =>
        `உங்கள் விடுமுறை கோரிக்கை ${m[1]} பிரிவுத் தலைவர் ${m[2]} அவர்களால் பரிந்துரைக்கப்பட்டு இறுதி முடிவுக்கு உயர் அதிகாரிக்கு அனுப்பப்பட்டது.`,
    },
    {
      regex: /^Section Head (.+) has recommended leave request (.+) \((.+)\)\. Awaiting your final approval\.$/,
      si: (m) =>
        `අංශ ප්‍රධානී ${m[1]} විසින් ${m[2]} (${m[3]}) නිවාඩු ඉල්ලීම නිර්දේශ කර ඇත. ඔබගේ අවසන් අනුමැතිය අපේක්ෂා කෙරේ.`,
      ta: (m) =>
        `பிரிவுத் தலைவர் ${m[1]} விடுமுறை கோரிக்கை ${m[2]} (${m[3]}) ஐ பரிந்துரைத்துள்ளார். உங்கள் இறுதி ஒப்புதலுக்காகக் காத்திருக்கிறது.`,
    },
    {
      regex: /^Leave request (.+) for (.+) was approved\. You are covering duties from (.+) to (.+)\.$/,
      si: (m) =>
        `${m[2]} සඳහා ${m[1]} නිවාඩු ඉල්ලීම අනුමත විය. ඔබ ${m[3]} සිට ${m[4]} දක්වා රාජකාරි ආවරණය කරයි.`,
      ta: (m) =>
        `${m[2]} க்கான விடுமுறை கோரிக்கை ${m[1]} அங்கீகரிக்கப்பட்டது. ${m[3]} முதல் ${m[4]} வரை நீங்கள் கடமைகளைப் பொறுப்பேற்கிறீர்கள்.`,
    },
    {
      regex: /^The duty assignment "(.+)" has been updated or removed by administration\.$/,
      si: (m) =>
        `"${m[1]}" රාජකාරි පැවරුම පරිපාලනය විසින් යාවත්කාලීන කර හෝ ඉවත් කර ඇත.`,
      ta: (m) =>
        `"${m[1]}" கடமை ஒதுக்கீடு நிர்வாகத்தால் புதுப்பிக்கப்பட்டது அல்லது நீக்கப்பட்டது.`,
    },
    {
      regex: /^Your official account has been verified and activated by System Maintainer (.+)\. You can now log in to the portal\.$/,
      si: (m) =>
        `ඔබගේ නිල ගිණුම පද්ධති නඩත්තුකරු ${m[1]} විසින් සත්‍යාපනය කර සක්‍රීය කරන ලදී. ඔබට දැන් පද්ධතියට පිවිසිය හැක.`,
      ta: (m) =>
        `உங்கள் அதிகாரப்பூர்வ கணக்கு கணினி பராமரிப்பாளர் ${m[1]} அவர்களால் சரிபார்க்கப்பட்டு செயல்படுத்தப்பட்டது. இப்போது நீங்கள் உள்நுழையலாம்.`,
    },
  ];

  for (const p of patterns) {
    const match = message.match(p.regex);
    if (match) {
      translatedMessage = language === 'si' ? p.si(match) : p.ta(match);
      break;
    }
  }

  return {
    title: translatedTitle,
    message: translatedMessage,
  };
}

const API_MESSAGE_MAP: Record<string, { si: string; ta: string }> = {
  'Failed to fetch': {
    si: 'සේවාදායකය සමඟ සම්බන්ධ විය නොහැක. කරුණාකර ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
    ta: 'சேவையகத்தை அணுக முடியவில்லை. உங்கள் பிணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
  },
  'NetworkError when attempting to fetch resource.': {
    si: 'සේවාදායකය සමඟ සම්බන්ධ විය නොහැක. කරුණාකර ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
    ta: 'சேவையகத்தை அணுக முடியவில்லை. உங்கள் பிணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
  },
  'Invalid username or password.': {
    si: 'වලංගු නොවන පරිශීලක නාමයක් හෝ මුරපදයකි.',
    ta: 'தவறான பயனர் பெயர் அல்லது கடவுச்சொல்.',
  },
  'Your account is locked. Please contact the administrator.': {
    si: 'ඔබගේ ගිණුම අගුළු දමා ඇත. කරුණාකර පරිපාලක අමතන්න.',
    ta: 'உங்கள் கணக்கு பூட்டப்பட்டுள்ளது. தயவுசெய்து நிர்வாகியைத் தொடர்பு கொள்ளவும்.',
  },
  'Your account registration is pending review by the System Maintainer. You will be able to log in once activated.': {
    si: 'ඔබගේ ගිණුම් ලියාපදිංචිය පද්ධති නඩත්තුකරුගේ සමාලෝචනය සඳහා අපේක්ෂිතව පවතී. සක්‍රීය කළ පසු ඔබට පිවිසිය හැක.',
    ta: 'உங்கள் கணக்குப் பதிவு கணினி பராமரிப்பாளரின் மறுஆய்வுக்கு நிலுவையில் உள்ளது. செயல்படுத்தப்பட்டதும் உள்நுழையலாம்.',
  },
  'Your account has been deactivated.': {
    si: 'ඔබගේ ගිණුම අක්‍රීය කර ඇත.',
    ta: 'உங்கள் கணக்கு செயலிழக்கப்பட்டுள்ளது.',
  },
  'Access denied. No authorization token provided.': {
    si: 'ප්‍රවේශය ප්‍රතික්ෂේප විය. සත්‍යාපන ටෝකනයක් සපයා නැත.',
    ta: 'அணுகல் மறுக்கப்பட்டது. அங்கீகார டோக்கன் வழங்கப்படவில்லை.',
  },
  'Invalid or expired authorization token.': {
    si: 'සත්‍යාපන සැසිය කල් ඉකුත් වී ඇත. කරුණාකර නැවත පිවිසෙන්න.',
    ta: 'அங்கீகார அமர்வு காலாவதியாகிவிட்டது. தயவுசெய்து மீண்டும் உள்நுழையவும்.',
  },
  'Authentication required.': {
    si: 'සත්‍යාපනය අවශ්‍ය වේ. කරුණාකර පිවිසෙන්න.',
    ta: 'அங்கீகாரம் தேவை. தயவுசெய்து உள்நுழையவும்.',
  },
  'Validation failed': {
    si: 'ආදාන වලංගුකරණය අසාර්ථක විය. කරුණාකර ඇතුළත් කළ දත්ත පරීක්ෂා කරන්න.',
    ta: 'சரிபார்ப்பு தோல்வியடைந்தது. உள்ளிட்ட விவரங்களைச் சரிபார்க்கவும்.',
  },
  'An account with this official email address already exists.': {
    si: 'මෙම නිල විද්‍යුත් තැපැල් ලිපිනයෙන් ගිණුමක් දැනටමත් පවතී.',
    ta: 'இந்த அதிகாரப்பூர்வ மின்னஞ்சல் முகவரியுடன் கணக்கு ஏற்கனவே உள்ளது.',
  },
  'No registered officer found with this official email address.': {
    si: 'මෙම නිල විද්‍යුත් තැපැල් ලිපිනයෙන් ලියාපදිංචි නිලධාරියෙකු හමු නොවීය.',
    ta: 'இந்த அதிகாரப்பூர்வ மின்னஞ்சல் முகவரியுடன் பதிவு செய்யப்பட்ட அதிகாரி இல்லை.',
  },
  'A password reset request has already been submitted and is currently awaiting approval by the System Maintainer.': {
    si: 'මුරපදය යළි සැකසීමේ ඉල්ලීමක් දැනටමත් ඉදිරිපත් කර ඇති අතර පද්ධති නඩත්තුකරුගේ අනුමැතිය අපේක්ෂා කරයි.',
    ta: 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கை ஏற்கனவே சமர்ப்பிக்கப்பட்டு கணினி பராமரிப்பாளர் ஒப்புதலுக்காகக் காத்திருக்கிறது.',
  },
  'Account registration submitted successfully. It is now pending review and activation by the System Maintainer.': {
    si: 'ගිණුම් ලියාපදිංචිය සාර්ථකව ඉදිරිපත් කරන ලදී. එය පද්ධති නඩත්තුකරුගේ සමාලෝචනය සහ සක්‍රීය කිරීම සඳහා අපේක්ෂිතව පවතී.',
    ta: 'கணக்குப் பதிவு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது. இது கணினி பராமரிப்பாளரின் மறுஆய்வு மற்றும் செயல்பாட்டிற்காக நிலுவையில் உள்ளது.',
  },
  'Password reset request submitted successfully. The System Maintainer will review and authorize your request.': {
    si: 'මුරපදය යළි සැකසීමේ ඉල්ලීම සාර්ථකව ඉදිරිපත් කරන ලදී. පද්ධති නඩත්තුකරු ඔබගේ ඉල්ලීම සමාලෝචනය කර අනුමත කරනු ඇත.',
    ta: 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கை வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது. கணினி பராமரிப்பாளர் உங்கள் கோரிக்கையை மதிப்பாய்வு செய்து அனுமதிப்பார்.',
  },
  'Current password does not match.': {
    si: 'වත්මන් මුරපදය නොගැළපේ.',
    ta: 'தற்போதைய கடவுச்சொல் பொருந்தவில்லை.',
  },
  'Password updated successfully.': {
    si: 'මුරපදය සාර්ථකව යාවත්කාලීන කරන ලදී.',
    ta: 'கடவுச்சொல் வெற்றிகரமாக புதுப்பிக்கப்பட்டது.',
  },
  'User not found.': {
    si: 'පරිශීලකයා හමු නොවීය.',
    ta: 'பயனர் கண்டறியப்படவில்லை.',
  },
  'Branch created successfully.': {
    si: 'පාලන අංශය සාර්ථකව නිර්මාණය කරන ලදී.',
    ta: 'நிர்வாகப் பிரிவு வெற்றிகரமாக உருவாக்கப்பட்டது.',
  },
  'Branch updated successfully.': {
    si: 'පාලන අංශය සාර්ථකව යාවත්කාලීන කරන ලදී.',
    ta: 'நிர்வாகப் பிரிவு வெற்றிகரமாக புதுப்பிக்கப்பட்டது.',
  },
  'Item added to catalog successfully.': {
    si: 'භාණ්ඩය නාමාවලියට සාර්ථකව එක් කරන ලදී.',
    ta: 'பொருள் பட்டியலில் வெற்றிகரமாக சேர்க்கப்பட்டது.',
  },
  'Item updated successfully.': {
    si: 'භාණ්ඩ තොරතුරු සාර්ථකව යාවත්කාලීන කරන ලදී.',
    ta: 'பொருள் விவரங்கள் வெற்றிகரமாக புதுப்பிக்கப்பட்டன.',
  },
  'Item not found in catalog.': {
    si: 'නාමාවලිය තුළ භාණ්ඩය හමු නොවීය.',
    ta: 'பட்டியலில் பொருள் கண்டறியப்படவில்லை.',
  },
  'Duty assignment successfully revoked.': {
    si: 'විශේෂ රාජකාරි පැවරුම සාර්ථකව අවලංගු කරන ලදී.',
    ta: 'விசேட கடமை ஒதுக்கீடு வெற்றிகரமாக ரத்து செய்யப்பட்டது.',
  },
  'Developer and Administrator accounts cannot be self-registered. Contact IT Administration for elevated provisioning.': {
    si: 'පද්ධති සංවර්ධක සහ පරිපාලක ගිණුම් ස්වයං-ලියාපදිංචි කළ නොහැක. කරුණාකර තොරතුරු තාක්ෂණ පරිපාලනය අමතන්න.',
    ta: 'உருவாக்குநர் மற்றும் நிர்வாகி கணக்குகளை சுயமாகப் பதிவு செய்ய முடியாது. தகவல் தொழில்நுட்ப நிர்வாகத்தைத் தொடர்பு கொள்ளவும்.',
  },
};

export function translateApiMessageForLanguage(
  message: string,
  language: LanguageCode
): string {
  if (!message || language === 'en') return message;

  const trimmed = message.trim();
  const exact = API_MESSAGE_MAP[trimmed];
  if (exact) return exact[language];

  // Pattern: Request failed with status 500
  const statusMatch = /^Request failed with status (\d+)$/.exec(trimmed);
  if (statusMatch) {
    return language === 'si'
      ? `ඉල්ලීම අසාර්ථක විය (තත්ත්වය ${statusMatch[1]}). කරුණාකර නැවත උත්සාහ කරන්න.`
      : `கோரிக்கை தோல்வியடைந்தது (நிலை ${statusMatch[1]}). தயவுசெய்து மீண்டும் முயற்சிக்கவும்.`;
  }

  // Pattern: Account registration rejected with reason
  const rejectedMatch = /^Your account registration was not approved\. Reason: (.+)$/.exec(trimmed);
  if (rejectedMatch) {
    return language === 'si'
      ? `ඔබගේ ගිණුම් ලියාපදිංචිය අනුමත නොවීය. හේතුව: ${rejectedMatch[1]}`
      : `உங்கள் கணக்குப் பதிவு அங்கீகரிக்கப்படவில்லை. காரணம்: ${rejectedMatch[1]}`;
  }

  // Pattern: Special duty assigned
  const dutyAssignedMatch = /^Special duty "(.+)" assigned successfully\.$/.exec(trimmed);
  if (dutyAssignedMatch) {
    return language === 'si'
      ? `"${dutyAssignedMatch[1]}" විශේෂ රාජකාරිය සාර්ථකව පවරන ලදී.`
      : `"${dutyAssignedMatch[1]}" விசேட கடமை வெற்றிகரமாக ஒதுக்கப்பட்டது.`;
  }

  // Pattern: Requisition submitted / recommended / approved
  const reqSubMatch = /^Requisition (.+) submitted successfully\.$/.exec(trimmed);
  if (reqSubMatch) {
    return language === 'si'
      ? `භාණ්ඩ ඉල්ලීම (${reqSubMatch[1]}) සාර්ථකව ඉදිරිපත් කරන ලදී.`
      : `பொருள் கோரிக்கை (${reqSubMatch[1]}) வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.`;
  }
  const reqRecMatch = /^Requisition (.+) recommended successfully\.$/.exec(trimmed);
  if (reqRecMatch) {
    return language === 'si'
      ? `භාණ්ඩ ඉල්ලීම (${reqRecMatch[1]}) සාර්ථකව නිර්දේශ කරන ලදී.`
      : `பொருள் கோரிக்கை (${reqRecMatch[1]}) வெற்றிகரமாக பரிந்துரைக்கப்பட்டது.`;
  }
  const reqAppMatch = /^Requisition (.+) approved for warehouse issue\.$/.exec(trimmed);
  if (reqAppMatch) {
    return language === 'si'
      ? `භාණ්ඩ ඉල්ලීම (${reqAppMatch[1]}) ගබඩාවෙන් නිකුත් කිරීම සඳහා අනුමත කරන ලදී.`
      : `பொருள் கோரிக்கை (${reqAppMatch[1]}) களஞ்சிய விநியோகத்திற்கு அங்கீகரிக்கப்பட்டது.`;
  }

  // Pattern: Stock received
  const stockMatch = /^Stock successfully received\. Current balance: (.+) (.+)\.$/.exec(trimmed);
  if (stockMatch) {
    return language === 'si'
      ? `තොගය සාර්ථකව ලැබුණි. වත්මන් ශේෂය: ${stockMatch[1]} ${stockMatch[2]}.`
      : `இருப்பு வெற்றிகரமாக பெறப்பட்டது. தற்போதைய இருப்பு: ${stockMatch[1]} ${stockMatch[2]}.`;
  }

  // Pattern: Forbidden permission messages
  if (trimmed.startsWith('Forbidden')) {
    return language === 'si'
      ? 'අවසර නැත: මෙම ක්‍රියාව සිදු කිරීමට ඔබගේ ගිණුමට අවසර නොමැත.'
      : 'அனுமதி மறுக்கப்பட்டது: இந்தச் செயலைச் செய்ய உங்கள் கணக்கிற்கு அனுமதி இல்லை.';
  }

  return message;
}
