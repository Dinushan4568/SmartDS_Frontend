import { commonTranslations } from './modules/common';
import { navTranslations } from './modules/nav';
import { dashboardTranslations } from './modules/dashboard';
import { leavesTranslations } from './modules/leaves';
import { inventoryTranslations } from './modules/inventory';
import { mailTranslations } from './modules/mail';
import { usersTranslations } from './modules/users';
import { rolesTranslations } from './modules/roles';
import { branchesTranslations } from './modules/branches';
import { dutiesTranslations } from './modules/duties';
import { auditTranslations } from './modules/audit';
import { maintainerTranslations } from './modules/maintainer';
import { authTranslations } from './modules/auth';
import { welcomeTranslations } from './modules/welcome';
import { testPagesTranslations } from './modules/testPages';

export const en = {
  common: commonTranslations.en,
  nav: navTranslations.en,
  dashboard: dashboardTranslations.en,
  leaves: leavesTranslations.en,
  inventory: inventoryTranslations.en,
  mail: mailTranslations.en,
  users: usersTranslations.en,
  roles: rolesTranslations.en,
  branches: branchesTranslations.en,
  duties: dutiesTranslations.en,
  audit: auditTranslations.en,
  maintainer: maintainerTranslations.en,
  auth: authTranslations.en,
  welcome: welcomeTranslations.en,
  testPages: testPagesTranslations.en,
} as const;
