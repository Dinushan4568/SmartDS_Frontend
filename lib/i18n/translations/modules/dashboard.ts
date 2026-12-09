const en = {
  // Header & Greeting
  breadcrumbOrg: 'Divisional Secretariat Administration',
  breadcrumbDivision: 'Sooriyawewa Division',
  welcomeTitle: 'Welcome, {name}',
  dutyBadge: 'Duty: {title}',
  defaultDesignation: 'Divisional Administrative Staff',
  defaultBranch: 'Central Office',
  refreshing: 'Refreshing…',
  specialDutiesBtn: 'Special Duties',
  manageOfficersBtn: 'Manage Officers',
  storeOperationsBtn: 'Store Operations',
  postalRegistryBtn: 'Postal Registry',
  annualRegisterBtn: 'Annual Register',

  // Shared Quick Hub
  myLeaveBalanceTitle: 'My Leave Balance',
  viewLeaveStatusCta: 'View Leave Status',

  // Storekeeper Specialized View
  'storekeeper.catalogItems': 'Catalog Items',
  'storekeeper.catalogItemsSub': 'Active stock inventory',
  'storekeeper.lowStockAlerts': 'Low Stock Alerts',
  'storekeeper.lowStockAlertsSub': 'Items below reorder point',
  'storekeeper.pendingRequisitions': 'Pending Requisitions',
  'storekeeper.pendingRequisitionsSub': 'Awaiting issuance to staff',
  'storekeeper.storeHealth': 'Store Health',
  'storekeeper.optimalHealth': '{percent}% Optimal',
  'storekeeper.storeHealthSub': 'Warehouse ledger verified',
  'storekeeper.hubTitle': 'Storekeeper Daily Operations',
  'storekeeper.hubSubtitle':
    'Quick access tools for stationery distribution and warehouse ledger',
  'storekeeper.inventoryCardTitle': 'Inventory & Store Management',
  'storekeeper.inventoryCardDesc':
    'Manage stock balances, register new catalog receipts, and process branch requisition requests.',
  'storekeeper.inventoryCardCta': 'Open Store Ledger',
  'storekeeper.leaveCardDesc':
    'Submit personal leave applications and track remaining casual and medical balance.',

  // Leave Clerk Specialized View
  'leaveClerk.quotaStandard': 'Quota Standard',
  'leaveClerk.quotaStandardValue': '{days} Days',
  'leaveClerk.quotaStandardSub': '{casual} Casual + {medical} Medical',
  'leaveClerk.staffAccounts': 'Staff Accounts',
  'leaveClerk.staffAccountsSub': 'Registered divisional officers',
  'leaveClerk.ledgerYear': 'Ledger Year',
  'leaveClerk.ledgerYearSub': 'Current annual period',
  'leaveClerk.compliance': 'Compliance',
  'leaveClerk.complianceSub': 'Establishment Code enforced',
  'leaveClerk.hubTitle': 'Leave Clerk Operations',
  'leaveClerk.hubSubtitle':
    'Manage divisional leave registers, ledger entries, and audit compliance',
  'leaveClerk.registerCardTitle': 'Annual Leave Register',
  'leaveClerk.registerCardDesc':
    'Inspect 45-day entitlement balances, past leave history, and official register ledgers.',
  'leaveClerk.registerCardCta': 'Open Register',
  'leaveClerk.queueCardTitle': 'Review Leave Queue',
  'leaveClerk.queueCardDesc':
    'Track leaves moving between Section Head recommendations and Staff Officer approvals.',
  'leaveClerk.queueCardCta': 'Review Queue',
  'leaveClerk.myLeavesCardTitle': 'My Leaves & Apply',
  'leaveClerk.myLeavesCardDesc':
    'Apply for casual, medical, or official duty leave and check personal balances.',
  'leaveClerk.myLeavesCardCta': 'My Leave Record',

  // Mail Clerk Specialized View
  'mailClerk.inwardToday': 'Inward Today',
  'mailClerk.inwardTodaySub': 'Registered letters intake',
  'mailClerk.branchRouting': 'Branch Routing',
  'mailClerk.branchRoutingSub': 'Awaiting branch assignment',
  'mailClerk.callUpReminders': 'Call-up Reminders',
  'mailClerk.callUpRemindersSub': 'Urgent deadlines this week',
  'mailClerk.slaCompliance': 'SLA Compliance',
  'mailClerk.slaComplianceSub': 'On-schedule dispatch rate',
  'mailClerk.hubTitle': 'Postal & Letter Desk Operations',
  'mailClerk.hubSubtitle':
    'Record incoming mail, track delivery files, and manage Call-up Diary',
  'mailClerk.registryCardTitle': 'Postal Intake & Registry',
  'mailClerk.registryCardDesc':
    'Log new inward postal items, record sender details, and print official barcode receipts.',
  'mailClerk.registryCardCta': 'Open Postal Registry',
  'mailClerk.leaveCardDesc':
    'View personal leave records and submit leave applications to supervisory officers.',

  // Standard / Admin KPIs
  'kpi.totalAccounts': 'Total Accounts',
  'kpi.totalAccountsSub': 'Active across all roles',
  'kpi.assignedOfficers': 'Assigned Officers',
  'kpi.assignedOfficersSub': 'Profiles linked to branches',
  'kpi.divisionalBranches': 'Divisional Branches',
  'kpi.divisionalBranchesSub': 'Administrative units configured',
  'kpi.hostEnvironment': 'Host Environment',
  'kpi.dbOnline': '{db} Online',

  // Special Duty Holders Spotlight
  'dutyHolders.title': 'Special Duty Holders (3 Designated Roles)',
  'dutyHolders.subtitle':
    'Registered employees holding specialized divisional operational assignments',
  'dutyHolders.manageLink': 'Manage Duty Assignments',
  'dutyHolders.storekeeperBadge': 'Storekeeper (ගබඩා භාරකරු)',
  'dutyHolders.inventoryTag': 'Inventory (STR)',
  'dutyHolders.defaultStorekeeper': 'Ruwan Rajapaksha',
  'dutyHolders.storekeeperDesc': 'Stationery ledger & warehouse requisitions',
  'dutyHolders.storeDeskLink': 'Store Desk',
  'dutyHolders.leaveClerkBadge': 'Leave Clerk (නිවාඩු ලිපිකරු)',
  'dutyHolders.leavesTag': 'Leaves (FPS)',
  'dutyHolders.defaultLeaveClerk': 'Nadeesha Gunathilaka',
  'dutyHolders.leaveClerkDesc': '45-day quotas & annual leave register',
  'dutyHolders.leaveRegisterLink': 'Leave Register',
  'dutyHolders.mailClerkBadge': 'Mail Clerk (තැපැල් ලිපිකරු)',
  'dutyHolders.postalTag': 'Postal (FRM)',
  'dutyHolders.defaultMailClerk': 'Thilini Kariyawasam',
  'dutyHolders.mailClerkDesc': 'Inward registration & Call-up Diary',
  'dutyHolders.baseRole': 'Base: {role}',

  // 10 System Roles Summary Matrix
  'rolesMatrix.title': '10 System Roles (Unchanged Base System Hierarchy)',
  'rolesMatrix.subtitle':
    'Base role architecture remains preserved while duty assignments customize individual workspaces',
  'rolesMatrix.link': 'Permission Matrix',

  // Recent Security Audit Logs
  'audit.title': 'Recent Security Audit Logs',
  'audit.liveActivity': 'Live PostgreSQL Activity',
  'audit.fullTrail': 'Full Audit Trail',
  'audit.exploreAll': 'Explore All Logs in Paginated Audit Trail',
  'audit.empty': 'No audit events recorded yet.',
  'audit.colAction': 'Event Action',
  'audit.colOfficerUser': 'Officer / User',
  'audit.colTimestamp': 'Timestamp',
  'audit.systemActor': 'System',
} as const;

type DashboardKey = keyof typeof en;

const si: Record<DashboardKey, string> = {
  // Header & Greeting
  breadcrumbOrg: 'ප්‍රාදේශීය ලේකම් කාර්යාල පරිපාලනය',
  breadcrumbDivision: 'සූරියවැව කොට්ඨාසය',
  welcomeTitle: 'ආයුබෝවන්, {name}',
  dutyBadge: 'රාජකාරිය: {title}',
  defaultDesignation: 'ප්‍රාදේශීය පාලන කාර්ය මණ්ඩලය',
  defaultBranch: 'මධ්‍යම කාර්යාලය',
  refreshing: 'නැවුම් වෙමින්…',
  specialDutiesBtn: 'විශේෂ රාජකාරි',
  manageOfficersBtn: 'නිලධාරීන් කළමනාකරණය',
  storeOperationsBtn: 'ගබඩා මෙහෙයුම්',
  postalRegistryBtn: 'තැපැල් ලේඛනය',
  annualRegisterBtn: 'වාර්ෂික ලේඛනය',

  // Shared Quick Hub
  myLeaveBalanceTitle: 'මගේ නිවාඩු ශේෂය',
  viewLeaveStatusCta: 'නිවාඩු තත්ත්වය බලන්න',

  // Storekeeper Specialized View
  'storekeeper.catalogItems': 'නාමාවලි භාණ්ඩ',
  'storekeeper.catalogItemsSub': 'සක්‍රීය ගබඩා තොගය',
  'storekeeper.lowStockAlerts': 'අඩු තොග අනතුරු ඇඟවීම්',
  'storekeeper.lowStockAlertsSub': 'නැවත ඇණවුම් මට්ටමට අඩු භාණ්ඩ',
  'storekeeper.pendingRequisitions': 'අපේක්ෂිත භාණ්ඩ ඉල්ලීම්',
  'storekeeper.pendingRequisitionsSub': 'කාර්ය මණ්ඩලයට නිකුත් කිරීමට ඇත',
  'storekeeper.storeHealth': 'ගබඩා තත්ත්වය',
  'storekeeper.optimalHealth': '{percent}% ප්‍රශස්තයි',
  'storekeeper.storeHealthSub': 'ගබඩා ලේඛනය සත්‍යාපනය කර ඇත',
  'storekeeper.hubTitle': 'ගබඩා භාරකරුගේ දෛනික මෙහෙයුම්',
  'storekeeper.hubSubtitle':
    'ලිපිද්‍රව්‍ය බෙදාහැරීම සහ ගබඩා ලේඛනය සඳහා ක්ෂණික ප්‍රවේශ මෙවලම්',
  'storekeeper.inventoryCardTitle': 'භාණ්ඩ හා ගබඩා කළමනාකරණය',
  'storekeeper.inventoryCardDesc':
    'තොග ශේෂ කළමනාකරණය, නව භාණ්ඩ ලැබීම් ලියාපදිංචි කිරීම සහ අංශ ඉල්ලීම් සැකසීම.',
  'storekeeper.inventoryCardCta': 'ගබඩා ලේඛනය විවෘත කරන්න',
  'storekeeper.leaveCardDesc':
    'පුද්ගලික නිවාඩු අයදුම්පත් ඉදිරිපත් කර ඉතිරි අනියම් සහ අසනීප නිවාඩු ශේෂය පරීක්ෂා කරන්න.',

  // Leave Clerk Specialized View
  'leaveClerk.quotaStandard': 'නිවාඩු කෝටා ප්‍රමිතිය',
  'leaveClerk.quotaStandardValue': 'දින {days}',
  'leaveClerk.quotaStandardSub': 'අනියම් {casual} + අසනීප {medical}',
  'leaveClerk.staffAccounts': 'කාර්ය මණ්ඩල ගිණුම්',
  'leaveClerk.staffAccountsSub': 'ලියාපදිංචි කොට්ඨාස නිලධාරීන්',
  'leaveClerk.ledgerYear': 'ලේඛන වර්ෂය',
  'leaveClerk.ledgerYearSub': 'වත්මන් වාර්ෂික කාලසීමාව',
  'leaveClerk.compliance': 'අනුකූලතාව',
  'leaveClerk.complianceSub': 'ආයතන සංග්‍රහය ක්‍රියාත්මකයි',
  'leaveClerk.hubTitle': 'නිවාඩු ලිපිකරු මෙහෙයුම්',
  'leaveClerk.hubSubtitle':
    'කොට්ඨාස නිවාඩු ලේඛන, සටහන් සහ විගණන අනුකූලතාව කළමනාකරණය කරන්න',
  'leaveClerk.registerCardTitle': 'වාර්ෂික නිවාඩු ලේඛනය',
  'leaveClerk.registerCardDesc':
    'දින 45 හිමිකම් ශේෂයන්, පෙර නිවාඩු ඉතිහාසය සහ නිල ලේඛන පරීක්ෂා කරන්න.',
  'leaveClerk.registerCardCta': 'ලේඛනය විවෘත කරන්න',
  'leaveClerk.queueCardTitle': 'නිවාඩු පෝලිම සමාලෝචනය',
  'leaveClerk.queueCardDesc':
    'අංශ ප්‍රධානී නිර්දේශ සහ මාණ්ඩලික නිලධාරී අනුමැතිය අතර ගමන් කරන නිවාඩු නිරීක්ෂණය කරන්න.',
  'leaveClerk.queueCardCta': 'පෝලිම සමාලෝචනය කරන්න',
  'leaveClerk.myLeavesCardTitle': 'මගේ නිවාඩු සහ අයදුම්',
  'leaveClerk.myLeavesCardDesc':
    'අනියම්, අසනීප හෝ නිල රාජකාරි නිවාඩු සඳහා අයදුම් කර පුද්ගලික ශේෂය පරීක්ෂා කරන්න.',
  'leaveClerk.myLeavesCardCta': 'මගේ නිවාඩු වාර්තාව',

  // Mail Clerk Specialized View
  'mailClerk.inwardToday': 'අද ලැබුණු තැපැල්',
  'mailClerk.inwardTodaySub': 'ලියාපදිංචි කළ ලිපි ප්‍රමාණය',
  'mailClerk.branchRouting': 'අංශ යොමු කිරීම',
  'mailClerk.branchRoutingSub': 'අංශ පැවරීම අපේක්ෂිතයි',
  'mailClerk.callUpReminders': 'කැඳවීම් සිහිකැඳවීම්',
  'mailClerk.callUpRemindersSub': 'මෙම සතියේ හදිසි අවසන් දින',
  'mailClerk.slaCompliance': 'සේවා කාල අනුකූලතාව (SLA)',
  'mailClerk.slaComplianceSub': 'නියමිත වේලාවට යොමු කිරීමේ අනුපාතය',
  'mailClerk.hubTitle': 'තැපැල් හා ලිපි අංශ මෙහෙයුම්',
  'mailClerk.hubSubtitle':
    'ලැබෙන තැපැල් සටහන් කිරීම, ලිපි ගොනු අධීක්ෂණය සහ කැඳවීම් දිනපොත කළමනාකරණය',
  'mailClerk.registryCardTitle': 'තැපැල් ලියාපදිංචිය හා ලේඛනය',
  'mailClerk.registryCardDesc':
    'නව ලැබෙන තැපැල් අයිතම ඇතුළත් කිරීම, යවන්නාගේ විස්තර සටහන් කිරීම සහ නිල තීරු කේත රිසිට්පත් මුද්‍රණය.',
  'mailClerk.registryCardCta': 'තැපැල් ලේඛනය විවෘත කරන්න',
  'mailClerk.leaveCardDesc':
    'පුද්ගලික නිවාඩු වාර්තා බලා අධීක්ෂණ නිලධාරීන් වෙත නිවාඩු අයදුම්පත් ඉදිරිපත් කරන්න.',

  // Standard / Admin KPIs
  'kpi.totalAccounts': 'මුළු ගිණුම්',
  'kpi.totalAccountsSub': 'සියලුම භූමිකා හරහා සක්‍රීයයි',
  'kpi.assignedOfficers': 'පවරන ලද නිලධාරීන්',
  'kpi.assignedOfficersSub': 'පාලන අංශවලට සම්බන්ධ පැතිකඩ',
  'kpi.divisionalBranches': 'පාලන අංශ',
  'kpi.divisionalBranchesSub': 'වින්‍යාස කළ පරිපාලන ඒකක',
  'kpi.hostEnvironment': 'සේවාදායක පරිසරය',
  'kpi.dbOnline': '{db} සබැඳිව ඇත',

  // Special Duty Holders Spotlight
  'dutyHolders.title': 'විශේෂ රාජකාරි දරන්නන් (නම් කළ භූමිකා 3)',
  'dutyHolders.subtitle':
    'විශේෂිත කොට්ඨාස මෙහෙයුම් පැවරුම් දරන ලියාපදිංචි නිලධාරීන්',
  'dutyHolders.manageLink': 'රාජකාරි පැවරුම් කළමනාකරණය',
  'dutyHolders.storekeeperBadge': 'ගබඩා භාරකරු',
  'dutyHolders.inventoryTag': 'තොග පාලනය (STR)',
  'dutyHolders.defaultStorekeeper': 'රුවන් රාජපක්ෂ',
  'dutyHolders.storekeeperDesc': 'ලිපිද්‍රව්‍ය ලේඛනය සහ ගබඩා ඉල්ලීම්',
  'dutyHolders.storeDeskLink': 'ගබඩා කවුළුව',
  'dutyHolders.leaveClerkBadge': 'නිවාඩු ලිපිකරු',
  'dutyHolders.leavesTag': 'නිවාඩු (FPS)',
  'dutyHolders.defaultLeaveClerk': 'නදීෂා ගුණතිලක',
  'dutyHolders.leaveClerkDesc': 'දින 45 කෝටා සහ වාර්ෂික නිවාඩු ලේඛනය',
  'dutyHolders.leaveRegisterLink': 'නිවාඩු ලේඛනය',
  'dutyHolders.mailClerkBadge': 'තැපැල් ලිපිකරු',
  'dutyHolders.postalTag': 'තැපැල් (FRM)',
  'dutyHolders.defaultMailClerk': 'තිළිණි කාරියවසම්',
  'dutyHolders.mailClerkDesc': 'ලැබෙන තැපැල් ලියාපදිංචිය සහ කැඳවීම් දිනපොත',
  'dutyHolders.baseRole': 'මූලික භූමිකාව: {role}',

  // 10 System Roles Summary Matrix
  'rolesMatrix.title': 'පද්ධති භූමිකා 10 (නොවෙනස් මූලික පද්ධති ධුරාවලිය)',
  'rolesMatrix.subtitle':
    'රාජකාරි පැවරුම් මගින් එක් එක් වැඩබිම් සකස් කරන අතර මූලික භූමිකා ව්‍යුහය සුරක්ෂිතව පවතී',
  'rolesMatrix.link': 'අවසර අනුකෘතිය',

  // Recent Security Audit Logs
  'audit.title': 'මෑතකාලීන ආරක්ෂක විගණන ලේඛන',
  'audit.liveActivity': 'සජීවී PostgreSQL ක්‍රියාකාරකම්',
  'audit.fullTrail': 'සම්පූර්ණ විගණන සටහන',
  'audit.exploreAll': 'පිටුගත විගණන සටහනේ සියලුම ලේඛන ගවේෂණය කරන්න',
  'audit.empty': 'තවම විගණන සිදුවීම් සටහන් වී නොමැත.',
  'audit.colAction': 'සිදුවීම් ක්‍රියාව',
  'audit.colOfficerUser': 'නිලධාරී / පරිශීලක',
  'audit.colTimestamp': 'වේලා මුද්‍රාව',
  'audit.systemActor': 'පද්ධතිය',
};

const ta: Record<DashboardKey, string> = {
  // Header & Greeting
  breadcrumbOrg: 'பிரதேச செயலக நிர்வாகம்',
  breadcrumbDivision: 'சூரியவெவ பிரிவு',
  welcomeTitle: 'வரவேற்கிறோம், {name}',
  dutyBadge: 'கடமை: {title}',
  defaultDesignation: 'பிரதேச நிர்வாகப் பணியாளர்',
  defaultBranch: 'மத்திய அலுவலகம்',
  refreshing: 'புதுப்பிக்கப்படுகிறது…',
  specialDutiesBtn: 'விசேட கடமைகள்',
  manageOfficersBtn: 'அதிகாரிகளை நிர்வகி',
  storeOperationsBtn: 'களஞ்சிய செயல்பாடுகள்',
  postalRegistryBtn: 'தபால் பதிவேடு',
  annualRegisterBtn: 'வருடாந்த பதிவேடு',

  // Shared Quick Hub
  myLeaveBalanceTitle: 'எனது விடுமுறை இருப்பு',
  viewLeaveStatusCta: 'விடுமுறை நிலையைப் பார்',

  // Storekeeper Specialized View
  'storekeeper.catalogItems': 'பட்டியல் பொருட்கள்',
  'storekeeper.catalogItemsSub': 'செயலில் உள்ள களஞ்சிய இருப்பு',
  'storekeeper.lowStockAlerts': 'குறைந்த இருப்பு எச்சரிக்கைகள்',
  'storekeeper.lowStockAlertsSub': 'மீள்-ஆர்டர் நிலைக்குக் கீழே உள்ளவை',
  'storekeeper.pendingRequisitions': 'நிலுவையிலுள்ள கோரிக்கைகள்',
  'storekeeper.pendingRequisitionsSub': 'பணியாளர்களுக்கு வழங்கக் காத்திருக்கின்றன',
  'storekeeper.storeHealth': 'களஞ்சிய நிலை',
  'storekeeper.optimalHealth': '{percent}% சிறந்த நிலை',
  'storekeeper.storeHealthSub': 'களஞ்சியப் பதிவேடு சரிபார்க்கப்பட்டது',
  'storekeeper.hubTitle': 'களஞ்சியப் பொறுப்பாளர் அன்றாட செயல்பாடுகள்',
  'storekeeper.hubSubtitle':
    'எழுதுபொருள் விநியோகம் மற்றும் களஞ்சியப் பதிவேட்டிற்கான விரைவு அணுகல் கருவிகள்',
  'storekeeper.inventoryCardTitle': 'இருப்பு & களஞ்சிய முகாமைத்துவம்',
  'storekeeper.inventoryCardDesc':
    'இருப்பு விவரங்களை நிர்வகித்தல், புதிய பொருள் வரவுகளைப் பதிவு செய்தல் மற்றும் பிரிவு கோரிக்கைகளைச் செயலாக்குதல்.',
  'storekeeper.inventoryCardCta': 'களஞ்சியப் பதிவேட்டைத் திற',
  'storekeeper.leaveCardDesc':
    'தனிப்பட்ட விடுமுறை விண்ணப்பங்களைச் சமர்ப்பித்து மீதமுள்ள சாதாரண மற்றும் மருத்துவ விடுமுறை இருப்பைக் கண்காணிக்கவும்.',

  // Leave Clerk Specialized View
  'leaveClerk.quotaStandard': 'விடுமுறை ஒதுக்கீட்டுத் தரம்',
  'leaveClerk.quotaStandardValue': '{days} நாட்கள்',
  'leaveClerk.quotaStandardSub': '{casual} சாதாரண + {medical} மருத்துவ',
  'leaveClerk.staffAccounts': 'பணியாளர் கணக்குகள்',
  'leaveClerk.staffAccountsSub': 'பதிவு செய்யப்பட்ட பிரதேச அதிகாரிகள்',
  'leaveClerk.ledgerYear': 'பதிவேட்டு ஆண்டு',
  'leaveClerk.ledgerYearSub': 'நடப்பு வருடாந்த காலம்',
  'leaveClerk.compliance': 'இணக்கம்',
  'leaveClerk.complianceSub': 'தாபன விதிக்கோவை நடைமுறையில் உள்ளது',
  'leaveClerk.hubTitle': 'விடுமுறை எழுத்தர் செயல்பாடுகள்',
  'leaveClerk.hubSubtitle':
    'பிரதேச விடுமுறைப் பதிவேடுகள், பதிவு உள்ளீடுகள் மற்றும் தணிக்கை இணக்கத்தை நிர்வகிக்கவும்',
  'leaveClerk.registerCardTitle': 'வருடாந்த விடுமுறைப் பதிவேடு',
  'leaveClerk.registerCardDesc':
    '45-நாள் உரிமை இருப்புகள், கடந்தகால விடுமுறை வரலாறு மற்றும் அதிகாரப்பூர்வ பதிவேடுகளைப் பரிசீலிக்கவும்.',
  'leaveClerk.registerCardCta': 'பதிவேட்டைத் திற',
  'leaveClerk.queueCardTitle': 'விடுமுறை வரிசையை மதிப்பாய்வு செய்',
  'leaveClerk.queueCardDesc':
    'பிரிவுத் தலைவர் பரிந்துரைகளுக்கும் பதவிநிலை அதிகாரி ஒப்புதல்களுக்கும் இடையே செல்லும் விடுமுறைகளைக் கண்காணிக்கவும்.',
  'leaveClerk.queueCardCta': 'வரிசையை மதிப்பாய்வு செய்',
  'leaveClerk.myLeavesCardTitle': 'எனது விடுமுறை & விண்ணப்பம்',
  'leaveClerk.myLeavesCardDesc':
    'சாதாரண, மருத்துவ அல்லது கடமை விடுமுறைக்கு விண்ணப்பித்து தனிப்பட்ட இருப்பைச் சரிபார்க்கவும்.',
  'leaveClerk.myLeavesCardCta': 'எனது விடுமுறைப் பதிவு',

  // Mail Clerk Specialized View
  'mailClerk.inwardToday': 'இன்று வந்த தபால்கள்',
  'mailClerk.inwardTodaySub': 'பதிவு செய்யப்பட்ட கடித வரவு',
  'mailClerk.branchRouting': 'பிரிவு வழிப்படுத்தல்',
  'mailClerk.branchRoutingSub': 'பிரிவு ஒதுக்கீட்டிற்காகக் காத்திருக்கிறது',
  'mailClerk.callUpReminders': 'நினைவூட்டல் அறிவிப்புகள்',
  'mailClerk.callUpRemindersSub': 'இந்த வார அவசர காலக்கெடுகள்',
  'mailClerk.slaCompliance': 'SLA சேவை இணக்கம்',
  'mailClerk.slaComplianceSub': 'நேரத்திற்கு அனுப்பப்பட்ட விகிதம்',
  'mailClerk.hubTitle': 'தபால் & கடிதப் பிரிவு செயல்பாடுகள்',
  'mailClerk.hubSubtitle':
    'உள்வரும் தபால்களைப் பதிவு செய்தல், கோப்புகளைக் கண்காணித்தல் மற்றும் நினைவூட்டல் நாட்குறிப்பை நிர்வகித்தல்',
  'mailClerk.registryCardTitle': 'தபால் வரவு & பதிவேடு',
  'mailClerk.registryCardDesc':
    'புதிய உள்வரும் தபால்களைப் பதிவு செய்தல், அனுப்புநர் விவரங்களைச் சேமித்தல் மற்றும் அதிகாரப்பூர்வ பார்கோடு ரசீதுகளை அச்சிடுதல்.',
  'mailClerk.registryCardCta': 'தபால் பதிவேட்டைத் திற',
  'mailClerk.leaveCardDesc':
    'தனிப்பட்ட விடுமுறைப் பதிவுகளைப் பார்த்து மேற்பார்வை அதிகாரிகளுக்கு விடுமுறை விண்ணப்பங்களைச் சமர்ப்பிக்கவும்.',

  // Standard / Admin KPIs
  'kpi.totalAccounts': 'மொத்த கணக்குகள்',
  'kpi.totalAccountsSub': 'அனைத்து பாத்திரங்களிலும் செயலில்',
  'kpi.assignedOfficers': 'நியமிக்கப்பட்ட அதிகாரிகள்',
  'kpi.assignedOfficersSub': 'பிரிவுகளுடன் இணைக்கப்பட்ட சுயவிவரங்கள்',
  'kpi.divisionalBranches': 'நிர்வாகப் பிரிவுகள்',
  'kpi.divisionalBranchesSub': 'அமைக்கப்பட்ட நிர்வாக அலகுகள்',
  'kpi.hostEnvironment': 'சேவையகச் சூழல்',
  'kpi.dbOnline': '{db} இணைப்பில் உள்ளது',

  // Special Duty Holders Spotlight
  'dutyHolders.title': 'விசேட கடமைப் பொறுப்பாளர்கள் (3 நியமிக்கப்பட்ட பாத்திரங்கள்)',
  'dutyHolders.subtitle':
    'விசேட பிரதேச செயல்பாட்டுக் கடமைகளை வகிக்கும் பதிவு செய்யப்பட்ட ஊழியர்கள்',
  'dutyHolders.manageLink': 'கடமை ஒதுக்கீடுகளை நிர்வகி',
  'dutyHolders.storekeeperBadge': 'களஞ்சியப் பொறுப்பாளர்',
  'dutyHolders.inventoryTag': 'இருப்பு (STR)',
  'dutyHolders.defaultStorekeeper': 'ருவான் ராஜபக்ஷ',
  'dutyHolders.storekeeperDesc': 'எழுதுபொருள் பதிவேடு & களஞ்சிய கோரிக்கைகள்',
  'dutyHolders.storeDeskLink': 'களஞ்சிய மேசை',
  'dutyHolders.leaveClerkBadge': 'விடுமுறை எழுத்தர்',
  'dutyHolders.leavesTag': 'விடுமுறை (FPS)',
  'dutyHolders.defaultLeaveClerk': 'நதீஷா குணதிலக்க',
  'dutyHolders.leaveClerkDesc': '45-நாள் ஒதுக்கீடுகள் & வருடாந்த விடுமுறைப் பதிவேடு',
  'dutyHolders.leaveRegisterLink': 'விடுமுறைப் பதிவேடு',
  'dutyHolders.mailClerkBadge': 'தபால் எழுத்தர்',
  'dutyHolders.postalTag': 'தபால் (FRM)',
  'dutyHolders.defaultMailClerk': 'திலினி காரியவசம்',
  'dutyHolders.mailClerkDesc': 'உள்வரும் பதிவு & நினைவூட்டல் நாட்குறிப்பு',
  'dutyHolders.baseRole': 'அடிப்படை: {role}',

  // 10 System Roles Summary Matrix
  'rolesMatrix.title': '10 கணினி பாத்திரங்கள் (மாறாத அடிப்படை கணினி படிநிலை)',
  'rolesMatrix.subtitle':
    'கடமை ஒதுக்கீடுகள் தனிப்பட்ட பணியிடங்களைத் தனிப்பயனாக்கும்போது அடிப்படை பாத்திர அமைப்பு பாதுகாக்கப்படுகிறது',
  'rolesMatrix.link': 'அனுமதி அணி',

  // Recent Security Audit Logs
  'audit.title': 'சமீபத்திய பாதுகாப்பு தணிக்கை பதிவுகள்',
  'audit.liveActivity': 'நிகழ்நேர PostgreSQL செயல்பாடு',
  'audit.fullTrail': 'முழு தணிக்கை வரலாறு',
  'audit.exploreAll': 'பக்கமிடப்பட்ட தணிக்கை வரலாற்றில் அனைத்து பதிவுகளையும் ஆராய்க',
  'audit.empty': 'தணிக்கை நிகழ்வுகள் எதுவும் இன்னும் பதிவு செய்யப்படவில்லை.',
  'audit.colAction': 'நிகழ்வு செயல்',
  'audit.colOfficerUser': 'அதிகாரி / பயனர்',
  'audit.colTimestamp': 'நேர முத்திரை',
  'audit.systemActor': 'கணினி',
};

export const dashboardTranslations = { en, si, ta };
