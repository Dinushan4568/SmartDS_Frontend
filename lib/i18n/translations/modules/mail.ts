const en = {
  // Header & navigation
  breadcrumbGroup: 'Operations Subsystems',
  breadcrumbSub: 'Postal & Letter Management (FRM)',
  pageTitle: 'Postal & Inward Letter Registry',
  refreshing: 'Refreshing…',
  registerButton: 'Register Inward Letter',

  // Access restricted
  accessRestrictedTitle: 'Postal Registry Access Restricted',
  accessRestrictedDesc:
    'Access to the Inward Mail Registry and Call-up Diary is restricted to Mail Clerks, Section Heads, and authorized administrative staff.',
  returnToDashboard: 'Return to My Dashboard',

  // Feedback & errors
  registerSuccess: 'Incoming mail registered successfully.',
  registerSuccessWithCode:
    'Mail registered with barcode {barcode} and tracking number {trackingNumber}.',
  registerFailed: 'Registration failed.',
  loadError: 'Failed to load postal registry data.',

  // KPI cards
  'kpi.receivedToday': 'Received Today',
  'kpi.receivedTodaySub': 'Daily inward intake',
  'kpi.pendingAllocation': 'Pending Branch Allocation',
  'kpi.pendingAllocationSub': 'Awaiting section assignment',
  'kpi.callUpReminders': 'Call-up Diary Reminders',
  'kpi.callUpRemindersSub': 'Action deadlines active',
  'kpi.barcodesGenerated': 'Barcodes Generated',
  'kpi.barcodesGeneratedSub': 'Tracking labels assigned',

  // Table & rows
  tableTitle: 'Recent Inward Letters & Correspondence',
  tableAria: 'Recent inward letters and correspondence',
  'table.trackingBarcode': 'Tracking Code & Barcode',
  'table.senderSubject': 'Sender & Subject',
  'table.branchClerk': 'Target Branch & Assigned Clerk',
  'table.callUpDue': 'Call-up Due',
  barcodeLabel: 'Barcode: {barcode}',
  clerkAssigned: 'Clerk: {name}',
  pendingAllocation: 'Pending Allocation',
  emptyState: 'No inward letters recorded yet.',

  // Search, filter & reports labels
  searchPlaceholder: 'Search by tracking number, barcode, sender, or subject…',
  filterByBranch: 'Filter by branch',
  filterByStatus: 'Filter by status',
  allBranches: 'All Branches',
  allStatuses: 'All Statuses',
  summaryReport: 'Postal Registry Summary',
  callUpDiaryTitle: 'Call-up Diary',

  // Mail statuses
  'status.RECEIVED': 'Received',
  'status.DISPATCHED_TO_BRANCH': 'Dispatched to Branch',
  'status.ALLOCATED_TO_OFFICER': 'Allocated to Officer',
  'status.IN_PROGRESS': 'In Progress',
  'status.ACTION_TAKEN': 'Action Taken',
  'status.PENDING': 'Pending',
  'status.COMPLETED': 'Completed',
  'status.CLOSED': 'Closed',
  'status.ARCHIVED': 'Archived',

  // Standard destination branches
  'branches.administration': 'Administration Branch',
  'branches.accountsFinance': 'Accounts & Finance',
  'branches.planningDevelopment': 'Planning & Development',
  'branches.landHousing': 'Land & Housing Branch',
  'branches.samurdhiWelfare': 'Samurdhi & Social Welfare',

  // Registration modal & form
  'modal.title': 'Register Inward Letter',
  'modal.subtitle': 'Log new incoming letter and generate barcode tracking label',
  'form.senderLabel': 'Sender Name / Institute',
  'form.senderPlaceholder': 'e.g. Ministry of Public Administration, or Citizen name',
  'form.subjectLabel': 'Letter Subject / Topic',
  'form.subjectPlaceholder': 'Brief summary of the subject matter',
  'form.destinationBranchLabel': 'Destination Branch',
  'form.registering': 'Registering…',
  'form.submitButton': 'Generate Barcode & Register',
} as const;

type MailKey = keyof typeof en;

const si: Record<MailKey, string> = {
  breadcrumbGroup: 'මෙහෙයුම් උප-පද්ධති',
  breadcrumbSub: 'තැපැල් හා ලිපි ලේඛන කළමනාකරණය (FRM)',
  pageTitle: 'තැපැල් හා ලැබෙන ලිපි ලේඛනය',
  refreshing: 'නැවුම් වෙමින්…',
  registerButton: 'ලැබෙන ලිපිය ලියාපදිංචි කරන්න',

  accessRestrictedTitle: 'තැපැල් ලේඛන ප්‍රවේශය සීමා කර ඇත',
  accessRestrictedDesc:
    'ලැබෙන තැපැල් ලේඛනය සහ කැඳවීම් දිනපොත සඳහා ප්‍රවේශය තැපැල් ලිපිකරුවන්, අංශ ප්‍රධානීන් සහ බලයලත් පරිපාලන කාර්ය මණ්ඩලයට පමණක් සීමා වේ.',
  returnToDashboard: 'මගේ ප්‍රධාන පුවරුව වෙත ආපසු යන්න',

  registerSuccess: 'ලැබෙන ලිපිය සාර්ථකව ලියාපදිංචි කරන ලදී.',
  registerSuccessWithCode:
    'තීරු කේත අංක {barcode} සහ ලුහුබැඳීමේ අංක {trackingNumber} සමඟ ලිපිය ලියාපදිංචි කරන ලදී.',
  registerFailed: 'ලියාපදිංචිය අසාර්ථක විය.',
  loadError: 'තැපැල් ලේඛන දත්ත පූරණය කිරීමට නොහැකි විය.',

  'kpi.receivedToday': 'අද ලැබුණු ලිපි',
  'kpi.receivedTodaySub': 'දෛනික ලැබෙන තැපැල් ප්‍රමාණය',
  'kpi.pendingAllocation': 'අංශ යොමු කිරීම අපේක්ෂිත',
  'kpi.pendingAllocationSub': 'අංශ පැවරීම අපේක්ෂාවෙන්',
  'kpi.callUpReminders': 'කැඳවීම් දිනපොතේ සිහිකැඳවීම්',
  'kpi.callUpRemindersSub': 'ක්‍රියාමාර්ග අවසන් දින සක්‍රීයයි',
  'kpi.barcodesGenerated': 'නිකුත් කළ තීරු කේත',
  'kpi.barcodesGeneratedSub': 'ලුහුබැඳීමේ ලේබල් ලබා දී ඇත',

  tableTitle: 'මෑත කාලීන ලැබෙන ලිපි හා ලියකියවිලි',
  tableAria: 'මෑත කාලීන ලැබෙන ලිපි හා ලියකියවිලි වගුව',
  'table.trackingBarcode': 'ලුහුබැඳීමේ අංකය සහ තීරු කේතය',
  'table.senderSubject': 'එවන්නා සහ විෂය',
  'table.branchClerk': 'ඉලක්ක අංශය සහ පවරන ලද ලිපිකරු',
  'table.callUpDue': 'කැඳවීම් අවසන් දිනය',
  barcodeLabel: 'තීරු කේතය: {barcode}',
  clerkAssigned: 'ලිපිකරු: {name}',
  pendingAllocation: 'පැවරීම අපේක්ෂිතයි',
  emptyState: 'තවමත් ලැබෙන ලිපි කිසිවක් සටහන් වී නොමැත.',

  searchPlaceholder: 'ලුහුබැඳීමේ අංකය, තීරු කේතය, එවන්නා හෝ විෂය අනුව සොයන්න…',
  filterByBranch: 'අංශය අනුව පෙරන්න',
  filterByStatus: 'තත්ත්වය අනුව පෙරන්න',
  allBranches: 'සියලුම අංශ',
  allStatuses: 'සියලුම තත්ත්ව',
  summaryReport: 'තැපැල් ලේඛන සාරාංශය',
  callUpDiaryTitle: 'කැඳවීම් දිනපොත',

  'status.RECEIVED': 'ලැබුණි',
  'status.DISPATCHED_TO_BRANCH': 'අංශයට යොමු කළා',
  'status.ALLOCATED_TO_OFFICER': 'නිලධාරියෙකුට පවරන ලදී',
  'status.IN_PROGRESS': 'ක්‍රියාත්මක වෙමින්',
  'status.ACTION_TAKEN': 'ක්‍රියාමාර්ග ගත්තා',
  'status.PENDING': 'අපේක්ෂිත',
  'status.COMPLETED': 'සම්පූර්ණයි',
  'status.CLOSED': 'වසා දැමුවා',
  'status.ARCHIVED': 'සංරක්ෂිතයි',

  'branches.administration': 'පරිපාලන අංශය',
  'branches.accountsFinance': 'ගිණුම් හා මූල්‍ය අංශය',
  'branches.planningDevelopment': 'සැලසුම් හා සංවර්ධන අංශය',
  'branches.landHousing': 'ඉඩම් හා නිවාස අංශය',
  'branches.samurdhiWelfare': 'සමෘද්ධි හා සමාජ සුබසාධන අංශය',

  'modal.title': 'ලැබෙන ලිපිය ලියාපදිංචි කරන්න',
  'modal.subtitle': 'නව ලැබෙන ලිපිය සටහන් කර තීරු කේත ලුහුබැඳීමේ ලේබලය නිකුත් කරන්න',
  'form.senderLabel': 'එවන්නාගේ නම / ආයතනය',
  'form.senderPlaceholder': 'උදා: රාජ්‍ය පරිපාලන අමාත්‍යාංශය, හෝ පුරවැසියෙකුගේ නම',
  'form.subjectLabel': 'ලිපියේ විෂය / මාතෘකාව',
  'form.subjectPlaceholder': 'විෂය කරුණ පිළිබඳ කෙටි සාරාංශයක්',
  'form.destinationBranchLabel': 'යොමු කරන අංශය',
  'form.registering': 'ලියාපදිංචි වෙමින්…',
  'form.submitButton': 'තීරු කේතය සාදා ලියාපදිංචි කරන්න',
};

const ta: Record<MailKey, string> = {
  breadcrumbGroup: 'செயல்பாட்டு துணைத் தொகுதிகள்',
  breadcrumbSub: 'தபால் & கடித முகாமைத்துவம் (FRM)',
  pageTitle: 'தபால் & உள்வரும் கடிதப் பதிவேடு',
  refreshing: 'புதுப்பிக்கப்படுகிறது…',
  registerButton: 'உள்வரும் கடிதத்தைப் பதிவு செய்',

  accessRestrictedTitle: 'தபால் பதிவேடு அணுகல் வரையறுக்கப்பட்டுள்ளது',
  accessRestrictedDesc:
    'உள்வரும் தபால் பதிவேடு மற்றும் நினைவூட்டல் நாட்குறிப்புக்கான அணுகல் தபால் எழுத்தர்கள், பிரிவுத் தலைவர்கள் மற்றும் அங்கீகரிக்கப்பட்ட நிர்வாக ஊழியர்களுக்கு மட்டுமே வரையறுக்கப்பட்டுள்ளது.',
  returnToDashboard: 'எனது முதன்மைப் பலகைக்குத் திரும்பு',

  registerSuccess: 'உள்வரும் கடிதம் வெற்றிகரமாகப் பதிவு செய்யப்பட்டது.',
  registerSuccessWithCode:
    'பார்கோடு {barcode} மற்றும் கண்காணிப்பு எண் {trackingNumber} உடன் கடிதம் பதிவு செய்யப்பட்டது.',
  registerFailed: 'பதிவு தோல்வியடைந்தது.',
  loadError: 'தபால் பதிவேடு தரவை ஏற்ற முடியவில்லை.',

  'kpi.receivedToday': 'இன்று பெறப்பட்டவை',
  'kpi.receivedTodaySub': 'தினசரி உள்வரும் தபால்கள்',
  'kpi.pendingAllocation': 'பிரிவு ஒதுக்கீடு நிலுவை',
  'kpi.pendingAllocationSub': 'பிரிவு ஒதுக்கீட்டிற்காகக் காத்திருக்கிறது',
  'kpi.callUpReminders': 'நினைவூட்டல் நாட்குறிப்பு எச்சரிக்கைகள்',
  'kpi.callUpRemindersSub': 'செயல் காலக்கெடுக்கள் செயலில் உள்ளன',
  'kpi.barcodesGenerated': 'உருவாக்கப்பட்ட பார்கோடுகள்',
  'kpi.barcodesGeneratedSub': 'கண்காணிப்பு அடையாளங்கள் வழங்கப்பட்டன',

  tableTitle: 'சமீபத்திய உள்வரும் கடிதங்கள் & தொடர்பாடல்கள்',
  tableAria: 'சமீபத்திய உள்வரும் கடிதங்கள் மற்றும் தொடர்பாடல்கள் அட்டவணை',
  'table.trackingBarcode': 'கண்காணிப்பு எண் & பார்கோடு',
  'table.senderSubject': 'அனுப்புநர் & பொருள்',
  'table.branchClerk': 'இலக்கு பிரிவு & ஒதுக்கப்பட்ட எழுத்தர்',
  'table.callUpDue': 'நினைவூட்டல் திகதி',
  barcodeLabel: 'பார்கோடு: {barcode}',
  clerkAssigned: 'எழுத்தர்: {name}',
  pendingAllocation: 'ஒதுக்கீடு நிலுவையில்',
  emptyState: 'உள்வரும் கடிதங்கள் எதுவும் இதுவரை பதிவாகவில்லை.',

  searchPlaceholder: 'கண்காணிப்பு எண், பார்கோடு, அனுப்புநர் அல்லது பொருள் மூலம் தேடு…',
  filterByBranch: 'பிரிவு வாரியாக வடிகட்டு',
  filterByStatus: 'நிலை வாரியாக வடிகட்டு',
  allBranches: 'அனைத்து பிரிவுகளும்',
  allStatuses: 'அனைத்து நிலைகளும்',
  summaryReport: 'தபால் பதிவேடு சுருக்கம்',
  callUpDiaryTitle: 'நினைவூட்டல் நாட்குறிப்பு',

  'status.RECEIVED': 'பெறப்பட்டது',
  'status.DISPATCHED_TO_BRANCH': 'பிரிவுக்கு அனுப்பப்பட்டது',
  'status.ALLOCATED_TO_OFFICER': 'அதிகாரிக்கு ஒதுக்கப்பட்டது',
  'status.IN_PROGRESS': 'நடைபெறுகிறது',
  'status.ACTION_TAKEN': 'நடவடிக்கை எடுக்கப்பட்டது',
  'status.PENDING': 'நிலுவையில்',
  'status.COMPLETED': 'முடிவடைந்தது',
  'status.CLOSED': 'மூடப்பட்டது',
  'status.ARCHIVED': 'காப்பகப்படுத்தப்பட்டது',

  'branches.administration': 'நிர்வாகப் பிரிவு',
  'branches.accountsFinance': 'கணக்குகள் & நிதிப் பிரிவு',
  'branches.planningDevelopment': 'திட்டமிடல் & அபிவிருத்திப் பிரிவு',
  'branches.landHousing': 'காணி & வீடமைப்புப் பிரிவு',
  'branches.samurdhiWelfare': 'சமுர்த்தி & சமூக நலப் பிரிவு',

  'modal.title': 'உள்வரும் கடிதத்தைப் பதிவு செய்',
  'modal.subtitle': 'புதிய உள்வரும் கடிதத்தைப் பதிவு செய்து பார்கோடு கண்காணிப்பு அடையாளத்தை உருவாக்கவும்',
  'form.senderLabel': 'அனுப்புநர் பெயர் / நிறுவனம்',
  'form.senderPlaceholder': 'உதா: பொது நிர்வாக அமைச்சு, அல்லது பொதுமகன் பெயர்',
  'form.subjectLabel': 'கடிதத்தின் பொருள் / தலைப்பு',
  'form.subjectPlaceholder': 'கடித விடயத்தின் சுருக்கமான விளக்கம்',
  'form.destinationBranchLabel': 'சேருமிடப் பிரிவு',
  'form.registering': 'பதிவு செய்யப்படுகிறது…',
  'form.submitButton': 'பார்கோடு உருவாக்கி பதிவு செய்',
};

export const mailTranslations = { en, si, ta };
