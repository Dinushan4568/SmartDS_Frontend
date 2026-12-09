const en = {
  // Header & Section
  breadcrumbAdmin: 'Administration',
  breadcrumbOrgStructure: 'Organizational Structure',
  pageTitle: 'Administrative Branches & Departments',
  addNewBtn: 'Add New Branch',
  configuredUnits: 'Configured Units ({count})',
  itemLabel: 'branches',

  // Branch Card
  officerCountSingle: '{count} Officer',
  officerCount: '{count} Officers',
  noDescription: 'No scope or operational description provided.',
  editDetails: 'Edit Details',
  editAria: 'Edit details for {name}',

  // Empty State
  emptyTitle: 'No branches configured yet',
  emptyDesc:
    'Create administrative units to organize officers, route service workflows, and structure divisional permissions.',
  createFirstBtn: 'Create First Branch',

  // Modal & Form
  editModalTitle: 'Edit Administrative Branch',
  createModalTitle: 'Add New Administrative Branch',
  creating: 'Creating…',
  createBtn: 'Create Branch',
  fieldCode: 'Branch Code',
  fieldCodeAuto: 'Branch Code (Auto Generated)',
  loadingPreview: 'Loading preview…',
  assignedWhenSaved: 'Assigned when saved',
  codePreviewHelp: 'Preview only. The final code is assigned when saved.',
  fieldNameEn: 'Branch Name (English)',
  fieldNameEnPlaceholder: 'e.g. Planning & Development Branch',
  fieldNameSi: 'Branch Name (Sinhala)',
  fieldNameSiPlaceholder: 'e.g. සැලසුම් හා සංවර්ධන අංශය',
  fieldDescriptionPlaceholder: 'Scope of work and responsibilities...',

  // Feedback & Notifications
  loadError: 'Failed to load branches.',
  codePreviewUnavailableTitle: 'Branch code preview unavailable',
  codePreviewUnavailableMsg:
    'The branch code will still be assigned when the branch is saved.',
  updateSuccess: 'Branch updated successfully.',
  createSuccess: 'Branch created successfully.',
  createSuccessWithCode: 'Branch created successfully. Code: {code}.',
  actionFailed: 'Action failed.',
} as const;

type BranchesKey = keyof typeof en;

const si: Record<BranchesKey, string> = {
  // Header & Section
  breadcrumbAdmin: 'පරිපාලනය',
  breadcrumbOrgStructure: 'ආයතනික ව්‍යුහය',
  pageTitle: 'පාලන අංශ සහ දෙපාර්තමේන්තු',
  addNewBtn: 'නව අංශයක් එක් කරන්න',
  configuredUnits: 'වින්‍යාස කළ ඒකක ({count})',
  itemLabel: 'අංශ',

  // Branch Card
  officerCountSingle: 'නිලධාරී {count}',
  officerCount: 'නිලධාරීන් {count}',
  noDescription: 'විෂය පථය හෝ මෙහෙයුම් විස්තරයක් සපයා නොමැත.',
  editDetails: 'විස්තර සංස්කරණය',
  editAria: '{name} හි විස්තර සංස්කරණය කරන්න',

  // Empty State
  emptyTitle: 'තවම පාලන අංශ වින්‍යාස කර නොමැත',
  emptyDesc:
    'නිලධාරීන් සංවිධානය කිරීමට, සේවා ක්‍රියාවලීන් යොමු කිරීමට සහ කොට්ඨාස අවසර ව්‍යුහගත කිරීමට පරිපාලන ඒකක නිර්මාණය කරන්න.',
  createFirstBtn: 'පළමු අංශය නිර්මාණය කරන්න',

  // Modal & Form
  editModalTitle: 'පාලන අංශය සංස්කරණය කරන්න',
  createModalTitle: 'නව පාලන අංශයක් එක් කරන්න',
  creating: 'නිර්මාණය වෙමින්…',
  createBtn: 'අංශය නිර්මාණය කරන්න',
  fieldCode: 'අංශ කේතය',
  fieldCodeAuto: 'අංශ කේතය (ස්වයංක්‍රීයව ජනනය වේ)',
  loadingPreview: 'පෙරදසුන පූරණය වෙමින්…',
  assignedWhenSaved: 'සුරැකීමේදී පවරනු ලැබේ',
  codePreviewHelp: 'පෙරදසුන පමණි. අවසන් කේතය සුරැකීමේදී පවරනු ලැබේ.',
  fieldNameEn: 'අංශයේ නම (ඉංග්‍රීසි)',
  fieldNameEnPlaceholder: 'උදා: Planning & Development Branch',
  fieldNameSi: 'අංශයේ නම (සිංහල)',
  fieldNameSiPlaceholder: 'උදා: සැලසුම් හා සංවර්ධන අංශය',
  fieldDescriptionPlaceholder: 'රාජකාරි විෂය පථය සහ වගකීම්...',

  // Feedback & Notifications
  loadError: 'පාලන අංශ පූරණය කිරීමට අසමත් විය.',
  codePreviewUnavailableTitle: 'අංශ කේත පෙරදසුන ලබා ගත නොහැක',
  codePreviewUnavailableMsg:
    'අංශය සුරැකීමේදී අංශ කේතය ස්වයංක්‍රීයව පවරනු ලැබේ.',
  updateSuccess: 'පාලන අංශය සාර්ථකව යාවත්කාලීන කරන ලදී.',
  createSuccess: 'පාලන අංශය සාර්ථකව නිර්මාණය කරන ලදී.',
  createSuccessWithCode: 'පාලන අංශය සාර්ථකව නිර්මාණය කරන ලදී. කේතය: {code}.',
  actionFailed: 'ක්‍රියාව අසාර්ථක විය.',
};

const ta: Record<BranchesKey, string> = {
  // Header & Section
  breadcrumbAdmin: 'நிர்வாகம்',
  breadcrumbOrgStructure: 'நிறுவன அமைப்பு',
  pageTitle: 'நிர்வாகப் பிரிவுகள் & திணைக்களங்கள்',
  addNewBtn: 'புதிய பிரிவைச் சேர்',
  configuredUnits: 'அமைக்கப்பட்ட அலகுகள் ({count})',
  itemLabel: 'பிரிவுகள்',

  // Branch Card
  officerCountSingle: '{count} அதிகாரி',
  officerCount: '{count} அதிகாரிகள்',
  noDescription: 'செயல்பாட்டு வரம்பு அல்லது விளக்கம் வழங்கப்படவில்லை.',
  editDetails: 'விவரங்களைத் திருத்து',
  editAria: '{name} விவரங்களைத் திருத்து',

  // Empty State
  emptyTitle: 'பிரிவுகள் எதுவும் இன்னும் அமைக்கப்படவில்லை',
  emptyDesc:
    'அதிகாரிகளை ஒழுங்கமைக்க, சேவைப் பணியோட்டங்களை வழிப்படுத்த மற்றும் பிரதேச அனுமதிகளைக் கட்டமைக்க நிர்வாக அலகுகளை உருவாக்கவும்.',
  createFirstBtn: 'முதல் பிரிவை உருவாக்கு',

  // Modal & Form
  editModalTitle: 'நிர்வாகப் பிரிவைத் திருத்து',
  createModalTitle: 'புதிய நிர்வாகப் பிரிவைச் சேர்',
  creating: 'உருவாக்கப்படுகிறது…',
  createBtn: 'பிரிவை உருவாக்கு',
  fieldCode: 'பிரிவுக் குறியீடு',
  fieldCodeAuto: 'பிரிவுக் குறியீடு (தானாக உருவாக்கப்படும்)',
  loadingPreview: 'முன்னோட்டம் ஏற்றப்படுகிறது…',
  assignedWhenSaved: 'சேமிக்கும்போது ஒதுக்கப்படும்',
  codePreviewHelp: 'முன்னோட்டம் மட்டுமே. சேமிக்கும்போது இறுதி குறியீடு ஒதுக்கப்படும்.',
  fieldNameEn: 'பிரிவுப் பெயர் (ஆங்கிலம்)',
  fieldNameEnPlaceholder: 'எ.கா: Planning & Development Branch',
  fieldNameSi: 'பிரிவுப் பெயர் (சிங்களம்)',
  fieldNameSiPlaceholder: 'எ.கா: සැලසුම් හා සංවර්ධන අංශය',
  fieldDescriptionPlaceholder: 'பணி வரம்பு மற்றும் பொறுப்புகள்...',

  // Feedback & Notifications
  loadError: 'பிரிவுகளை ஏற்றுவதில் தோல்வி.',
  codePreviewUnavailableTitle: 'பிரிவுக் குறியீடு முன்னோட்டம் கிடைக்கவில்லை',
  codePreviewUnavailableMsg:
    'பிரிவு சேமிக்கப்படும்போது பிரிவுக் குறியீடு தானாகவே ஒதுக்கப்படும்.',
  updateSuccess: 'பிரிவு வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது.',
  createSuccess: 'பிரிவு வெற்றிகரமாக உருவாக்கப்பட்டது.',
  createSuccessWithCode: 'பிரிவு வெற்றிகரமாக உருவாக்கப்பட்டது. குறியீடு: {code}.',
  actionFailed: 'செயல் தோல்வியடைந்தது.',
};

export const branchesTranslations = { en, si, ta };
