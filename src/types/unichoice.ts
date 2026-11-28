export type PageId =
  | 'overview'
  | 'journal'
  | 'options'
  | 'compare'
  | 'behavior'
  | 'report'
  | 'settings';

export type OptionStatus = 'considering' | 'priority' | 'eliminated' | 'decided';

export type CriteriaKey =
  | 'interest'
  | 'fit'
  | 'finance'
  | 'location'
  | 'quality'
  | 'career'
  | 'competition'
  | 'custom';

export type SubjectKey =
  | 'toan'
  | 'van'
  | 'anh'
  | 'ly'
  | 'hoa'
  | 'sinh'
  | 'su'
  | 'dia'
  | 'tin';

export interface AcademicProfile {
  scores: Record<SubjectKey, number>;
  desiredCombos: string[];
  strengths: string[];
  customStrength: string;
}

export interface StatusHistoryItem {
  date: string;
  from: OptionStatus | '';
  to: OptionStatus;
  reason: string;
}

export interface AdmissionOption {
  id: string;
  university: string;
  major: string;
  method: string;
  combo: string;
  benchmarkScore: number;
  strengthTags: string[];
  reason: string;
  pros: string;
  cons: string;
  interest: number;
  fit: number;
  status: OptionStatus;
  startDate: string;
  decidedDate: string;
  scores: Record<CriteriaKey, number>;
  compareNote: string;
  statusHistory: StatusHistoryItem[];
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  optionName: string;
  method: string;
  interestReason: string;
  hesitationFactors: string;
  decisionReason: string;
  changeFactors: string;
  confidence: number;
  confusion: number;
  durationMinutes: number;
  notes: string;
}

export interface StudentProfile {
  fullName: string;
  studentCode: string;
  grade: 'Lớp 10' | 'Lớp 11' | 'Lớp 12';
  school: string;
  journeyStartDate: string;
  anonymizeInReport: boolean;
}

export interface CriteriaConfig {
  customLabel: string;
  weights: Record<CriteriaKey, number>;
}

export interface ActivityLog {
  id: string;
  time: string;
  type: 'journal' | 'option' | 'status' | 'profile';
  text: string;
}

export interface AppState {
  profile: StudentProfile;
  academicProfile: AcademicProfile;
  criteriaConfig: CriteriaConfig;
  options: AdmissionOption[];
  journals: JournalEntry[];
  activities: ActivityLog[];
  selectedCompareIds: string[];
}

export interface StudentAccount {
  id: string;
  createdAt: string;
  state: AppState;
}

export interface AccountStore {
  activeAccountId: string;
  accounts: StudentAccount[];
}

export interface OverloadSignal {
  id: string;
  indicator: string;
  message: string;
}

export interface OptionDurationItem {
  id: string;
  title: string;
  university: string;
  status: OptionStatus;
  startDate: string;
  endDate: string;
  days: number;
}

export interface ChangeEventItem {
  date: string;
  optionTitle: string;
  from: OptionStatus;
  to: OptionStatus;
  reason: string;
}

export interface AnalyticsSummary {
  consideringCount: number;
  priorityCount: number;
  eliminatedCount: number;
  decidedCount: number;
  uniqueUniversities: number;
  uniqueMethods: number;
  totalStatusChanges: number;
  priorityChanges: number;
  returnedFromEliminated: number;
  changedAfterDecided: number;
  currentConfidence: number;
  currentConfusion: number;
  avgConfidence: number;
  avgConfusion: number;
  earliestDate: string;
  journeyDays: number;
  totalThinkingMinutes: number;
  optionDurations: OptionDurationItem[];
  avgDecidedDays: number | null;
  changesByWeek: [string, number][];
  changesByMonth: [string, number][];
  activeOptionsSeries: { date: string; count: number }[];
  sortedJournals: JournalEntry[];
  changeEvents: ChangeEventItem[];
  signals: OverloadSignal[];
}

export interface OptionRecommendation {
  option: AdmissionOption;
  totalMatchScore: number;
  comboMatched: boolean;
  comboScore: number;
  scoreFitPoints: number;
  comboMatchPoints: number;
  strengthMatchPoints: number;
  criteriaPoints: number;
  matchedStrengths: string[];
  scoreGap: number;
}

export const SCALE_LABELS: Record<number, string> = {
  1: 'Rất thấp',
  2: 'Thấp',
  3: 'Trung bình',
  4: 'Cao',
  5: 'Rất cao',
};

export const STATUS_META: Record<
  OptionStatus,
  { label: string; textClass: string; bgClass: string; borderClass: string }
> = {
  considering: {
    label: 'Đang cân nhắc',
    textClass: 'text-orange-950',
    bgClass: 'bg-orange-100',
    borderClass: 'border-orange-400',
  },
  priority: {
    label: 'Ưu tiên',
    textClass: 'text-stone-950',
    bgClass: 'bg-amber-400',
    borderClass: 'border-amber-500',
  },
  eliminated: {
    label: 'Đã loại bỏ',
    textClass: 'text-stone-700',
    bgClass: 'bg-stone-200',
    borderClass: 'border-stone-400',
  },
  decided: {
    label: 'Đã quyết định',
    textClass: 'text-white',
    bgClass: 'bg-emerald-600',
    borderClass: 'border-emerald-700',
  },
};

export const ADMISSION_METHODS: string[] = [
  'Xét điểm thi tốt nghiệp THPT',
  'Xét học bạ THPT',
  'Đánh giá năng lực / Đánh giá tư duy',
  'Xét tuyển kết hợp chứng chỉ quốc tế',
  'Xét tuyển thẳng / Ưu tiên xét tuyển',
  'Phương thức khác',
];

export const SUBJECT_LIST: { key: SubjectKey; label: string }[] = [
  { key: 'toan', label: 'Toán' },
  { key: 'van', label: 'Ngữ văn' },
  { key: 'anh', label: 'Tiếng Anh' },
  { key: 'ly', label: 'Vật lí' },
  { key: 'hoa', label: 'Hóa học' },
  { key: 'sinh', label: 'Sinh học' },
  { key: 'su', label: 'Lịch sử' },
  { key: 'dia', label: 'Địa lí' },
  { key: 'tin', label: 'Tin học' },
];

export const ADMISSION_COMBOS: {
  code: string;
  label: string;
  subjects: [SubjectKey, SubjectKey, SubjectKey];
}[] = [
  { code: 'A00', label: 'A00 (Toán - Lí - Hóa)', subjects: ['toan', 'ly', 'hoa'] },
  { code: 'A01', label: 'A01 (Toán - Lí - Anh)', subjects: ['toan', 'ly', 'anh'] },
  { code: 'D01', label: 'D01 (Toán - Văn - Anh)', subjects: ['toan', 'van', 'anh'] },
  { code: 'B00', label: 'B00 (Toán - Hóa - Sinh)', subjects: ['toan', 'hoa', 'sinh'] },
  { code: 'C00', label: 'C00 (Văn - Sử - Địa)', subjects: ['van', 'su', 'dia'] },
  { code: 'C01', label: 'C01 (Toán - Văn - Lí)', subjects: ['toan', 'van', 'ly'] },
  { code: 'D07', label: 'D07 (Toán - Hóa - Anh)', subjects: ['toan', 'hoa', 'anh'] },
  { code: 'K01', label: 'K01 (Toán - Tin - Anh)', subjects: ['toan', 'tin', 'anh'] },
];

export const STRENGTH_OPTIONS: string[] = [
  'Tư duy logic & Toán học',
  'Lập trình & Công nghệ',
  'Giao tiếp & Ngoại ngữ',
  'Phân tích kinh doanh',
  'Sáng tạo & Thiết kế',
  'Nghiên cứu khoa học',
  'Lãnh đạo & Tổ chức',
  'Ngôn ngữ & Viết lách',
];

export const CRITERIA_LIST: { key: CriteriaKey; label: string }[] = [
  { key: 'interest', label: 'Mức độ yêu thích' },
  { key: 'fit', label: 'Mức độ phù hợp với năng lực' },
  { key: 'finance', label: 'Điều kiện tài chính' },
  { key: 'location', label: 'Vị trí địa lý' },
  { key: 'quality', label: 'Chất lượng đào tạo' },
  { key: 'career', label: 'Triển vọng nghề nghiệp' },
  { key: 'competition', label: 'Mức độ cạnh tranh tuyển sinh' },
  { key: 'custom', label: 'Tiêu chí cá nhân khác' },
];
