const en = {
  // Header & navigation
  breadcrumbGroup: 'Administration',
  breadcrumbSub: 'System Maintainer Desk',
  pageTitle: 'System Maintainer Workspace',
  refreshDesk: 'Refresh Desk',
  refreshing: 'Refreshing…',

  // Errors & notifications
  loadError: 'Failed to load maintainer desk data.',
  'messages.accountApproved': 'Account for {name} successfully approved and activated.',
  'messages.accountRejected': 'Account registration for {name} has been rejected.',
  'messages.resetApproved':
    'Password reset approved! Temporary password for {username} is: {password}',
  'errors.approveAccountTitle': 'Account approval failed',
  'errors.approveAccountMsg': 'Failed to approve account.',
  'errors.rejectAccountTitle': 'Account rejection failed',
  'errors.rejectAccountMsg': 'Failed to reject account.',
  'errors.approveResetTitle': 'Password reset approval failed',
  'errors.approveResetMsg': 'Failed to approve password reset.',

  // KPI cards
  'kpi.pendingRegistrations': 'Pending Registrations',
  'kpi.pendingRegistrationsSub': 'New accounts awaiting activation',
  'kpi.passwordResets': 'Password Reset Requests',
  'kpi.passwordResetsSub': 'Authorization & temporary pass issuance',
  'kpi.activeUsers': 'Active Secretariat Users',
  'kpi.activeUsersSub': 'Total verified & authorized accounts',

  // Tabs & search
  'tabs.pendingAccounts': 'Pending Accounts',
  'tabs.passwordResets': 'Password Resets',
  searchAria: 'Search maintainer queues',
  searchPlaceholder: 'Search by name, email, or code…',

  // Shared table labels
  colActions: 'Maintainer Actions',
  generalBranch: 'General Branch',

  // Status badges
  'status.pendingReview': 'Pending Review',
  'status.authRequired': 'Authorization Required',
  'status.resetAuthorized': 'Reset Authorized',

  // Tab 1: Pending Accounts
  'accounts.emptyTitle': 'No pending account registrations',
  'accounts.emptySubtitle': 'All officer account requests have been verified and activated.',
  'accounts.tableAria': 'Pending officer account registrations',
  'accounts.colOfficer': 'Officer Name & Code',
  'accounts.colEmail': 'Official Email',
  'accounts.colRole': 'Requested Role',
  'accounts.colDate': 'Registration Date',
  'accounts.approveActivate': 'Approve & Activate',

  // Tab 2: Password Resets
  'resets.emptyTitle': 'No password reset requests',
  'resets.emptySubtitle': 'No officer accounts currently require password authorization.',
  'resets.tableAria': 'Officer password reset authorization requests',
  'resets.colOfficerBranch': 'Officer & Branch',
  'resets.colRequestDate': 'Request Date',
  'resets.colTempPass': 'Temporary Pass',
  'resets.authorizeReset': 'Authorize Reset',

  // Modal 1: Approve & Activate Account
  'approveModal.title': 'Approve & Activate Officer Account',
  'approveModal.description':
    'Verify officer credentials and allocate administrative branch before granting system login access.',
  'approveModal.emailLine': 'Email: {email}',
  'approveModal.officerCodeLine': 'Officer Code: {code}',
  'approveModal.assignBranchLabel': 'Assign Administrative Branch',
  'approveModal.selectBranchOptional': '-- Select Branch (Optional) --',
  'approveModal.roleConfirmLabel': 'System Role Confirmation',
  'approveModal.activating': 'Activating…',
  'approveModal.confirmButton': 'Confirm & Activate Account',

  // Modal 2: Reject Account Registration
  'rejectModal.title': 'Reject Account Registration',
  'rejectModal.descPrefix': 'State the reason for rejecting registration for',
  'rejectModal.descSuffix': '.',
  'rejectModal.reasonLabel': 'Rejection Reason',
  'rejectModal.reasonPlaceholder':
    'e.g. Officer identity could not be verified against official establishment register.',
  'rejectModal.reasonHint': 'Enter a verification reason to enable rejection confirmation.',
  'rejectModal.rejecting': 'Rejecting…',
  'rejectModal.confirmButton': 'Confirm Rejection',

  // Modal 3: Authorize Password Reset
  'resetModal.title': 'Authorize Password Reset',
  'resetModal.descPrefix': 'Generate a temporary credential for',
  'resetModal.descSuffix':
    '. The user can log in with this temporary password and will be prompted to update it.',
  'resetModal.tempPassLabel': 'Temporary Generated Password',
  'resetModal.copyAria': 'Copy temporary password',
  'resetModal.copy': 'Copy',
  'resetModal.copied': 'Copied',
  'resetModal.noticeHash': 'Password hash will be safely updated in database.',
  'resetModal.noticeUnlock': 'User account status will be unlocked and set to ACTIVE.',
  'resetModal.noticeInbox': "Official notification will be sent to the officer's portal inbox.",
  'resetModal.authorizing': 'Authorizing…',
  'resetModal.confirmButton': 'Authorize & Set Password',
} as const;

type MaintainerKey = keyof typeof en;

const si: Record<MaintainerKey, string> = {
  breadcrumbGroup: 'පරිපාලනය',
  breadcrumbSub: 'පද්ධති නඩත්තු පුවරුව',
  pageTitle: 'පද්ධති නඩත්තු පුවරුව',
  refreshDesk: 'පුවරුව නැවුම් කරන්න',
  refreshing: 'නැවුම් වෙමින්…',

  loadError: 'පද්ධති නඩත්තු පුවරුවේ දත්ත පූරණය කිරීමට නොහැකි විය.',
  'messages.accountApproved': '{name} සඳහා ගිණුම සාර්ථකව අනුමත කර සක්‍රීය කරන ලදී.',
  'messages.accountRejected': '{name} සඳහා ගිණුම් ලියාපදිංචිය ප්‍රතික්ෂේප කරන ලදී.',
  'messages.resetApproved':
    'මුරපද යළි සැකසීම අනුමතයි! {username} සඳහා තාවකාලික මුරපදය: {password}',
  'errors.approveAccountTitle': 'ගිණුම අනුමත කිරීම අසාර්ථකයි',
  'errors.approveAccountMsg': 'ගිණුම අනුමත කිරීමට නොහැකි විය.',
  'errors.rejectAccountTitle': 'ගිණුම ප්‍රතික්ෂේප කිරීම අසාර්ථකයි',
  'errors.rejectAccountMsg': 'ගිණුම ප්‍රතික්ෂේප කිරීමට නොහැකි විය.',
  'errors.approveResetTitle': 'මුරපද යළි සැකසීම අනුමත කිරීම අසාර්ථකයි',
  'errors.approveResetMsg': 'මුරපද යළි සැකසීම අනුමත කිරීමට නොහැකි විය.',

  'kpi.pendingRegistrations': 'අනුමැතිය අපේක්ෂිත ලියාපදිංචි',
  'kpi.pendingRegistrationsSub': 'සක්‍රීය කිරීම අපේක්ෂිත නව ගිණුම්',
  'kpi.passwordResets': 'මුරපද යළි සැකසීමේ ඉල්ලීම්',
  'kpi.passwordResetsSub': 'අවසර දීම සහ තාවකාලික මුරපද නිකුත් කිරීම',
  'kpi.activeUsers': 'සක්‍රීය ලේකම් කාර්යාල පරිශීලකයින්',
  'kpi.activeUsersSub': 'සත්‍යාපිත සහ අනුමත මුළු ගිණුම් ගණන',

  'tabs.pendingAccounts': 'අපේක්ෂිත ගිණුම්',
  'tabs.passwordResets': 'මුරපද යළි සැකසීම්',
  searchAria: 'පද්ධති නඩත්තු පෝලිම් සොයන්න',
  searchPlaceholder: 'නම, විද්‍යුත් තැපෑල හෝ අංකය අනුව සොයන්න…',

  colActions: 'නඩත්තු ක්‍රියාමාර්ග',
  generalBranch: 'සාමාන්‍ය අංශය',

  'status.pendingReview': 'සමාලෝචනය අපේක්ෂිතයි',
  'status.authRequired': 'අනුමැතිය අවශ්‍යයි',
  'status.resetAuthorized': 'යළි සැකසුම අනුමතයි',

  'accounts.emptyTitle': 'අනුමැතිය අපේක්ෂිත ගිණුම් ලියාපදිංචි නොමැත',
  'accounts.emptySubtitle': 'සියලුම නිලධාරී ගිණුම් ඉල්ලීම් සත්‍යාපනය කර සක්‍රීය කර ඇත.',
  'accounts.tableAria': 'අනුමැතිය අපේක්ෂිත නිලධාරී ගිණුම් ලියාපදිංචි වගුව',
  'accounts.colOfficer': 'නිලධාරී නම සහ අංකය',
  'accounts.colEmail': 'නිල විද්‍යුත් තැපෑල',
  'accounts.colRole': 'ඉල්ලුම් කළ භූමිකාව',
  'accounts.colDate': 'ලියාපදිංචි දිනය',
  'accounts.approveActivate': 'අනුමත කර සක්‍රීය කරන්න',

  'resets.emptyTitle': 'මුරපද යළි සැකසීමේ ඉල්ලීම් නොමැත',
  'resets.emptySubtitle': 'දැනට මුරපද අනුමැතිය අවශ්‍ය නිලධාරී ගිණුම් කිසිවක් නොමැත.',
  'resets.tableAria': 'නිලධාරී මුරපද යළි සැකසීමේ අවසර ඉල්ලීම් වගුව',
  'resets.colOfficerBranch': 'නිලධාරී සහ අංශය',
  'resets.colRequestDate': 'ඉල්ලීම් දිනය',
  'resets.colTempPass': 'තාවකාලික මුරපදය',
  'resets.authorizeReset': 'යළි සැකසීම අනුමත කරන්න',

  'approveModal.title': 'නිලධාරී ගිණුම අනුමත කර සක්‍රීය කරන්න',
  'approveModal.description':
    'පද්ධති පිවිසුම් ප්‍රවේශය ලබා දීමට පෙර නිලධාරී තොරතුරු සත්‍යාපනය කර පාලන අංශය පවරන්න.',
  'approveModal.emailLine': 'විද්‍යුත් තැපෑල: {email}',
  'approveModal.officerCodeLine': 'නිලධාරී අංකය: {code}',
  'approveModal.assignBranchLabel': 'පාලන අංශය පවරන්න',
  'approveModal.selectBranchOptional': '-- අංශය තෝරන්න (විකල්ප) --',
  'approveModal.roleConfirmLabel': 'පද්ධති භූමිකා තහවුරු කිරීම',
  'approveModal.activating': 'සක්‍රීය වෙමින්…',
  'approveModal.confirmButton': 'තහවුරු කර ගිණුම සක්‍රීය කරන්න',

  'rejectModal.title': 'ගිණුම් ලියාපදිංචිය ප්‍රතික්ෂේප කරන්න',
  'rejectModal.descPrefix': '',
  'rejectModal.descSuffix': ' සඳහා ගිණුම් ලියාපදිංචිය ප්‍රතික්ෂේප කිරීමට හේතුව සඳහන් කරන්න.',
  'rejectModal.reasonLabel': 'ප්‍රතික්ෂේප කිරීමේ හේතුව',
  'rejectModal.reasonPlaceholder':
    'උදා: නිල ආයතනික ලේඛනය අනුව නිලධාරියාගේ අනන්‍යතාව සත්‍යාපනය කළ නොහැකි විය.',
  'rejectModal.reasonHint': 'ප්‍රතික්ෂේප කිරීම තහවුරු කිරීමට සත්‍යාපන හේතුවක් ඇතුළත් කරන්න.',
  'rejectModal.rejecting': 'ප්‍රතික්ෂේප වෙමින්…',
  'rejectModal.confirmButton': 'ප්‍රතික්ෂේප කිරීම තහවුරු කරන්න',

  'resetModal.title': 'මුරපද යළි සැකසීම අනුමත කරන්න',
  'resetModal.descPrefix': '',
  'resetModal.descSuffix':
    ' සඳහා තාවකාලික මුරපදයක් නිකුත් කරන්න. පරිශීලකයාට මෙම තාවකාලික මුරපදයෙන් පිවිසිය හැකි අතර එය යාවත්කාලීන කිරීමට දැනුම් දෙනු ලැබේ.',
  'resetModal.tempPassLabel': 'ජනනය කළ තාවකාලික මුරපදය',
  'resetModal.copyAria': 'තාවකාලික මුරපදය පිටපත් කරන්න',
  'resetModal.copy': 'පිටපත් කරන්න',
  'resetModal.copied': 'පිටපත් කළා',
  'resetModal.noticeHash': 'මුරපද හැෂ් අගය දත්ත සමුදායේ ආරක්ෂිතව යාවත්කාලීන කෙරේ.',
  'resetModal.noticeUnlock': 'පරිශීලක ගිණුමේ අගුලු ඉවත් කර ACTIVE තත්ත්වයට සැකසේ.',
  'resetModal.noticeInbox': 'නිලධාරියාගේ පද්ධති දැනුම්දීම් පෙට්ටිය වෙත නිල දැනුම්දීමක් යවනු ලැබේ.',
  'resetModal.authorizing': 'අනුමත වෙමින්…',
  'resetModal.confirmButton': 'අනුමත කර මුරපදය සකසන්න',
};

const ta: Record<MaintainerKey, string> = {
  breadcrumbGroup: 'நிர்வாகம்',
  breadcrumbSub: 'கணினி பராமரிப்பு மேசை',
  pageTitle: 'கணினி பராமரிப்புப் பணியிடம்',
  refreshDesk: 'மேசையைப் புதுப்பி',
  refreshing: 'புதுப்பிக்கப்படுகிறது…',

  loadError: 'கணினி பராமரிப்பு மேசை தரவை ஏற்ற முடியவில்லை.',
  'messages.accountApproved': '{name} என்பவரின் கணக்கு வெற்றிகரமாக அங்கீகரிக்கப்பட்டு செயல்படுத்தப்பட்டது.',
  'messages.accountRejected': '{name} என்பவரின் கணக்குப் பதிவு நிராகரிக்கப்பட்டது.',
  'messages.resetApproved':
    'கடவுச்சொல் மீட்டமைப்பு அனுமதிக்கப்பட்டது! {username} க்கான தற்காலிக கடவுச்சொல்: {password}',
  'errors.approveAccountTitle': 'கணக்கு அங்கீகாரம் தோல்வி',
  'errors.approveAccountMsg': 'கணக்கை அங்கீகரிக்க முடியவில்லை.',
  'errors.rejectAccountTitle': 'கணக்கு நிராகரிப்பு தோல்வி',
  'errors.rejectAccountMsg': 'கணக்கை நிராகரிக்க முடியவில்லை.',
  'errors.approveResetTitle': 'கடவுச்சொல் மீட்டமைப்பு அனுமதி தோல்வி',
  'errors.approveResetMsg': 'கடவுச்சொல் மீட்டமைப்பை அங்கீகரிக்க முடியவில்லை.',

  'kpi.pendingRegistrations': 'நிலுவையிலுள்ள பதிவுகள்',
  'kpi.pendingRegistrationsSub': 'செயல்படுத்தலுக்குக் காத்திருக்கும் புதிய கணக்குகள்',
  'kpi.passwordResets': 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கைகள்',
  'kpi.passwordResetsSub': 'அனுமதி & தற்காலிக கடவுச்சொல் வழங்குதல்',
  'kpi.activeUsers': 'செயலில் உள்ள செயலகப் பயனர்கள்',
  'kpi.activeUsersSub': 'சரிபார்க்கப்பட்ட & அங்கீகரிக்கப்பட்ட மொத்த கணக்குகள்',

  'tabs.pendingAccounts': 'நிலுவைக் கணக்குகள்',
  'tabs.passwordResets': 'கடவுச்சொல் மீட்டமைப்புகள்',
  searchAria: 'பராமரிப்பு வரிசைகளில் தேடு',
  searchPlaceholder: 'பெயர், மின்னஞ்சல் அல்லது குறியீடு மூலம் தேடு…',

  colActions: 'பராமரிப்பு செயல்கள்',
  generalBranch: 'பொதுப் பிரிவு',

  'status.pendingReview': 'மறுஆய்வு நிலுவையில்',
  'status.authRequired': 'அனுமதி தேவை',
  'status.resetAuthorized': 'மீட்டமைப்பு அனுமதிக்கப்பட்டது',

  'accounts.emptyTitle': 'நிலுவையிலுள்ள கணக்குப் பதிவுகள் எதுவுமில்லை',
  'accounts.emptySubtitle': 'அனைத்து அதிகாரி கணக்கு கோரிக்கைகளும் சரிபார்க்கப்பட்டு செயல்படுத்தப்பட்டன.',
  'accounts.tableAria': 'நிலுவையிலுள்ள அதிகாரி கணக்குப் பதிவுகள் அட்டவணை',
  'accounts.colOfficer': 'அதிகாரி பெயர் & குறியீடு',
  'accounts.colEmail': 'அதிகாரப்பூர்வ மின்னஞ்சல்',
  'accounts.colRole': 'கோரப்பட்ட பாத்திரம்',
  'accounts.colDate': 'பதிவு திகதி',
  'accounts.approveActivate': 'அங்கீகரித்து செயல்படுத்து',

  'resets.emptyTitle': 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கைகள் இல்லை',
  'resets.emptySubtitle': 'தற்போது கடவுச்சொல் அனுமதி தேவைப்படும் அதிகாரி கணக்குகள் எதுவுமில்லை.',
  'resets.tableAria': 'அதிகாரி கடவுச்சொல் மீட்டமைப்பு அனுமதி கோரிக்கைகள் அட்டவணை',
  'resets.colOfficerBranch': 'அதிகாரி & பிரிவு',
  'resets.colRequestDate': 'கோரிக்கை திகதி',
  'resets.colTempPass': 'தற்காலிக கடவுச்சொல்',
  'resets.authorizeReset': 'மீட்டமைப்பை அனுமதி',

  'approveModal.title': 'அதிகாரி கணக்கை அங்கீகரித்து செயல்படுத்து',
  'approveModal.description':
    'கணினி உள்நுழைவு அணுகலை வழங்குவதற்கு முன் அதிகாரி சான்றுகளைச் சரிபார்த்து நிர்வாகப் பிரிவை ஒதுக்கவும்.',
  'approveModal.emailLine': 'மின்னஞ்சல்: {email}',
  'approveModal.officerCodeLine': 'அதிகாரி குறியீடு: {code}',
  'approveModal.assignBranchLabel': 'நிர்வாகப் பிரிவை ஒதுக்கு',
  'approveModal.selectBranchOptional': '-- பிரிவைத் தேர்ந்தெடு (விருப்பத்தேர்வு) --',
  'approveModal.roleConfirmLabel': 'கணினி பாத்திர உறுதிப்படுத்தல்',
  'approveModal.activating': 'செயல்படுத்தப்படுகிறது…',
  'approveModal.confirmButton': 'உறுதிப்படுத்தி கணக்கை செயல்படுத்து',

  'rejectModal.title': 'கணக்குப் பதிவை நிராகரி',
  'rejectModal.descPrefix': '',
  'rejectModal.descSuffix': ' என்பவரின் கணக்குப் பதிவை நிராகரிப்பதற்கான காரணத்தைக் குறிப்பிடவும்.',
  'rejectModal.reasonLabel': 'நிராகரிப்பு காரணம்',
  'rejectModal.reasonPlaceholder':
    'உதா: அதிகாரப்பூர்வ நிறுவனப் பதிவேட்டுடன் அதிகாரி அடையாளத்தைச் சரிபார்க்க முடியவில்லை.',
  'rejectModal.reasonHint': 'நிராகரிப்பு உறுதிப்படுத்தலை இயக்க சரிபார்ப்பு காரணத்தை உள்ளிடவும்.',
  'rejectModal.rejecting': 'நிராகரிக்கப்படுகிறது…',
  'rejectModal.confirmButton': 'நிராகரிப்பை உறுதிப்படுத்து',

  'resetModal.title': 'கடவுச்சொல் மீட்டமைப்பை அனுமதி',
  'resetModal.descPrefix': '',
  'resetModal.descSuffix':
    ' என்பவருக்கு தற்காலிக கடவுச்சொல்லை உருவாக்கவும். பயனர் இந்தத் தற்காலிக கடவுச்சொல்லுடன் உள்நுழைந்து அதைப் புதுப்பிக்க அறிவுறுத்தப்படுவார்.',
  'resetModal.tempPassLabel': 'உருவாக்கப்பட்ட தற்காலிக கடவுச்சொல்',
  'resetModal.copyAria': 'தற்காலிக கடவுச்சொல்லை நகலெடு',
  'resetModal.copy': 'நகலெடு',
  'resetModal.copied': 'நகலெடுக்கப்பட்டது',
  'resetModal.noticeHash': 'கடவுச்சொல் ஹாஷ் தரவுத்தளத்தில் பாதுகாப்பாகப் புதுப்பிக்கப்படும்.',
  'resetModal.noticeUnlock': 'பயனர் கணக்கு பூட்டு நீக்கப்பட்டு ACTIVE நிலைக்கு அமைக்கப்படும்.',
  'resetModal.noticeInbox': 'அதிகாரியின் இணையதள அறிவிப்புப் பெட்டிக்கு அதிகாரப்பூர்வ அறிவிப்பு அனுப்பப்படும்.',
  'resetModal.authorizing': 'அனுமதிக்கப்படுகிறது…',
  'resetModal.confirmButton': 'அனுமதித்து கடவுச்சொல்லை அமை',
};

export const maintainerTranslations = { en, si, ta };
