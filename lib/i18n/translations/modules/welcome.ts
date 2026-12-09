const en = {
  // Root loading & 404 utility pages
  loadingSystem: 'Loading OMP ERP System...',
  notFoundTitle: 'Page Not Found',
  notFoundDescription:
    'The requested page could not be found or you may not have permission to access it.',
  returnToDashboard: 'Return to Dashboard',

  // Shared Welcome Branding
  logoAlt: 'SmartDS Logo',
  brandSubtitle: 'Digital Secretariat',
  officeName: 'Sooriyawewa AG Office',

  // Welcome Header
  testAccountsBtn: 'Test Accounts',
  registerBtn: 'Register',
  staffLoginBtn: 'Staff Login',

  // Hero Section
  heroBadge: 'Smart Digital Government · Sri Lanka',
  heroTitleTemplate: 'Simplifying {highlight} Operations.',
  heroTitleHighlight: 'Government',
  heroDescriptionTemplate:
    'SmartDS digitalizes Divisional Secretariat operations with seamless workflows, secure document management, and efficient task coordination for the {office}',
  heroDescriptionOffice: 'Sooriyawewa AG Office, Sri Lanka.',
  ctaStaffSignIn: 'Staff Sign In',
  ctaTestAccounts: 'Test Accounts Directory',
  ctaCreateAccount: 'Create Account',
  pillSecureLabel: 'Secure',
  pillSecureSub: 'Protected data',
  pillEfficientLabel: 'Efficient',
  pillEfficientSub: 'Faster workflows',
  pillConnectedLabel: 'Connected',
  pillConnectedSub: 'Unified operations',
  heroStatApplications: 'Applications',
  heroStatCompliance: 'Compliance',
  heroStatRoles: 'Roles',

  // Dashboard Mockup
  mockupSecureTitle: 'Secure System',
  mockupSecureSub: 'All systems protected',
  mockupMainMenu: 'Main Menu',
  mockupNavDashboard: 'Dashboard',
  mockupNavDocuments: 'Documents',
  mockupNavApplications: 'Applications',
  mockupNavWorkflows: 'Workflows',
  mockupNavReports: 'Reports',
  mockupNavStaff: 'Staff',
  mockupOverviewLabel: 'Divisional Overview',
  mockupServiceSubtitle: 'Public Administration Service',
  mockupLanActive: 'LAN ACTIVE',
  mockupStatAppsLabel: 'Active Applications',
  mockupStatAppsSub: '{percent} this week',
  mockupStatDocsLabel: 'Pending Documents',
  mockupStatDocsSub: '{count} initiated today',
  mockupStatComplianceLabel: 'Compliance YTD',
  mockupStatComplianceSub: '{percent} efficiency',
  mockupWorkflowTitle: 'Application Workflows',
  mockupWorkflowCompliant: '{percent}% compliant',
  mockupDbOnline: 'DB Online',
  mockupPort: 'Port {port}',
  mockupRolesCount: '{count} Roles',
  mockupDocsToastTitle: 'Digital Documents',
  mockupDocsToastSub: 'Processing',

  // Stats Section
  statsSubtitle: 'SmartDS by the numbers',
  statRolesLabel: 'User Roles',
  statRolesSub: 'Role-based access control',
  statOnPremLabel: 'On-Premise',
  statOnPremSub: 'Local government hosting',
  statUptimeLabel: 'Uptime',
  statUptimeSub: 'Reliable & always available',
  statEstablishedLabel: 'Established',

  // Features Section
  featuresEyebrow: 'Core Modules',
  featuresTitle: 'Everything You Need to Run a Modern Secretariat',
  featuresSubtitle:
    'Purpose-built modules for every facet of Divisional Secretariat operations — from mail to staff to projects.',
  badgeComingSoon: 'Coming Soon',
  featurePostalTitle: 'Postal Registry',
  featurePostalDesc:
    'Inward and outward mail tracking with barcode scanning and digital logging.',
  featureLeaveTitle: 'Leave Management',
  featureLeaveDesc:
    'FPS-compliant leave application and approval workflows with automatic balances.',
  featureBranchTitle: 'Branch Administration',
  featureBranchDesc:
    'Manage all administrative branches and sub-offices from a unified control panel.',
  featureStaffTitle: 'Staff & Officers',
  featureStaffDesc:
    'Full staff profiles with role-based access control and permission management.',
  featureStoreTitle: 'Store & Inventory',
  featureStoreDesc:
    'Track store requisitions, consumables and inventory with real-time stock levels.',
  featureProjectTitle: 'Project Monitoring',
  featureProjectDesc:
    'Development project tracking, field plans, and progress reporting dashboards.',

  // Welcome Footer
  footerTagline: 'Divisional Secretariat ERP',
  footerBreadcrumbSecretariat: 'Divisional Secretariat',
  footerCopyright: '© {year} SmartDS · All rights reserved',
} as const;

type WelcomeKey = keyof typeof en;

const si: Record<WelcomeKey, string> = {
  // Root loading & 404 utility pages
  loadingSystem: 'OMP ERP පද්ධතිය පූරණය වෙමින් පවතී...',
  notFoundTitle: 'පිටුව හමු නොවීය',
  notFoundDescription:
    'ඉල්ලූ පිටුව සොයාගත නොහැකි වූ අතර හෝ එයට ප්‍රවේශ වීමට ඔබට අවසර නොමැති විය හැක.',
  returnToDashboard: 'ප්‍රධාන පුවරුවට ආපසු යන්න',

  // Shared Welcome Branding
  logoAlt: 'SmartDS ලාංඡනය',
  brandSubtitle: 'ඩිජිටල් ලේකම් කාර්යාලය',
  officeName: 'සූරියවැව ප්‍රාදේශීය ලේකම් කාර්යාලය',

  // Welcome Header
  testAccountsBtn: 'පරීක්ෂණ ගිණුම්',
  registerBtn: 'ලියාපදිංචි වන්න',
  staffLoginBtn: 'කාර්ය මණ්ඩල පිවිසුම',

  // Hero Section
  heroBadge: 'ස්මාර්ට් ඩිජිටල් රාජ්‍ය සේවය · ශ්‍රී ලංකාව',
  heroTitleTemplate: '{highlight} මෙහෙයුම් සරල කිරීම.',
  heroTitleHighlight: 'රාජ්‍ය',
  heroDescriptionTemplate:
    '{office} සඳහා බාධාවකින් තොර වැඩප්‍රවාහ, ආරක්ෂිත ලේඛන කළමනාකරණය සහ කාර්යක්ෂම කාර්ය සම්බන්ධීකරණය මගින් SmartDS ප්‍රාදේශීය ලේකම් කාර්යාල මෙහෙයුම් ඩිජිටල්කරණය කරයි.',
  heroDescriptionOffice: 'ශ්‍රී ලංකාවේ සූරියවැව ප්‍රාදේශීය ලේකම් කාර්යාලය',
  ctaStaffSignIn: 'කාර්ය මණ්ඩල පිවිසුම',
  ctaTestAccounts: 'පරීක්ෂණ ගිණුම් නාමාවලිය',
  ctaCreateAccount: 'ගිණුමක් සාදන්න',
  pillSecureLabel: 'ආරක්ෂිතයි',
  pillSecureSub: 'සුරක්ෂිත දත්ත',
  pillEfficientLabel: 'කාර්යක්ෂමයි',
  pillEfficientSub: 'වේගවත් වැඩප්‍රවාහ',
  pillConnectedLabel: 'සම්බන්ධිතයි',
  pillConnectedSub: 'ඒකාබද්ධ මෙහෙයුම්',
  heroStatApplications: 'අයදුම්පත්',
  heroStatCompliance: 'අනුකූලතාව',
  heroStatRoles: 'භූමිකා',

  // Dashboard Mockup
  mockupSecureTitle: 'ආරක්ෂිත පද්ධතිය',
  mockupSecureSub: 'සියලු පද්ධති සුරක්ෂිතයි',
  mockupMainMenu: 'ප්‍රධාන මෙනුව',
  mockupNavDashboard: 'ප්‍රධාන පුවරුව',
  mockupNavDocuments: 'ලේඛන',
  mockupNavApplications: 'අයදුම්පත්',
  mockupNavWorkflows: 'වැඩප්‍රවාහ',
  mockupNavReports: 'වාර්තා',
  mockupNavStaff: 'කාර්ය මණ්ඩලය',
  mockupOverviewLabel: 'කොට්ඨාස සාරාංශය',
  mockupServiceSubtitle: 'රාජ්‍ය පරිපාලන සේවය',
  mockupLanActive: 'LAN සක්‍රීයයි',
  mockupStatAppsLabel: 'සක්‍රීය අයදුම්පත්',
  mockupStatAppsSub: 'මෙම සතියේ {percent}',
  mockupStatDocsLabel: 'අපේක්ෂිත ලේඛන',
  mockupStatDocsSub: 'අද ආරම්භ කළ {count}',
  mockupStatComplianceLabel: 'වාර්ෂික අනුකූලතාව',
  mockupStatComplianceSub: '{percent} කාර්යක්ෂමතාව',
  mockupWorkflowTitle: 'අයදුම්පත් වැඩප්‍රවාහ',
  mockupWorkflowCompliant: '{percent}% අනුකූලයි',
  mockupDbOnline: 'දත්ත සමුදාය සක්‍රීයයි',
  mockupPort: 'Port {port}',
  mockupRolesCount: 'භූමිකා {count}',
  mockupDocsToastTitle: 'ඩිජිටල් ලේඛන',
  mockupDocsToastSub: 'සැකසෙමින් පවතී',

  // Stats Section
  statsSubtitle: 'SmartDS සංඛ්‍යාත්මක තොරතුරු',
  statRolesLabel: 'පරිශීලක භූමිකා',
  statRolesSub: 'භූමිකා පදනම් ප්‍රවේශ පාලනය',
  statOnPremLabel: 'දේශීය සේවාදායකය',
  statOnPremSub: 'රාජ්‍ය අභ්‍යන්තර ස්ථාපනය',
  statUptimeLabel: 'ක්‍රියාකාරී කාලය',
  statUptimeSub: 'විශ්වාසනීය හා නිරන්තර ලබා ගැනීමේ හැකියාව',
  statEstablishedLabel: 'ස්ථාපිත වර්ෂය',

  // Features Section
  featuresEyebrow: 'ප්‍රධාන මොඩියුල',
  featuresTitle: 'නවීන ප්‍රාදේශීය ලේකම් කාර්යාලයකට අවශ්‍ය සියල්ල',
  featuresSubtitle:
    'තැපැල් කටයුතු සිට කාර්ය මණ්ඩලය සහ ව්‍යාපෘති දක්වා ප්‍රාදේශීය ලේකම් කාර්යාල මෙහෙයුම්වල සෑම අංශයක් සඳහාම විශේෂයෙන් නිර්මාණය කළ මොඩියුල.',
  badgeComingSoon: 'ළඟදීම',
  featurePostalTitle: 'තැපැල් ලේඛනාගාරය',
  featurePostalDesc:
    'තීරු කේත ස්කෑන් කිරීම සහ ඩිජිටල් සටහන් කිරීම සමඟ ලැබෙන හා යවන ලිපි නිරීක්ෂණය.',
  featureLeaveTitle: 'නිවාඩු කළමනාකරණය',
  featureLeaveDesc:
    'ස්වයංක්‍රීය ශේෂ ගණනය සමඟ FPS ප්‍රමිතියට අනුකූල නිවාඩු අයදුම් හා අනුමත කිරීමේ වැඩප්‍රවාහ.',
  featureBranchTitle: 'අංශ පරිපාලනය',
  featureBranchDesc:
    'ඒකාබද්ධ පාලන පුවරුවකින් සියලුම පාලන අංශ සහ උප කාර්යාල කළමනාකරණය කරන්න.',
  featureStaffTitle: 'කාර්ය මණ්ඩලය සහ නිලධාරීන්',
  featureStaffDesc:
    'භූමිකා පදනම් ප්‍රවේශ පාලනය සහ අවසර කළමනාකරණය සහිත සම්පූර්ණ කාර්ය මණ්ඩල පැතිකඩ.',
  featureStoreTitle: 'ගබඩා සහ තොග',
  featureStoreDesc:
    'තත්කාලීන තොග මට්ටම් සමඟ භාණ්ඩ ඉල්ලීම්, පරිභෝජන ද්‍රව්‍ය සහ තොග නිරීක්ෂණය.',
  featureProjectTitle: 'ව්‍යාපෘති අධීක්ෂණය',
  featureProjectDesc:
    'සංවර්ධන ව්‍යාපෘති නිරීක්ෂණය, ක්ෂේත්‍ර සැලසුම් සහ ප්‍රගති වාර්තා පුවරු.',

  // Welcome Footer
  footerTagline: 'ප්‍රාදේශීය ලේකම් කාර්යාල ERP පද්ධතිය',
  footerBreadcrumbSecretariat: 'ප්‍රාදේශීය ලේකම් කාර්යාලය',
  footerCopyright: '© {year} SmartDS · සියලු හිමිකම් ඇවිරිණි',
};

const ta: Record<WelcomeKey, string> = {
  // Root loading & 404 utility pages
  loadingSystem: 'OMP ERP அமைப்பு ஏற்றப்படுகிறது...',
  notFoundTitle: 'பக்கம் கிடைக்கவில்லை',
  notFoundDescription:
    'கோரப்பட்ட பக்கத்தைக் கண்டறிய முடியவில்லை அல்லது அதை அணுக உங்களுக்கு அனுமதி இல்லாமல் இருக்கலாம்.',
  returnToDashboard: 'முதன்மைப் பலகைக்குத் திரும்பு',

  // Shared Welcome Branding
  logoAlt: 'SmartDS இலச்சினை',
  brandSubtitle: 'டிஜிட்டல் செயலகம்',
  officeName: 'சூரியவெவ பிரதேச செயலகம்',

  // Welcome Header
  testAccountsBtn: 'சோதனை கணக்குகள்',
  registerBtn: 'பதிவு செய்',
  staffLoginBtn: 'ஊழியர் உள்நுழைவு',

  // Hero Section
  heroBadge: 'நவீன டிஜிட்டல் அரசாங்கம் · இலங்கை',
  heroTitleTemplate: '{highlight} செயல்பாடுகளை எளிதாக்குதல்.',
  heroTitleHighlight: 'அரச',
  heroDescriptionTemplate:
    '{office}க்காக தடையற்ற பணிப்பாய்வுகள், பாதுகாப்பான ஆவண முகாமைத்துவம் மற்றும் திறமையான பணி ஒருங்கிணைப்புடன் பிரதேச செயலகச் செயல்பாடுகளை SmartDS டிஜிட்டல்மயமாக்குகிறது.',
  heroDescriptionOffice: 'இலங்கையின் சூரியவெவ பிரதேச செயலகம்',
  ctaStaffSignIn: 'ஊழியர் உள்நுழைவு',
  ctaTestAccounts: 'சோதனை கணக்குகள் அடைவு',
  ctaCreateAccount: 'கணக்கை உருவாக்கு',
  pillSecureLabel: 'பாதுகாப்பானது',
  pillSecureSub: 'பாதுகாக்கப்பட்ட தரவு',
  pillEfficientLabel: 'திறமையானது',
  pillEfficientSub: 'விரைவான பணிப்பாய்வுகள்',
  pillConnectedLabel: 'இணைக்கப்பட்டது',
  pillConnectedSub: 'ஒருங்கிணைந்த செயல்பாடுகள்',
  heroStatApplications: 'விண்ணப்பங்கள்',
  heroStatCompliance: 'இணக்கம்',
  heroStatRoles: 'பாத்திரங்கள்',

  // Dashboard Mockup
  mockupSecureTitle: 'பாதுகாப்பான அமைப்பு',
  mockupSecureSub: 'அனைத்து அமைப்புகளும் பாதுகாப்பானவை',
  mockupMainMenu: 'முதன்மைப் பட்டி',
  mockupNavDashboard: 'முதன்மைப் பலகை',
  mockupNavDocuments: 'ஆவணங்கள்',
  mockupNavApplications: 'விண்ணப்பங்கள்',
  mockupNavWorkflows: 'பணிப்பாய்வுகள்',
  mockupNavReports: 'அறிக்கைகள்',
  mockupNavStaff: 'ஊழியர்கள்',
  mockupOverviewLabel: 'பிரதேச கண்ணோட்டம்',
  mockupServiceSubtitle: 'பொது நிர்வாக சேவை',
  mockupLanActive: 'LAN செயலில்',
  mockupStatAppsLabel: 'செயலில் உள்ள விண்ணப்பங்கள்',
  mockupStatAppsSub: 'இந்த வாரம் {percent}',
  mockupStatDocsLabel: 'நிலுவையில் உள்ள ஆவணங்கள்',
  mockupStatDocsSub: 'இன்று தொடங்கப்பட்டவை {count}',
  mockupStatComplianceLabel: 'ஆண்டு இணக்கம்',
  mockupStatComplianceSub: '{percent} திறன்',
  mockupWorkflowTitle: 'விண்ணப்பப் பணிப்பாய்வுகள்',
  mockupWorkflowCompliant: '{percent}% இணக்கம்',
  mockupDbOnline: 'தரவுத்தளம் செயலில்',
  mockupPort: 'Port {port}',
  mockupRolesCount: '{count} பாத்திரங்கள்',
  mockupDocsToastTitle: 'டிஜிட்டல் ஆவணங்கள்',
  mockupDocsToastSub: 'செயலாக்கப்படுகிறது',

  // Stats Section
  statsSubtitle: 'எண்களில் SmartDS',
  statRolesLabel: 'பயனர் பாத்திரங்கள்',
  statRolesSub: 'பாத்திர அடிப்படையிலான அணுகல் கட்டுப்பாடு',
  statOnPremLabel: 'உள்ளக வளாகம்',
  statOnPremSub: 'உள்ளூர் அரச வழங்கி',
  statUptimeLabel: 'இயக்க நேரம்',
  statUptimeSub: 'நம்பகமானது & எப்போதும் தயாரானது',
  statEstablishedLabel: 'நிறுவப்பட்ட ஆண்டு',

  // Features Section
  featuresEyebrow: 'முதன்மைத் தொகுதிகள்',
  featuresTitle: 'நவீன செயலகத்தை இயக்கத் தேவையான அனைத்தும்',
  featuresSubtitle:
    'தபால் முதல் ஊழியர்கள் மற்றும் திட்டங்கள் வரை பிரதேச செயலகச் செயல்பாடுகளின் ஒவ்வொரு அம்சத்திற்கும் பிரத்யேகமாக வடிவமைக்கப்பட்ட தொகுதிகள்.',
  badgeComingSoon: 'விரைவில்',
  featurePostalTitle: 'தபால் பதிவேடு',
  featurePostalDesc:
    'பார்கோடு ஸ்கேனிங் மற்றும் டிஜிட்டல் பதிவுடன் உள்வரும் மற்றும் வெளிச்செல்லும் தபால் கண்காணிப்பு.',
  featureLeaveTitle: 'விடுமுறை முகாமைத்துவம்',
  featureLeaveDesc:
    'தானியங்கி இருப்பு கணக்கீட்டுடன் FPS விதிகளுக்கு உட்பட்ட விடுமுறை விண்ணப்பம் மற்றும் ஒப்புதல் பணிப்பாய்வுகள்.',
  featureBranchTitle: 'பிரிவு நிர்வாகம்',
  featureBranchDesc:
    'ஒரே கட்டுப்பாட்டுப் பலகையிலிருந்து அனைத்து நிர்வாகப் பிரிவுகளையும் துணை அலுவலகங்களையும் நிர்வகிக்கவும்.',
  featureStaffTitle: 'ஊழியர்கள் & அதிகாரிகள்',
  featureStaffDesc:
    'பாத்திர அடிப்படையிலான அணுகல் கட்டுப்பாடு மற்றும் அனுமதி முகாமைத்துவத்துடன் முழு ஊழியர் சுயவிவரங்கள்.',
  featureStoreTitle: 'களஞ்சியம் & இருப்பு',
  featureStoreDesc:
    'நிகழ்நேர இருப்பு நிலைகளுடன் களஞ்சிய கோரிக்கைகள், நுகர்பொருட்கள் மற்றும் இருப்பைக் கண்காணிக்கவும்.',
  featureProjectTitle: 'திட்டக் கண்காணிப்பு',
  featureProjectDesc:
    'அபிவிருத்தித் திட்டக் கண்காணிப்பு, களத் திட்டங்கள் மற்றும் முன்னேற்ற அறிக்கை பலகைகள்.',

  // Welcome Footer
  footerTagline: 'பிரதேச செயலக ERP அமைப்பு',
  footerBreadcrumbSecretariat: 'பிரதேச செயலகம்',
  footerCopyright: '© {year} SmartDS · அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை',
};

export const welcomeTranslations = { en, si, ta };
