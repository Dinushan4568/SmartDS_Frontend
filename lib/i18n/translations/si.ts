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

export const si = {
  common: commonTranslations.si,
  nav: navTranslations.si,
  dashboard: dashboardTranslations.si,
  leaves: leavesTranslations.si,
  inventory: inventoryTranslations.si,
  mail: mailTranslations.si,
  users: usersTranslations.si,
  roles: rolesTranslations.si,
  branches: branchesTranslations.si,
  duties: dutiesTranslations.si,
  audit: auditTranslations.si,
  maintainer: maintainerTranslations.si,
  auth: authTranslations.si,
  welcome: welcomeTranslations.si,
  testPages: testPagesTranslations.si,
} as const;
