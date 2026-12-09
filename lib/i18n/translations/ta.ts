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

export const ta = {
  common: commonTranslations.ta,
  nav: navTranslations.ta,
  dashboard: dashboardTranslations.ta,
  leaves: leavesTranslations.ta,
  inventory: inventoryTranslations.ta,
  mail: mailTranslations.ta,
  users: usersTranslations.ta,
  roles: rolesTranslations.ta,
  branches: branchesTranslations.ta,
  duties: dutiesTranslations.ta,
  audit: auditTranslations.ta,
  maintainer: maintainerTranslations.ta,
  auth: authTranslations.ta,
  welcome: welcomeTranslations.ta,
  testPages: testPagesTranslations.ta,
} as const;
