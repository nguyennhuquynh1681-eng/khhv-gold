export type PageId =
  | 'test'
  | 'profile'
  | 'methods'
  | 'behavior'
  | 'journal'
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
  gpaByGrade: {
    grade10: number | null;
    grade11: number | null;
    grade12: number | null;
  };
  mockExams: {
    attempt1: number | null;
    attempt2: number | null;
    attempt3: number | null;
    attempt4: number | null;
    blockNote: string;
  };
  competencyScores: {
    hsa: number | null;
    tsa: number | null;
  };
  certificates: {
    ielts: string;
    otherLanguages: string;
    sat: string;
    awards: string;
  };
  favoriteSubjects: string[];
  customFavoriteSubject: string;
  hobbies: string;
  careerFields: string[];
  customCareerField: string;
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
  estimatedTuition?: string;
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
  type: 'journal' | 'option' | 'status' | 'profile' | 'method' | 'test';
  text: string;
}

export type BehavioralDimensionKey = 'infoLoad' | 'paralysis' | 'regret' | 'stress';

export interface BehavioralTestQuestion {
  id: string;
  dimension: BehavioralDimensionKey;
  dimensionLabel: string;
  text: string;
}

export interface BehavioralTestResult {
  id: string;
  date: string;
  answers: Record<string, number>;
  rawScore: number;
  maxScore: number;
  percentage: number;
  level: 'low' | 'mild' | 'moderate' | 'high';
  levelLabel: string;
  dimensions: Record<BehavioralDimensionKey, number>;
  summary: string;
  recommendations: string[];
}

export type OverloadLevel = 'stable' | 'watch' | 'moderate' | 'high';

export interface OverloadComponentScore {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  detail: string;
}

export interface SupportAction {
  id: string;
  priority: 'urgent' | 'recommended' | 'habit';
  title: string;
  description: string;
  targetPage?: PageId;
  actionLabel?: string;
}

export interface OverloadAssessment {
  score: number;
  level: OverloadLevel;
  levelLabel: string;
  needsSupport: boolean;
  headline: string;
  explanation: string;
  hasTestResult: boolean;
  components: OverloadComponentScore[];
  supportActions: SupportAction[];
}

export interface AppState {
  profile: StudentProfile;
  academicProfile: AcademicProfile;
  interestedMethodCodes: string[];
  customAdmissionMethods?: string[];
  testResults: BehavioralTestResult[];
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
  interestedMethodsCount: number;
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
  latestTestResult: BehavioralTestResult | null;
  overloadAssessment: OverloadAssessment;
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

export type MethodCategory = 'core' | 'separate_exam' | 'combined' | 'direct';

export interface MoetMethodInfo {
  code: string;
  name: string;
  shortName: string;
  category: MethodCategory;
  categoryLabel: string;
  countsTowardSchoolCap: boolean;
  overloadRisk: 'low' | 'medium' | 'high';
  overloadRiskLabel: string;
  summary: string;
  requirements: string;
  suitableFor: string;
  overloadNote: string;
}

export const MOET_REGULATION_HIGHLIGHTS = {
  currentYear: 2027,
  maxMethodsPerSchool: 5,
  roadmap2027PerProgram: 3,
  roadmap2028PerProgram: 2,
  unifiedSystemRule:
    'Năm tuyển sinh 2027 (hiện hành): không còn xét tuyển sớm tách rời trước kỳ thi; toàn bộ nguyện vọng được đồng bộ và xét tuyển tập trung trên Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
  capRule:
    'Theo quy chế áp dụng từ năm 2027 (hiện hành), mỗi ngành/chương trình đào tạo giới hạn tối đa 03 phương thức (trong trần tối đa 05 PT/trường, không tính xét tuyển thẳng); từ năm 2028 tiếp tục siết còn tối đa 02 phương thức/ngành.',
  scoreRule:
    'Các trường phải công khai quy tắc quy đổi điểm tương đương giữa các phương thức và tiến tới bỏ điểm cộng/thưởng từ năm 2028.',
};

export const MOET_ADMISSION_METHODS: MoetMethodInfo[] = [
  {
    code: '100',
    name: 'Xét kết quả thi tốt nghiệp THPT',
    shortName: 'Xét điểm thi tốt nghiệp THPT',
    category: 'core',
    categoryLabel: 'Phổ thông chính thức',
    countsTowardSchoolCap: true,
    overloadRisk: 'low',
    overloadRiskLabel: 'Áp lực phân tán thấp',
    summary:
      'Sử dụng điểm bài thi tốt nghiệp THPT theo các tổ hợp môn xét tuyển mà trường đại học công bố.',
    requirements: 'Tham dự kỳ thi tốt nghiệp THPT; đạt ngưỡng đảm bảo chất lượng đầu vào của trường/ngành.',
    suitableFor: 'Tất cả học sinh THPT muốn tập trung ôn chắc chương trình lớp 12 theo 1 tổ hợp trọng tâm.',
    overloadNote:
      'Là phương thức nền tảng, minh bạch và ít làm phân tán sức học nhất vì trùng khớp trực tiếp với kỳ thi tốt nghiệp.',
  },
  {
    code: '200',
    name: 'Xét kết quả học tập cấp THPT (Học bạ)',
    shortName: 'Xét học bạ THPT',
    category: 'core',
    categoryLabel: 'Phổ thông chính thức',
    countsTowardSchoolCap: true,
    overloadRisk: 'medium',
    overloadRiskLabel: 'Dễ đăng ký dàn trải',
    summary:
      'Xét tổng điểm trung bình các môn học bạ THPT theo tổ hợp (theo quy chế mới phải tính cả kết quả cả năm lớp 12, không xét sớm tách rời).',
    requirements: 'Bảng điểm học bạ đủ các kỳ theo quy định; đáp ứng ngưỡng học lực tối thiểu nếu ngành yêu cầu.',
    suitableFor: 'Học sinh có phong độ học tập đều đặn qua các học kỳ ở trường THPT.',
    overloadNote:
      'Vì điều kiện nộp hồ sơ khá thuận lợi, học sinh dễ đăng ký quá nhiều trường cùng lúc, làm tăng số lượng lựa chọn cần cân nhắc.',
  },
  {
    code: '301',
    name: 'Xét tuyển thẳng & Ưu tiên xét tuyển theo Quy chế',
    shortName: 'Xét tuyển thẳng / Ưu tiên xét tuyển',
    category: 'direct',
    categoryLabel: 'Tuyển thẳng / Đặc thù',
    countsTowardSchoolCap: false,
    overloadRisk: 'low',
    overloadRiskLabel: 'Ít gây quá tải lựa chọn',
    summary:
      'Dành cho thí sinh đạt giải học sinh giỏi quốc gia, quốc tế, cuộc thi KHKT cấp quốc gia/quốc tế hoặc thuộc diện cử tuyển, chính sách theo Điều 8 Quy chế tuyển sinh.',
    requirements: 'Minh chứng giải thưởng hoặc hồ sơ đối tượng ưu tiên hợp lệ đúng ngành phù hợp.',
    suitableFor: 'Học sinh có thành tích thi HSG, KHKT cấp quốc gia/quốc tế hoặc thuộc diện ưu tiên quy chế.',
    overloadNote:
      'Không tính vào trần tối đa 5 phương thức của cơ sở đào tạo; giúp rút ngắn đáng kể thời gian do dự nếu đủ điều kiện.',
  },
  {
    code: '401',
    name: 'Thi đánh giá năng lực / đánh giá tư duy do trường tự tổ chức',
    shortName: 'Kỳ thi riêng do trường tổ chức',
    category: 'separate_exam',
    categoryLabel: 'Kỳ thi đánh giá riêng',
    countsTowardSchoolCap: true,
    overloadRisk: 'high',
    overloadRiskLabel: 'Nguy cơ quá tải lịch ôn thi cao',
    summary:
      'Tham dự bài thi đánh giá năng lực, đánh giá tư duy hoặc bài thi chuyên biệt do chính trường đại học đó tổ chức.',
    requirements: 'Đăng ký dự thi trực tiếp với trường tổ chức, đóng lệ phí và thi theo lịch riêng của từng trường.',
    suitableFor: 'Học sinh đã xác định rõ 1–2 trường mục tiêu có tổ chức kỳ thi riêng.',
    overloadNote:
      'Nếu đăng ký nhiều kỳ thi riêng của nhiều trường khác nhau cùng lúc, học sinh rất dễ kiệt sức và rối loạn lịch ôn tập.',
  },
  {
    code: '402',
    name: 'Sử dụng kết quả thi ĐGNL / ĐGTD của đơn vị khác tổ chức',
    shortName: 'Đánh giá năng lực / Đánh giá tư duy liên trường',
    category: 'separate_exam',
    categoryLabel: 'Kỳ thi đánh giá riêng',
    countsTowardSchoolCap: true,
    overloadRisk: 'medium',
    overloadRiskLabel: 'Cần kiểm soát số đợt thi',
    summary:
      'Dùng điểm thi ĐGNL ĐHQG Hà Nội (HSA), ĐHQG TP.HCM (V-ACT), ĐGTD Bách khoa (TSA) hoặc V-SAT để xét tuyển vào nhiều trường chấp nhận kết quả.',
    requirements: 'Phiếu điểm thi còn hiệu lực trong năm tuyển sinh; tra cứu bảng quy đổi điểm của từng trường.',
    suitableFor: 'Học sinh muốn dùng 1 bài thi chuẩn hóa mở rộng cơ hội cho nhóm trường kỹ thuật hoặc tổng hợp.',
    overloadNote:
      'Chỉ nên chọn tối đa 1 kỳ thi ĐGNL/ĐGTD phù hợp với nhóm ngành thay vì thi tràn lan nhiều kỳ thi khác cấu trúc đề.',
  },
  {
    code: '405',
    name: 'Kết hợp điểm thi tốt nghiệp THPT với điểm thi năng khiếu',
    shortName: 'Thi tốt nghiệp + Năng khiếu',
    category: 'combined',
    categoryLabel: 'Xét tuyển kết hợp',
    countsTowardSchoolCap: true,
    overloadRisk: 'high',
    overloadRiskLabel: 'Đòi hỏi thời gian chuẩn bị kép',
    summary:
      'Kết hợp điểm môn văn hóa từ kỳ thi tốt nghiệp THPT với điểm thi các môn năng khiếu (Vẽ, Nhạc, Kiến trúc, Báo chí, Thể chất...).',
    requirements: 'Tham gia thi năng khiếu trực tiếp hoặc nộp bài thi theo lịch của trường có ngành đặc thù.',
    suitableFor: 'Học sinh định hướng nhóm ngành Kiến trúc, Mỹ thuật, Nghệ thuật, Sư phạm đặc thù.',
    overloadNote:
      'Vừa ôn thi văn hóa vừa luyện năng khiếu dễ gây áp lực thời gian nếu bạn vẫn giữ song song nhiều ngành không liên quan.',
  },
  {
    code: '409',
    name: 'Kết hợp kết quả thi tốt nghiệp THPT với chứng chỉ quốc tế',
    shortName: 'Kết hợp chứng chỉ quốc tế (IELTS/SAT)',
    category: 'combined',
    categoryLabel: 'Xét tuyển kết hợp',
    countsTowardSchoolCap: true,
    overloadRisk: 'medium',
    overloadRiskLabel: 'Dễ áp lực chứng chỉ nếu gấp gáp',
    summary:
      'Quy đổi hoặc kết hợp chứng chỉ ngoại ngữ quốc tế (IELTS, TOEFL...) hoặc chuẩn hóa (SAT, ACT, A-Level) cùng điểm thi tốt nghiệp THPT.',
    requirements: 'Chứng chỉ còn thời hạn đến ngày xét tuyển; đạt mức điểm tối thiểu theo bảng quy đổi của trường.',
    suitableFor: 'Học sinh đã có sẵn nền tảng ngoại ngữ hoặc đã sở hữu chứng chỉ từ lớp 11 – đầu lớp 12.',
    overloadNote:
      'Nếu sát kỳ thi mới chạy đua thi lại IELTS/SAT nhiều lần sẽ tiêu tốn rất nhiều thời gian và tâm lý bất ổn.',
  },
  {
    code: '500',
    name: 'Phương thức xét tuyển khác theo đề án của trường',
    shortName: 'Phương thức khác (Phỏng vấn / Hồ sơ tổng hợp)',
    category: 'combined',
    categoryLabel: 'Đặc thù theo đề án',
    countsTowardSchoolCap: true,
    overloadRisk: 'medium',
    overloadRiskLabel: 'Quy chế mỗi trường khác nhau',
    summary:
      'Các phương thức tổng hợp hoặc phỏng vấn trực tiếp đánh giá hồ sơ năng lực, học bạ kết hợp chứng chỉ/thành tích theo đề án riêng.',
    requirements: 'Chuẩn bị hồ sơ năng lực, bài luận hoặc tham gia vòng phỏng vấn tùy từng cơ sở đào tạo.',
    suitableFor: 'Học sinh ứng tuyển các chương trình liên kết, chất lượng cao hoặc trường có xét hồ sơ toàn diện.',
    overloadNote:
      'Cần đọc kỹ quy đổi điểm từng trường; giữ quá nhiều phương thức 500 khác nhau khiến học sinh dễ rối thông tin.',
  },
];

export const BEHAVIORAL_TEST_QUESTIONS: BehavioralTestQuestion[] = [
  {
    id: 'q1',
    dimension: 'infoLoad',
    dimensionLabel: 'Quá tải thông tin & phương thức',
    text: 'Tôi cảm thấy choáng ngợp khi phải theo dõi quá nhiều phương thức xét tuyển, tổ hợp môn và cách quy đổi điểm giữa các trường.',
  },
  {
    id: 'q2',
    dimension: 'infoLoad',
    dimensionLabel: 'Quá tải thông tin & phương thức',
    text: 'Tôi có xu hướng mở thêm trường, thêm ngành hoặc thêm phương thức xét tuyển mới dù danh sách hiện tại đã khá dài.',
  },
  {
    id: 'q3',
    dimension: 'infoLoad',
    dimensionLabel: 'Quá tải thông tin & phương thức',
    text: 'Sau khi đọc nhiều bài tư vấn tuyển sinh trên mạng, tôi thường thấy rối hơn thay vì sáng tỏ hơn.',
  },
  {
    id: 'q4',
    dimension: 'paralysis',
    dimensionLabel: 'Trì hoãn & tê liệt quyết định',
    text: 'Càng có nhiều lựa chọn đặt cạnh nhau, tôi càng khó sắp xếp đâu là nguyện vọng ưu tiên số 1.',
  },
  {
    id: 'q5',
    dimension: 'paralysis',
    dimensionLabel: 'Trì hoãn & tê liệt quyết định',
    text: 'Tôi thường trì hoãn việc chốt phương án vì sợ rằng quyết định hôm nay sẽ làm mất cơ hội ở một trường/ngành khác.',
  },
  {
    id: 'q6',
    dimension: 'regret',
    dimensionLabel: 'Dao động & sợ bỏ lỡ',
    text: 'Tôi hay đổi ý qua lại giữa các ngành học khác nhau hoặc muốn quay lại phương án mình đã từng gạch bỏ.',
  },
  {
    id: 'q7',
    dimension: 'regret',
    dimensionLabel: 'Dao động & sợ bỏ lỡ',
    text: 'Khi nghe bạn bè hoặc người xung quanh nhắc đến một ngành/kỳ thi khác, tôi lập tức nghi ngờ lựa chọn hiện tại của bản thân.',
  },
  {
    id: 'q8',
    dimension: 'regret',
    dimensionLabel: 'Dao động & sợ bỏ lỡ',
    text: 'Tôi dành nhiều giờ để so sánh đi so sánh lại các trường nhưng vẫn không cảm thấy tự tin hơn.',
  },
  {
    id: 'q9',
    dimension: 'stress',
    dimensionLabel: 'Căng thẳng & mệt mỏi tinh thần',
    text: 'Việc suy nghĩ về chọn trường và chọn phương thức xét tuyển khiến tôi căng thẳng, mệt mỏi hoặc giảm tập trung khi học trên lớp.',
  },
  {
    id: 'q10',
    dimension: 'stress',
    dimensionLabel: 'Căng thẳng & mệt mỏi tinh thần',
    text: 'Tôi cảm thấy mình đang bị quá tải trước quyết định tương lai và cần có thầy cô hoặc gia đình cùng ngồi lại gỡ rối.',
  },
];

export const TEST_SCALE_LABELS: Record<number, string> = {
  1: 'Hoàn toàn không đồng ý',
  2: 'Không đồng ý',
  3: 'Phân vân/Trung lập',
  4: 'Đồng ý',
  5: 'Hoàn toàn đồng ý',
};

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
  'Xét điểm thi tốt nghiệp THPT (Mã 100)',
  'Xét học bạ THPT (Mã 200)',
  'Xét tuyển thẳng / Ưu tiên xét tuyển (Mã 301)',
  'Kỳ thi riêng do trường tổ chức (Mã 401)',
  'Đánh giá năng lực / Đánh giá tư duy liên trường (Mã 402)',
  'Thi tốt nghiệp + Năng khiếu (Mã 405)',
  'Kết hợp chứng chỉ quốc tế (Mã 409)',
  'Phương thức khác theo đề án trường (Mã 500)',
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

export const FAVORITE_SUBJECT_CHIPS: string[] = [
  'Toán',
  'Ngữ văn',
  'Tiếng Anh',
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Lịch sử',
  'Địa lí',
  'Tin học',
  'GD Kinh tế & Pháp luật',
];

export const OTHER_LANGUAGE_SUGGESTIONS: string[] = [
  'Tiếng Trung (HSK)',
  'Tiếng Nhật (JLPT)',
  'Tiếng Hàn (TOPIK)',
  'Tiếng Pháp (DELF)',
  'Tiếng Đức (Goethe)',
];

export const HOBBY_SUGGESTIONS: string[] = [
  'Đọc sách & Nghiên cứu',
  'Lập trình & Công nghệ',
  'Viết lách & Sáng tạo nội dung',
  'Thiết kế đồ họa / Vẽ',
  'Tranh biện & CLB',
  'Âm nhạc & Nghệ thuật',
  'Thể thao',
  'Kinh doanh & Dự án cộng đồng',
];

export const TRENDING_CAREER_FIELDS: string[] = [
  'Trí tuệ nhân tạo & Khoa học dữ liệu',
  'Công nghệ thông tin & An toàn thông tin',
  'Kỹ thuật bán dẫn & Vi mạch',
  'Tài chính – Ngân hàng & Fintech',
  'Thương mại điện tử & Marketing số',
  'Logistics & Quản trị chuỗi cung ứng',
  'Truyền thông đa phương tiện & Thiết kế',
  'Y – Dược & Công nghệ sinh học',
  'Sư phạm & Tâm lý học',
  'Luật kinh tế & Quan hệ quốc tế',
  'Ngôn ngữ & Biên phiên dịch',
  'Kiến trúc & Xây dựng xanh',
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
