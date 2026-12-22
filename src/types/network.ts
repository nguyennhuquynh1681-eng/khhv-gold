import { AdmissionOption, StudentProfile } from './unichoice';

export type UserRole = 'student' | 'advisor' | 'coordinator';

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  student: {
    label: 'Học sinh',
    shortLabel: 'Học sinh',
    description:
      'Học sinh THPT đang tìm hiểu ngành học và xây dựng nguyện vọng xét tuyển đại học.',
    badgeClass: 'text-orange-900 bg-amber-50 border-amber-200',
  },
  advisor: {
    label: 'Người tư vấn',
    shortLabel: 'Cố vấn',
    description:
      'Cựu học sinh, sinh viên đại học hoặc người có kinh nghiệm thực tế trong lĩnh vực ngành nghề.',
    badgeClass: 'text-teal-800 bg-teal-50 border-teal-200',
  },
  coordinator: {
    label: 'Điều phối viên',
    shortLabel: 'Điều phối',
    description: 'Người quản lý và điều hành mạng lưới tư vấn tuyển sinh của nhà trường.',
    badgeClass: 'text-stone-800 bg-stone-100 border-stone-300',
  },
};

export const MAJOR_GROUPS: string[] = [
  'Sư phạm',
  'Ngôn ngữ học ứng dụng',
  'Truyền thông đa phương tiện',
  'Kinh tế quốc tế',
  'Logistics và Quản lý chuỗi cung ứng',
  'Công nghệ thông tin & Khoa học dữ liệu',
];

export const VIETNAM_REGIONS: string[] = [
  'Đồng bằng sông Hồng',
  'Trung du và miền núi phía Bắc',
  'Bắc Trung Bộ và Duyên hải miền Trung',
  'Tây Nguyên',
  'Đông Nam Bộ',
  'Đồng bằng sông Cửu Long',
];

export const VIETNAM_PROVINCES: string[] = [
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
  'Bắc Ninh',
  'Nghệ An',
  'Thanh Hóa',
  'Thừa Thiên Huế',
  'Bình Dương',
  'Đồng Nai',
  'Lâm Đồng',
  'Khánh Hòa',
  'Quảng Ninh',
];

export const HANDBOOK_TOPICS: string[] = [
  'Trải nghiệm học tập tại đại học',
  'Chương trình đào tạo và môn học chuyên ngành',
  'Yêu cầu ngoại ngữ và kỹ năng',
  'Chi phí học tập và sinh hoạt',
  'Cơ hội thực tập và việc làm',
  'Áp lực, khó khăn và cách thích nghi',
  'Kinh nghiệm chọn trường và chọn ngành',
  'Những điều cần biết trước khi đăng ký nguyện vọng',
];

export interface AuthUser {
  id: string;
  identifier: string; // Email hoặc tên đăng nhập
  passwordHash: string;
  role: UserRole;
  fullName: string;
  school: string;
  province: string;
  region: string;
  createdAt: string;
}

export interface NetworkStudentProfile {
  userId: string;
  linkedAccountId: string;
  fullName: string;
  school: string;
  province: string;
  grade: StudentProfile['grade'];
  region: string;
  interestedMajorGroups: string[];
  updatedAt: string;
}

export interface AdvisorProfile {
  userId: string;
  fullName: string;
  highSchool: string;
  province: string;
  region: string;
  university: string;
  major: string;
  graduationYear: string;
  bio: string;
  majorGroups: string[];
  updatedAt: string;
}

export interface CoordinatorProfile {
  userId: string;
  fullName: string;
  organization: string;
  province: string;
  region: string;
  updatedAt: string;
}

export interface ConsultationGroup {
  id: string;
  name: string;
  majorGroup: string;
  description: string;
  school: string;
  province: string;
  region: string;
  targetStudentsMin: number;
  targetStudentsMax: number;
  targetAdvisorsMin: number;
  targetAdvisorsMax: number;
  status: 'open' | 'closed';
  faqs: string[];
  createdBy: string;
  createdAt: string;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  roleInGroup: 'student' | 'advisor';
  joinedAt: string;
}

export interface AdvisorAssignment {
  id: string;
  advisorId: string;
  studentId: string;
  groupId: string;
  school: string;
  region: string;
  majorGroup: string;
  assignedBy: string;
  assignedAt: string;
}

export interface StudentQuestion {
  id: string;
  studentId: string;
  studentName: string;
  studentSchool: string;
  studentRegion: string;
  groupId: string;
  majorGroup: string;
  title: string;
  content: string;
  status: 'open' | 'answered';
  answer?: string;
  answeredBy?: string;
  answeredByName?: string;
  answeredAt?: string;
  createdAt: string;
}

export type HandbookStatus = 'pending' | 'published' | 'rejected';

export interface HandbookEntry {
  id: string;
  question: string;
  answer: string;
  authorId: string;
  authorName: string;
  authorRoleLabel: string;
  university: string;
  major: string;
  cohortOrYear: string;
  majorGroup: string;
  topic: string;
  imageUrl?: string;
  status: HandbookStatus;
  reviewNote?: string;
  isIllustrativeSample: boolean;
  createdAt: string;
  publishedAt?: string;
}

export interface HandbookFavorite {
  id: string;
  userId: string;
  entryId: string;
  savedAt: string;
}

export interface ProposalOptionChange {
  type: 'add' | 'remove' | 'reorder' | 'update';
  summary: string;
}

export interface RecommendationRequest {
  id: string;
  studentId: string;
  studentName: string;
  advisorId: string;
  advisorName: string;
  groupId?: string;
  beforeOptions: AdmissionOption[];
  proposedOptions: AdmissionOption[];
  changes: ProposalOptionChange[];
  reason: string;
  advisorNote: string;
  status: 'pending' | 'accepted' | 'rejected';
  studentResponseNote?: string;
  createdAt: string;
  respondedAt?: string;
}

export interface DecisionHistoryRecord {
  id: string;
  studentId: string;
  date: string;
  source: 'manual' | 'advisor_proposal' | 'handbook_reflection';
  title: string;
  detail: string;
  beforeSummary?: string;
  afterSummary?: string;
  actorName: string;
}

export interface ConfidenceRecord {
  id: string;
  studentId: string;
  entryId?: string;
  entryQuestion?: string;
  majorGroup: string;
  optionName: string;
  beforeScore: number;
  afterScore: number;
  learnedNote: string;
  hesitationNote: string;
  continueChoice: string;
  adjustWishChoice: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type:
    | 'proposal'
    | 'proposal_response'
    | 'question'
    | 'answer'
    | 'handbook'
    | 'assignment'
    | 'group';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NetworkDataSnapshot {
  users: AuthUser[];
  studentProfiles: NetworkStudentProfile[];
  advisorProfiles: AdvisorProfile[];
  coordinatorProfiles: CoordinatorProfile[];
  consultationGroups: ConsultationGroup[];
  groupMembers: GroupMember[];
  advisorAssignments: AdvisorAssignment[];
  questions: StudentQuestion[];
  handbookEntries: HandbookEntry[];
  handbookFavorites: HandbookFavorite[];
  recommendationRequests: RecommendationRequest[];
  decisionHistory: DecisionHistoryRecord[];
  confidenceRecords: ConfidenceRecord[];
  notifications: AppNotification[];
}

export const NETWORK_STORAGE_KEYS = {
  users: 'users',
  studentProfiles: 'studentProfiles',
  advisorProfiles: 'advisorProfiles',
  coordinatorProfiles: 'coordinatorProfiles',
  consultationGroups: 'consultationGroups',
  groupMembers: 'groupMembers',
  advisorAssignments: 'advisorAssignments',
  questions: 'questions',
  handbookEntries: 'handbookEntries',
  handbookFavorites: 'handbookFavorites',
  recommendationRequests: 'recommendationRequests',
  decisionHistory: 'decisionHistory',
  confidenceRecords: 'confidenceRecords',
  notifications: 'notifications',
  sessionUserId: 'unichoice_active_session_user_id',
} as const;
