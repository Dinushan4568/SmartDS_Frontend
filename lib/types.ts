export type SystemRole =
  | 'ADMIN'
  | 'STAFF_OFFICER'
  | 'PMA'
  | 'MAIL_ENTRY'
  | 'SECTION_HEAD'
  | 'FRONT'
  | 'HHL'
  | 'DEV'
  | 'REGISTERED'
  | 'ANONYMOUS';

export type UserStatus = 'ACTIVE' | 'LOCKED' | 'BANNED' | 'INACTIVE';

export type LeaveType = 'CASUAL' | 'MEDICAL' | 'DUTY';

export type LeaveStatus =
  | 'PENDING'
  | 'RECOMMENDED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export type ActingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Branch {
  id: string;
  code: string;
  name: string;
  nameSinhala?: string | null;
  description?: string | null;
  _count?: {
    officers: number;
  };
}

export interface OfficerProfile {
  id: string;
  userId: string;
  officerCode: string;
  fullName: string;
  fullNameSinhala?: string | null;
  designation: string;
  branchId?: string | null;
  branch?: Branch | null;
  phone?: string | null;
  email?: string | null;
}

export interface DutyAssignment {
  id: string;
  userId: string;
  dutyCode: string;
  title: string;
  titleSinhala?: string | null;
  description?: string | null;
  assignedModules: string[];
  isPrimary: boolean;
  assignedById?: string | null;
  assignedBy?: {
    username: string;
    officer?: { fullName: string } | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface DutyPreset {
  dutyCode: string;
  title: string;
  titleSinhala: string;
  description: string;
  badgeColor: string;
  recommendedBaseRole: string;
  defaultModules: string[];
}

export interface SystemModuleInfo {
  key: string;
  name: string;
  nameSinhala: string;
  description: string;
  category: 'core' | 'operations' | 'approvals' | 'public';
  icon: string;
}

export interface User {
  id: string;
  username: string;
  role: SystemRole;
  status: UserStatus;
  approvalStatus?: string;
  createdAt: string;
  officer?: OfficerProfile | null;
  dutyAssignments?: DutyAssignment[];
  primaryDuty?: DutyAssignment | null;
  effectiveModules?: string[];
}

export interface LeaveQuotaCategory {
  entitlement?: number;
  approved: number;
  pending: number;
  totalUsed: number;
  remaining?: number;
}

export interface LeaveQuota {
  year: number;
  casual: LeaveQuotaCategory;
  medical: LeaveQuotaCategory;
  duty: LeaveQuotaCategory;
  combined: {
    entitlement: number;
    totalUsed: number;
    remaining: number;
  };
}

export interface LeaveRequest {
  id: string;
  leaveNumber: string;
  applicantId: string;
  applicant: {
    id: string;
    username: string;
    officer?: OfficerProfile | null;
  };
  leaveType: LeaveType;
  year: number;
  fromDate: string;
  toDate: string;
  numberOfDays: number | string;
  reason: string;
  contactAddress: string;
  actingOfficerId?: string | null;
  actingOfficer?: {
    id: string;
    username: string;
    officer?: OfficerProfile | null;
  } | null;
  actingStatus: ActingStatus;
  actingSignedAt?: string | null;
  status: LeaveStatus;
  recommendedById?: string | null;
  recommendedBy?: {
    id: string;
    username: string;
    officer?: OfficerProfile | null;
  } | null;
  recommendedAt?: string | null;
  recommendationRemarks?: string | null;
  approvedById?: string | null;
  approvedBy?: {
    id: string;
    username: string;
    officer?: OfficerProfile | null;
  } | null;
  approvedAt?: string | null;
  rejectionReason?: string | null;
  history?: LeaveApprovalHistory[];
  createdAt: string;
  applicantQuota?: LeaveQuota;
}

export interface LeaveApprovalHistory {
  id: string;
  leaveRequestId: string;
  action: string;
  actorId?: string | null;
  actorName: string;
  actorRole: SystemRole;
  statusBefore?: LeaveStatus | null;
  statusAfter: LeaveStatus;
  remarks?: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface LeaveReportSummary {
  year: number;
  officersCount: number;
  totalApplications: number;
  statusBreakdown: {
    approved: number;
    pending: number;
    recommended: number;
    rejected: number;
  };
  daysBreakdown: {
    totalDaysApproved: number;
    casualDays: number;
    medicalDays: number;
    dutyDays: number;
    utilizationRate: string;
  };
  monthlyDistribution: {
    month: number;
    monthName: string;
    leavesCount: number;
    days: number;
  }[];
  departmentBreakdown: {
    branchName: string;
    branchCode: string;
    officerCount: number;
    casualDays: number;
    medicalDays: number;
    totalDays: number;
    approvedLeaves: number;
  }[];
}

export interface AnnualRegisterRecord {
  index: number;
  officerId: string;
  officerCode: string;
  fullName: string;
  fullNameSinhala?: string | null;
  designation: string;
  branchName: string;
  branchSinhala?: string | null;
  casual: number;
  medical: number;
  duty: number;
  totalCombined: number;
  remaining: number;
}

export interface RolePermission {
  module: string;
  moduleSinhala: string;
  action: string;
  allowed: boolean;
}

export interface RoleDefinition {
  id: string;
  role: string;
  labelEn: string;
  labelSinhala: string;
  description: string;
  badgeColor: string;
  permissions: RolePermission[];
  isSystem: boolean;
  isActive: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// =============================================================
// STORE & INVENTORY TYPES
// =============================================================
export type RequisitionStatus =
  | 'REQUESTED'
  | 'RECOMMENDED'
  | 'APPROVED'
  | 'ISSUED'
  | 'CONFIRMED'
  | 'REJECTED';

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  nameSinhala?: string | null;
  category: string;
  unit: string;
  unitCost: number;
  currentStock: number;
  reorderLevel: number;
  location?: string | null;
  description?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockInflow {
  id: string;
  itemId: string;
  item: { code: string; name: string; unit: string; category: string };
  invoiceNumber?: string | null;
  supplierName?: string | null;
  quantity: number;
  unitCost?: number | null;
  notes?: string | null;
  receivedById?: string | null;
  receivedBy?: { username: string; officer?: { fullName: string } | null } | null;
  createdAt: string;
}

export interface RequisitionItem {
  id: string;
  requisitionId: string;
  itemId: string;
  item: { id: string; code: string; name: string; unit: string; currentStock: number };
  requestedQty: number;
  recommendedQty?: number | null;
  approvedQty?: number | null;
  issuedQty?: number | null;
}

export interface ItemRequisition {
  id: string;
  requisitionNumber: string;
  applicantId: string;
  applicant?: {
    id: string;
    username: string;
    role: string;
    officer?: { fullName: string; officerCode: string; designation: string } | null;
  };
  branchId?: string | null;
  branch?: { id: string; code: string; name: string } | null;
  purpose: string;
  status: RequisitionStatus;
  recommendedById?: string | null;
  recommendedBy?: { username?: string; officer?: { fullName: string; designation?: string } | null } | null;
  recommendedAt?: string | null;
  recommendationRemarks?: string | null;
  approvedById?: string | null;
  approvedBy?: { username?: string; officer?: { fullName: string; designation?: string } | null } | null;
  approvedAt?: string | null;
  approvalRemarks?: string | null;
  issuedById?: string | null;
  issuedBy?: { username?: string; officer?: { fullName: string; designation?: string } | null } | null;
  issuedAt?: string | null;
  confirmedAt?: string | null;
  rejectionReason?: string | null;
  items: RequisitionItem[];
  createdAt: string;
  updatedAt: string;
}


