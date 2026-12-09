'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  KeyRound,
  Check,
  Copy,
  Search,
  Users2,
  Briefcase,
  Layers,
  Crown,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/hooks/useLanguage';

interface TestOfficer {
  email: string;
  role: string;
  roleLabelKey: string;
  fullName: string;
  fullNameSinhala: string;
  fullNameTamil: string;
  designationKey: string;
  branchCode: string;
  dutyCode?: string;
  category: 'EXECUTIVE' | 'DUTIES' | 'BRANCH';
}

const TEST_ACCOUNTS_DATA: TestOfficer[] = [
  // ═══ 1. EXECUTIVE LEADERSHIP ═══════════════════════════════════════════════
  {
    email: 'ds@sooriyawewa.ds.gov.lk',
    role: 'ADMIN',
    roleLabelKey: 'testPages.roleLabel.divisionalSecretary',
    fullName: 'Sunil Wickramasinghe',
    fullNameSinhala: 'සුනිල් වික්‍රමසිංහ',
    fullNameTamil: 'சுனில் விக்கிரமசிங்க',
    designationKey: 'testPages.desig.ds',
    branchCode: 'ADM',
    category: 'EXECUTIVE',
  },
  {
    email: 'ads@sooriyawewa.ds.gov.lk',
    role: 'STAFF_OFFICER',
    roleLabelKey: 'testPages.roleLabel.staffOfficer',
    fullName: 'Kamal Rathnayake',
    fullNameSinhala: 'කමල් රත්නායක',
    fullNameTamil: 'கமல் ரத்நாயக்க',
    designationKey: 'testPages.desig.ads',
    branchCode: 'ADM',
    category: 'EXECUTIVE',
  },
  {
    email: 'dev@sooriyawewa.ds.gov.lk',
    role: 'DEV',
    roleLabelKey: 'testPages.roleLabel.systemDeveloper',
    fullName: 'System Developer',
    fullNameSinhala: 'පද්ධති සංවර්ධක',
    fullNameTamil: 'கணினி உருவாக்குநர்',
    designationKey: 'testPages.desig.dev',
    branchCode: 'ADM',
    category: 'EXECUTIVE',
  },

  // ═══ 2. SPECIAL OPERATIONAL DUTIES ═════════════════════════════════════════
  {
    email: 'maintainer@sooriyawewa.ds.gov.lk',
    role: 'DEV',
    roleLabelKey: 'testPages.roleLabel.systemMaintainerDesk',
    fullName: 'S. M. Jayakody',
    fullNameSinhala: 'එස්. එම්. ජයකොඩි',
    fullNameTamil: 'எஸ். எம். ஜயக்கொடி',
    designationKey: 'testPages.desig.maintainer',
    branchCode: 'ADM',
    dutyCode: 'SYSTEM_MAINTAINER',
    category: 'DUTIES',
  },
  {
    email: 'storekeeper@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.storekeeper',
    fullName: 'N. H. Wijeratne',
    fullNameSinhala: 'එන්. එච්. විජේරත්න',
    fullNameTamil: 'என். எச். விஜேரத்ன',
    designationKey: 'testPages.desig.storekeeper',
    branchCode: 'ADM',
    dutyCode: 'STOREKEEPER',
    category: 'DUTIES',
  },
  {
    email: 'leaves@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.leaveClerkDesk',
    fullName: 'Nadeesha Gunathilaka',
    fullNameSinhala: 'නදීෂා ගුණතිලක',
    fullNameTamil: 'நதீஷா குணதிலக',
    designationKey: 'testPages.desig.leaves',
    branchCode: 'ADM',
    dutyCode: 'LEAVE_CLERK',
    category: 'DUTIES',
  },
  {
    email: 'mail@sooriyawewa.ds.gov.lk',
    role: 'MAIL_ENTRY',
    roleLabelKey: 'testPages.roleLabel.postalClerkDesk',
    fullName: 'Thilini Kariyawasam',
    fullNameSinhala: 'තිළිණි කාරියවසම්',
    fullNameTamil: 'திலினி காரியவசம்',
    designationKey: 'testPages.desig.mail',
    branchCode: 'REG',
    dutyCode: 'MAIL_CLERK',
    category: 'DUTIES',
  },

  // ═══ 3. SECTIONAL BRANCHES (7 Branches × 4 Standard Roles) ═════════════════
  // Branch 1: Administration Branch (ADM)
  {
    email: 'ao@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'Nimal Perera',
    fullNameSinhala: 'නිමල් පෙරේරා',
    fullNameTamil: 'நிமல் பெரேரா',
    designationKey: 'testPages.desig.ao',
    branchCode: 'ADM',
    category: 'BRANCH',
  },
  {
    email: 'pma.admin@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'U. D. Liyanage',
    fullNameSinhala: 'යූ. ඩී. ලියනගේ',
    fullNameTamil: 'யு. டி. லியனகே',
    designationKey: 'testPages.desig.pmaAdmin',
    branchCode: 'ADM',
    category: 'BRANCH',
  },
  {
    email: 'front.admin@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'K. G. Nimali',
    fullNameSinhala: 'කේ. ජී. නිමලී',
    fullNameTamil: 'கே. ஜி. நிமலி',
    designationKey: 'testPages.desig.frontAdmin',
    branchCode: 'ADM',
    category: 'BRANCH',
  },
  {
    email: 'field.admin@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'W. K. Chandrasena',
    fullNameSinhala: 'ඩබ්ලිව්. කේ. චන්ද්‍රසේන',
    fullNameTamil: 'டபிள்யூ. கே. சந்திரசேன',
    designationKey: 'testPages.desig.fieldAdmin',
    branchCode: 'ADM',
    category: 'BRANCH',
  },

  // Branch 2: Accounts & Finance Branch (ACC)
  {
    email: 'head.accounts@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'W. M. Bandara',
    fullNameSinhala: 'ඩබ්ලිව්. එම්. බණ්ඩාර',
    fullNameTamil: 'டபிள்யூ. எம். பண்டார',
    designationKey: 'testPages.desig.headAccounts',
    branchCode: 'ACC',
    category: 'BRANCH',
  },
  {
    email: 'pma.accounts@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'T. K. Gamage',
    fullNameSinhala: 'ටී. කේ. ගමගේ',
    fullNameTamil: 'டி. கே. கமகே',
    designationKey: 'testPages.desig.pmaAccounts',
    branchCode: 'ACC',
    category: 'BRANCH',
  },
  {
    email: 'front.accounts@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'P. D. Nuwan',
    fullNameSinhala: 'පී. ඩී. නුවන්',
    fullNameTamil: 'பி. டி. நுவன்',
    designationKey: 'testPages.desig.frontAccounts',
    branchCode: 'ACC',
    category: 'BRANCH',
  },
  {
    email: 'field.accounts@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'S. T. Gunawardena',
    fullNameSinhala: 'එස්. ටී. ගුණවර්ධන',
    fullNameTamil: 'எஸ். டி. குணவர்தன',
    designationKey: 'testPages.desig.fieldAccounts',
    branchCode: 'ACC',
    category: 'BRANCH',
  },

  // Branch 3: Planning & Development Branch (PLN)
  {
    email: 'head.planning@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'S. K. Jayalath',
    fullNameSinhala: 'එස්. කේ. ජයලත්',
    fullNameTamil: 'எஸ். கே. ஜயலத்',
    designationKey: 'testPages.desig.headPlanning',
    branchCode: 'PLN',
    category: 'BRANCH',
  },
  {
    email: 'pma.ruwan@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'Ruwan Rajapaksha',
    fullNameSinhala: 'රුවන් රාජපක්ෂ',
    fullNameTamil: 'ருவன் ராஜபக்ஷ',
    designationKey: 'testPages.desig.pmaPlanning',
    branchCode: 'PLN',
    category: 'BRANCH',
  },
  {
    email: 'front.planning@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'R. S. Kumari',
    fullNameSinhala: 'ආර්. එස්. කුමාරි',
    fullNameTamil: 'ஆர். எஸ். குமாரி',
    designationKey: 'testPages.desig.frontPlanning',
    branchCode: 'PLN',
    category: 'BRANCH',
  },
  {
    email: 'field.planning@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'M. G. Wijesinghe',
    fullNameSinhala: 'එම්. ජී. විජේසිංහ',
    fullNameTamil: 'எம். ஜி. விஜேசிங்க',
    designationKey: 'testPages.desig.fieldPlanning',
    branchCode: 'PLN',
    category: 'BRANCH',
  },

  // Branch 4: Land & Housing Branch (LND)
  {
    email: 'head.land@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'M. D. Jayasuriya',
    fullNameSinhala: 'එම්. ඩී. ජයසූරිය',
    fullNameTamil: 'எம். டி. ஜயசூரிய',
    designationKey: 'testPages.desig.headLand',
    branchCode: 'LND',
    category: 'BRANCH',
  },
  {
    email: 'pma.land@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'C. S. Hewage',
    fullNameSinhala: 'සී. එස්. හේවාගේ',
    fullNameTamil: 'சி. எஸ். ஹேவாகே',
    designationKey: 'testPages.desig.pmaLand',
    branchCode: 'LND',
    category: 'BRANCH',
  },
  {
    email: 'front.land@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'T. M. Priyantha',
    fullNameSinhala: 'ටී. එම්. ප්‍රියන්ත',
    fullNameTamil: 'டி. எம். பிரியந்த',
    designationKey: 'testPages.desig.frontLand',
    branchCode: 'LND',
    category: 'BRANCH',
  },
  {
    email: 'housing@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'Anura Kumara',
    fullNameSinhala: 'අනුර කුමාර',
    fullNameTamil: 'அநுர குமார',
    designationKey: 'testPages.desig.fieldLand',
    branchCode: 'LND',
    category: 'BRANCH',
  },

  // Branch 5: Samurdhi & Social Security Branch (SMR)
  {
    email: 'head.samurdhi@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'H. P. Senaratne',
    fullNameSinhala: 'එච්. පී. සෙනරත්න',
    fullNameTamil: 'எச். பி. சேனாரத்ன',
    designationKey: 'testPages.desig.headSamurdhi',
    branchCode: 'SMR',
    category: 'BRANCH',
  },
  {
    email: 'pma.samurdhi@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'V. N. Rathnayake',
    fullNameSinhala: 'වී. එන්. රත්නායක',
    fullNameTamil: 'வி. என். ரத்நாயக்க',
    designationKey: 'testPages.desig.pmaSamurdhi',
    branchCode: 'SMR',
    category: 'BRANCH',
  },
  {
    email: 'front.samurdhi@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'M. K. Sandamali',
    fullNameSinhala: 'එම්. කේ. සඳමාලි',
    fullNameTamil: 'எம். கே. சந்தமாலி',
    designationKey: 'testPages.desig.frontSamurdhi',
    branchCode: 'SMR',
    category: 'BRANCH',
  },
  {
    email: 'field.samurdhi@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'K. L. Pathirana',
    fullNameSinhala: 'කේ. එල්. පතිරණ',
    fullNameTamil: 'கே. எல். பத்திரண',
    designationKey: 'testPages.desig.fieldSamurdhi',
    branchCode: 'SMR',
    category: 'BRANCH',
  },

  // Branch 6: Registrar & Postal Desk Branch (REG)
  {
    email: 'head.registrar@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'D. L. Wickramasinghe',
    fullNameSinhala: 'ඩී. එල්. වික්‍රමසිංහ',
    fullNameTamil: 'டி. எல். விக்கிரமசிங்க',
    designationKey: 'testPages.desig.headRegistrar',
    branchCode: 'REG',
    category: 'BRANCH',
  },
  {
    email: 'pma.registrar@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'B. A. Madushanka',
    fullNameSinhala: 'බී. ඒ. මධුශංක',
    fullNameTamil: 'பி. ஏ. மதுஷங்க',
    designationKey: 'testPages.desig.pmaRegistrar',
    branchCode: 'REG',
    category: 'BRANCH',
  },
  {
    email: 'frontdesk@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'Chaminda Silva',
    fullNameSinhala: 'චමින්ද සිල්වා',
    fullNameTamil: 'சமிந்த சில்வா',
    designationKey: 'testPages.desig.frontRegistrar',
    branchCode: 'REG',
    category: 'BRANCH',
  },
  {
    email: 'field.registrar@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'J. M. Sarath',
    fullNameSinhala: 'ජේ. එම්. සරත්',
    fullNameTamil: 'ஜே. எம். சரத்',
    designationKey: 'testPages.desig.fieldRegistrar',
    branchCode: 'REG',
    category: 'BRANCH',
  },

  // Branch 7: Grama Niladhari Operations Branch (GNO)
  {
    email: 'head.grama@sooriyawewa.ds.gov.lk',
    role: 'SECTION_HEAD',
    roleLabelKey: 'testPages.roleLabel.sectionHead',
    fullName: 'R. M. Karunathilaka',
    fullNameSinhala: 'ආර්. එම්. කරුණාතිලක',
    fullNameTamil: 'ஆர். எம். கருணாதிலக',
    designationKey: 'testPages.desig.headGrama',
    branchCode: 'GNO',
    category: 'BRANCH',
  },
  {
    email: 'pma.grama@sooriyawewa.ds.gov.lk',
    role: 'PMA',
    roleLabelKey: 'testPages.roleLabel.pma',
    fullName: 'E. M. Kumara',
    fullNameSinhala: 'ඊ. එම්. කුමාර',
    fullNameTamil: 'ஈ. எம். குமார',
    designationKey: 'testPages.desig.pmaGrama',
    branchCode: 'GNO',
    category: 'BRANCH',
  },
  {
    email: 'front.grama@sooriyawewa.ds.gov.lk',
    role: 'FRONT',
    roleLabelKey: 'testPages.roleLabel.frontDesk',
    fullName: 'A. B. Dissanayake',
    fullNameSinhala: 'ඒ. බී. දිසානායක',
    fullNameTamil: 'ஏ. பி. திசாநாயக்க',
    designationKey: 'testPages.desig.frontGrama',
    branchCode: 'GNO',
    category: 'BRANCH',
  },
  {
    email: 'field.grama@sooriyawewa.ds.gov.lk',
    role: 'HHL',
    roleLabelKey: 'testPages.roleLabel.fieldOfficer',
    fullName: 'P. H. Weerasinghe',
    fullNameSinhala: 'පී. එච්. වීරසිංහ',
    fullNameTamil: 'பி. எச். வீரசிங்க',
    designationKey: 'testPages.desig.fieldGrama',
    branchCode: 'GNO',
    category: 'BRANCH',
  },
];

const BRANCH_FILTER_CODES = ['ALL', 'ADM', 'ACC', 'PLN', 'LND', 'SMR', 'REG', 'GNO'] as const;

export default function TestAccountsPage() {
  const router = useRouter();
  const { t, formatNumber, localizeField } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [loggingInEmail, setLoggingInEmail] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);

  // One-Click Instant Login Function
  const handleInstantLogin = async (email: string) => {
    setLoginError(null);
    setLoggingInEmail(email);

    try {
      const response = await api.post<{
        success: boolean;
        message: string;
        data: { token: string; user: any };
      }>('/auth/login', {
        username: email,
        password: 'Admin@123',
      });

      if (response && response.success && response.data.token) {
        api.setToken(response.data.token);
        api.setUser(response.data.user);
        router.push('/dashboard');
      } else {
        setLoginError(response.message || t('testPages.loginFailed'));
        setLoggingInEmail(null);
      }
    } catch (err: any) {
      setLoginError(err.message || t('testPages.loginError'));
      setLoggingInEmail(null);
    }
  };

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(`${email}\nAdmin@123`);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  // Filter accounts
  const filteredAccounts = useMemo(() => {
    return TEST_ACCOUNTS_DATA.filter((acc) => {
      // Branch filter
      if (selectedBranch !== 'ALL' && acc.branchCode !== selectedBranch) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const roleLabel = t(acc.roleLabelKey).toLowerCase();
        const designation = t(acc.designationKey).toLowerCase();
        const branchName = t(`testPages.branchFull.${acc.branchCode}`).toLowerCase();
        const dutyLabel = acc.dutyCode
          ? t(`common.duties.${acc.dutyCode}`).toLowerCase()
          : '';
        return (
          acc.fullName.toLowerCase().includes(q) ||
          acc.fullNameSinhala.toLowerCase().includes(q) ||
          acc.fullNameTamil.toLowerCase().includes(q) ||
          acc.email.toLowerCase().includes(q) ||
          acc.role.toLowerCase().includes(q) ||
          acc.branchCode.toLowerCase().includes(q) ||
          roleLabel.includes(q) ||
          designation.includes(q) ||
          branchName.includes(q) ||
          (acc.dutyCode && acc.dutyCode.toLowerCase().includes(q)) ||
          dutyLabel.includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, selectedBranch, t]);

  // Group by category/branch for hierarchical rendering
  const executiveAccounts = filteredAccounts.filter((a) => a.category === 'EXECUTIVE');
  const dutiesAccounts = filteredAccounts.filter((a) => a.category === 'DUTIES');
  const branchAccounts = filteredAccounts.filter((a) => a.category === 'BRANCH');

  // Unique branches present in branchAccounts
  const groupedBranches = useMemo(() => {
    const map = new Map<string, { code: string; accounts: TestOfficer[] }>();
    for (const acc of branchAccounts) {
      if (!map.has(acc.branchCode)) {
        map.set(acc.branchCode, {
          code: acc.branchCode,
          accounts: [],
        });
      }
      map.get(acc.branchCode)!.accounts.push(acc);
    }
    return Array.from(map.values());
  }, [branchAccounts]);

  const renderOfficerCard = (officer: TestOfficer) => {
    const isLoggingIn = loggingInEmail === officer.email;
    const isCopied = copiedEmail === officer.email;
    const localizedName = localizeField(
      officer.fullName,
      officer.fullNameSinhala,
      officer.fullNameTamil
    );

    return (
      <div
        key={officer.email}
        className="flex flex-col justify-between h-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
      >
        <div>
          {/* Top badges */}
          <div className="flex items-start justify-between gap-1.5 flex-wrap min-h-[24px] mb-2.5">
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold leading-tight ${
                officer.role === 'ADMIN'
                  ? 'bg-purple-50 text-purple-800 border border-purple-200/80 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-900'
                  : officer.role === 'STAFF_OFFICER'
                  ? 'bg-indigo-50 text-indigo-800 border border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-900'
                  : officer.role === 'SECTION_HEAD'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-900'
                  : officer.role === 'FRONT'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-900'
                  : officer.role === 'HHL'
                  ? 'bg-teal-50 text-teal-800 border border-teal-200/80 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-900'
                  : 'bg-blue-50 text-blue-800 border border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-900'
              }`}
            >
              {t(officer.roleLabelKey)}
            </span>

            {officer.dutyCode && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold leading-tight bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800">
                {t(`common.duties.${officer.dutyCode}`)}
              </span>
            )}
          </div>

          {/* Officer Name & Designation */}
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
            {localizedName}
          </h4>

          <p className="text-xs text-blue-700 dark:text-blue-400 mt-1.5 font-medium leading-relaxed">
            {t(officer.designationKey)}
          </p>

          {/* Email & Credentials Box */}
          <div className="mt-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 text-xs font-mono space-y-1">
            <div className="text-slate-700 dark:text-slate-300 break-all leading-snug" title={officer.email}>
              <span className="text-slate-400 select-none">{t('testPages.emailLabel')}: </span>
              <span className="font-semibold">{officer.email}</span>
            </div>
            <div className="text-slate-600 dark:text-slate-400 leading-snug">
              <span className="text-slate-400 select-none">{t('testPages.passLabel')}: </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">Admin@123</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleInstantLogin(officer.email)}
            disabled={isLoggingIn}
            className={`flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
              isLoggingIn
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {isLoggingIn ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{t('testPages.loggingIn')}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t('testPages.instantLogin')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleCopy(officer.email)}
            title={t('testPages.copyTooltip')}
            aria-label={
              isCopied
                ? t('testPages.copiedCredentialsAria', { email: officer.email })
                : t('testPages.copyCredentialsAria', { email: officer.email })
            }
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
      {/* ── Top Navigation Bar ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/welcome" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
              <img
                src="/logo.png"
                alt={t('testPages.logoAlt')}
                className="w-8 h-8 object-contain shrink-0"
              />
              <div>
                <span className="font-bold text-sm text-slate-900 dark:text-white leading-none">SmartDS</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                  {t('testPages.brandSubtitle')}
                </span>
              </div>
            </Link>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
              {t('testPages.activeAccountsBadge', { count: formatNumber(TEST_ACCOUNTS_DATA.length) })}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/login"
              className="h-9 inline-flex items-center px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {t('testPages.manualSignIn')}
            </Link>
            <Link
              href="/register"
              className="h-9 inline-flex items-center px-3.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              {t('testPages.registerOfficer')}
            </Link>
          </div>
        </div>
      </header>

      {/* ── Page Header & Controls ────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-5 sm:py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  {t('testPages.qaDirectoryTag')}
                </span>
                <span>•</span>
                <span>{t('testPages.orgName')}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
                {t('testPages.pageTitle')}
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
              <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  {t('testPages.globalTestPassword')}
                </div>
                <div className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold text-sm">
                  Admin@123
                </div>
              </div>
            </div>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          {/* ── Search and Filter Controls ──────────────────────────────────── */}
          <div className="mt-5">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                aria-label={t('testPages.searchAriaLabel')}
                placeholder={t('testPages.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Branch Sub-Filter */}
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-semibold mr-1">
              {t('testPages.filterBranchLabel')}
            </span>
            {BRANCH_FILTER_CODES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setSelectedBranch(code)}
                className={`px-2.5 py-1 rounded-md border font-medium transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  selectedBranch === code
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t(`testPages.branchFilter.${code}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Content: Hierarchy View ──────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ══ SECTION 1: EXECUTIVE DIRECTORS ════════════════════════════════ */}
        {executiveAccounts.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <Crown className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {t('testPages.sectionExecutive')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {executiveAccounts.map(renderOfficerCard)}
            </div>
          </section>
        )}

        {/* ══ SECTION 2: SPECIAL OPERATIONAL DUTIES ══════════════════════════ */}
        {dutiesAccounts.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <Briefcase className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {t('testPages.sectionDuties')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {dutiesAccounts.map(renderOfficerCard)}
            </div>
          </section>
        )}

        {/* ══ SECTION 3: 7 DIVISIONAL BRANCHES (HIERARCHY) ══════════════════ */}
        {groupedBranches.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {t('testPages.sectionBranches')}
              </h2>
            </div>

            <div className="space-y-5">
              {groupedBranches.map((branch) => (
                <div
                  key={branch.code}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
                >
                  {/* Branch Header */}
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900 text-blue-700 dark:text-blue-300 font-semibold text-xs flex items-center justify-center shrink-0">
                        {branch.code}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                          {t(`testPages.branchFull.${branch.code}`)}
                        </h3>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mt-0.5">
                          {t('testPages.orgName')}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                      {t('testPages.branchOfficersBadge', {
                        count: formatNumber(branch.accounts.length),
                      })}
                    </span>
                  </div>

                  {/* 4 Standard Roles Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {branch.accounts.map(renderOfficerCard)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {filteredAccounts.length === 0 && (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
            <Users2 className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t('testPages.noAccountsTitle')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('testPages.noAccountsSubtitle')}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
