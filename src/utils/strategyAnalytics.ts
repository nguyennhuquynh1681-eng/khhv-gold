import {
  AppState,
  MOET_ADMISSION_METHODS,
  MOET_REGULATION_HIGHLIGHTS,
} from '../types/unichoice';
import { computeAnalytics } from './storage';

export interface MoetRoadmapYear {
  period: string;
  limitLabel: string;
  detail: string;
}

export const MOET_THREE_YEAR_ROADMAP: MoetRoadmapYear[] = [
  {
    period: 'Năm 2027 (Hiện hành)',
    limitLabel: `Tối đa ${MOET_REGULATION_HIGHLIGHTS.roadmap2027PerProgram} PT / ngành`,
    detail:
      'Mỗi ngành/chương trình đào tạo áp dụng tối đa 03 phương thức (trong trần 05 PT/trường), bỏ xét tuyển sớm tách rời và công khai quy đổi điểm tương đương.',
  },
  {
    period: 'Năm 2028',
    limitLabel: `Tối đa ${MOET_REGULATION_HIGHLIGHTS.roadmap2028PerProgram} PT / ngành`,
    detail:
      'Tiếp tục thu gọn còn tối đa 02 phương thức/ngành và tiến tới bỏ điểm cộng/thưởng, tập trung vào các phương thức cốt lõi.',
  },
  {
    period: 'Từ năm 2029 trở đi',
    limitLabel: 'Ổn định tối đa 2 PT / ngành',
    detail:
      'Duy trì cấu trúc tuyển sinh tinh gọn, đồng bộ hoàn toàn trên Hệ thống Bộ GD&ĐT để giảm tối đa áp lực phân tán cho thí sinh.',
  },
];

export interface MethodRecommendationItem {
  code: string;
  name: string;
  shortName: string;
  role: 'Chủ lực' | 'Bổ trợ' | 'Dự phòng';
  matchScore: number;
  reason: string;
  isCurrentlySelected: boolean;
}

export interface StrategyAnalysisResult {
  avgGpa: number | null;
  bestMock: number | null;
  latestMock: number | null;
  mockTrendText: string;
  recommendedCount: number;
  recommendedMethods: MethodRecommendationItem[];
  allMethodScores: MethodRecommendationItem[];
  keyHighlights: string[];
  overloadWarning: string;
}

export interface ScoreCommitmentRecord {
  accountId: string;
  acceptedMethodCodes: string[];
  acceptedAt: string;
  signed: boolean;
  targets: {
    gpa12Target: string;
    thptTarget: string;
    hsaTarget: string;
    tsaTarget: string;
    certTarget: string;
    disciplineNote: string;
  };
}

export interface CareerMapEntry {
  id: string;
  field: string;
  sourceLabel: string;
  trendTag: string;
  trendOutlook: string;
  salaryFresh: string;
  salaryMid: string;
  salarySenior: string;
  salaryBarFresh: number;
  salaryBarMid: number;
  salaryBarSenior: number;
  roles: string[];
  fitScore: number;
  matchedTraits: string[];
}

const COMMITMENTS_KEY = 'antamtuyensinh_commitments_v1';

export function loadCommitmentForAccount(accountId: string): ScoreCommitmentRecord | null {
  try {
    const raw = localStorage.getItem(COMMITMENTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, ScoreCommitmentRecord>;
    return map[accountId] || null;
  } catch {
    return null;
  }
}

export function saveCommitmentForAccount(record: ScoreCommitmentRecord): void {
  try {
    const raw = localStorage.getItem(COMMITMENTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, ScoreCommitmentRecord>) : {};
    map[record.accountId] = record;
    localStorage.setItem(COMMITMENTS_KEY, JSON.stringify(map));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt bị giới hạn
  }
}

function parseIeltsNumber(raw: string): number | null {
  const m = raw.replace(',', '.').match(/\d+(\.\d+)?/);
  if (!m) return null;
  const val = parseFloat(m[0]);
  return Number.isNaN(val) || val > 9 ? null : val;
}

function parseSatNumber(raw: string): number | null {
  const m = raw.match(/\d{3,4}/);
  if (!m) return null;
  const val = parseInt(m[0], 10);
  return Number.isNaN(val) || val > 1600 ? null : val;
}

export function buildAdmissionStrategyAnalysis(state: AppState): StrategyAnalysisResult {
  const ap = state.academicProfile;
  const selectedSet = new Set(state.interestedMethodCodes || []);

  const gpas = [ap.gpaByGrade.grade10, ap.gpaByGrade.grade11, ap.gpaByGrade.grade12].filter(
    (v): v is number => v !== null && v > 0
  );
  const avgGpa = gpas.length
    ? Number((gpas.reduce((s, v) => s + v, 0) / gpas.length).toFixed(2))
    : null;

  const mocks = [
    ap.mockExams.attempt1,
    ap.mockExams.attempt2,
    ap.mockExams.attempt3,
    ap.mockExams.attempt4,
  ].filter((v): v is number => v !== null && v > 0);
  const bestMock = mocks.length ? Math.max(...mocks) : null;
  const latestMock = mocks.length ? mocks[mocks.length - 1] : null;

  let mockTrendText = 'Chưa có dữ liệu thi thử tốt nghiệp THPT.';
  if (mocks.length >= 2) {
    const diff = Number((mocks[mocks.length - 1] - mocks[0]).toFixed(2));
    if (diff > 0) {
      mockTrendText = `Tiến bộ +${diff} điểm qua ${mocks.length} lần thi thử (cao nhất ${bestMock}/30).`;
    } else if (diff === 0) {
      mockTrendText = `Giữ phong độ ổn định quanh ${latestMock}/30 qua ${mocks.length} lần thi thử.`;
    } else {
      mockTrendText = `Cần củng cố lại phong độ (dao động ${diff} điểm so với lần đầu, cao nhất ${bestMock}/30).`;
    }
  } else if (mocks.length === 1) {
    mockTrendText = `Đã ghi nhận 1 lần thi thử đạt ${mocks[0]}/30.`;
  }

  const hsa = ap.competencyScores.hsa;
  const tsa = ap.competencyScores.tsa;
  const ieltsVal = parseIeltsNumber(ap.certificates.ielts || '');
  const satVal = parseSatNumber(ap.certificates.sat || '');
  const hasOtherLang = Boolean((ap.certificates.otherLanguages || '').trim());
  const awardsText = (ap.certificates.awards || '').toLowerCase();
  const hasNationalAward =
    awardsText.includes('quốc gia') ||
    awardsText.includes('quốc tế') ||
    awardsText.includes('khkt') ||
    awardsText.includes('hsg');

  const scored: MethodRecommendationItem[] = MOET_ADMISSION_METHODS.map((m) => {
    let score = 40;
    let reason = m.suitableFor;

    if (m.code === '100') {
      score = 78;
      if (bestMock !== null && bestMock >= 25) {
        score += 16;
        reason = `Điểm thi thử THPT đạt ${bestMock}/30 rất khả quan; đây là phương thức nền tảng bắt buộc và ít gây phân tán nhất.`;
      } else if (bestMock !== null && bestMock >= 21) {
        score += 10;
        reason = `Điểm thi thử đạt ${bestMock}/30; bám chắc kỳ thi tốt nghiệp giúp ổn định tâm lý và đúng trọng tâm chương trình lớp 12.`;
      } else {
        reason =
          'Là phương thức cốt lõi theo quy chế năm 2027 (hiện hành) và giai đoạn 2028+, trùng khớp trực tiếp với lịch ôn thi lớp 12.';
      }
    } else if (m.code === '200') {
      score = 62;
      if (avgGpa !== null && avgGpa >= 8.5) {
        score += 24;
        reason = `GPA trung bình ${avgGpa}/10 thuộc nhóm rất tốt qua các năm học, tạo lợi thế rõ rệt khi xét học bạ cả năm lớp 12.`;
      } else if (avgGpa !== null && avgGpa >= 7.8) {
        score += 14;
        reason = `GPA trung bình ${avgGpa}/10 khá đều; dùng làm phương thức bổ trợ hợp lý nhưng cần giữ ổn định điểm lớp 12.`;
      } else {
        reason =
          'Thích hợp làm phương án dự phòng nếu giữ được phong độ học tập đều đặn trên lớp.';
      }
    } else if (m.code === '402') {
      score = 45;
      if ((hsa !== null && hsa >= 95) || (tsa !== null && tsa >= 62)) {
        score = 88;
        const parts: string[] = [];
        if (hsa !== null) parts.push(`HSA ${hsa}/150`);
        if (tsa !== null) parts.push(`TSA ${tsa}/100`);
        reason = `Kết quả ${parts.join(' · ')} đang rất cạnh tranh, giúp mở rộng cơ hội vào nhiều trường tốp đầu chỉ với một kỳ thi chuẩn hóa.`;
      } else if (hsa !== null || tsa !== null) {
        score = 70;
        reason = `Đã có nền tảng điểm ĐGNL/ĐGTD (${hsa ? `HSA ${hsa}` : ''}${hsa && tsa ? ' · ' : ''}${tsa ? `TSA ${tsa}` : ''}); nên tập trung nâng điểm đúng 1 kỳ thi phù hợp nhất.`;
      } else if (selectedSet.has('402')) {
        score = 64;
        reason =
          'Bạn đang quan tâm phương thức này — chỉ nên chọn duy nhất 1 bài thi (HSA hoặc TSA) phù hợp nhóm ngành để tránh kiệt sức.';
      }
    } else if (m.code === '409') {
      score = 35;
      if ((ieltsVal !== null && ieltsVal >= 6.5) || (satVal !== null && satVal >= 1300)) {
        score = 90;
        const certParts: string[] = [];
        if (ieltsVal !== null) certParts.push(`IELTS ${ieltsVal}`);
        if (satVal !== null) certParts.push(`SAT ${satVal}`);
        reason = `Lợi thế nổi bật với ${certParts.join(' & ')}; quy đổi kết hợp điểm thi tốt nghiệp giúp tăng mạnh xác suất trúng tuyển.`;
      } else if (ieltsVal !== null || hasOtherLang) {
        score = 68;
        reason = `Đã có chứng chỉ ngoại ngữ (${ap.certificates.ielts ? `IELTS ${ap.certificates.ielts}` : ap.certificates.otherLanguages}); cân nhắc dùng nếu trường mục tiêu cho quy đổi điểm cao.`;
      } else {
        score = 25;
        reason =
          'Không khuyến khích chạy đua thi chứng chỉ mới sát kỳ thi nếu hiện chưa có chứng chỉ ngoại ngữ/SAT.';
      }
    } else if (m.code === '301') {
      score = hasNationalAward ? 82 : 20;
      reason = hasNationalAward
        ? `Hồ sơ có ghi nhận thành tích ("${ap.certificates.awards}") — nên rà soát điều kiện tuyển thẳng/ưu tiên xét tuyển (ngoài trần 5 PT).`
        : 'Chỉ áp dụng cho học sinh có giải HSG/KHKT cấp quốc gia, quốc tế hoặc thuộc diện ưu tiên quy chế.';
    } else if (m.code === '500') {
      score = 42;
      if (ap.certificates.awards.trim() && (ieltsVal !== null || (avgGpa !== null && avgGpa >= 8.3))) {
        score = 72;
        reason =
          'Hồ sơ toàn diện (có thành tích/giải thưởng kết hợp học lực hoặc chứng chỉ) khá hợp với các đề án xét hồ sơ tổng hợp.';
      } else {
        reason = 'Cần xem kỹ đề án từng trường; tránh ôm nhiều đề án riêng lẻ gây rối thông tin.';
      }
    } else if (m.code === '401') {
      score = selectedSet.has('401') ? 54 : 32;
      reason =
        'Chỉ nên chọn nếu xác định rõ 1 trường mục tiêu tổ chức kỳ thi riêng; tránh thi nhiều kỳ thi riêng của nhiều trường.';
    } else if (m.code === '405') {
      const artsLike = [...(ap.careerFields || []), ap.customCareerField]
        .join(' ')
        .toLowerCase()
        .match(/kiến trúc|thiết kế|mỹ thuật|nghệ thuật|truyền thông/);
      score = artsLike ? 66 : 22;
      reason = artsLike
        ? 'Phù hợp nếu bạn theo đuổi chuyên sâu nhóm ngành Kiến trúc, Mỹ thuật hoặc Nghệ thuật có môn năng khiếu.'
        : 'Không cần thiết nếu ngành nghề bạn chọn không yêu cầu thi môn năng khiếu.';
    }

    if (selectedSet.has(m.code)) {
      score = Math.min(99, score + 4);
    }

    return {
      code: m.code,
      name: m.name,
      shortName: m.shortName,
      role: 'Dự phòng',
      matchScore: score,
      reason,
      isCurrentlySelected: selectedSet.has(m.code),
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  const recommendedCount = state.profile.grade === 'Lớp 12' ? 3 : 2;
  const topPicked = scored.slice(0, recommendedCount).map((item, idx) => ({
    ...item,
    role: (idx === 0 ? 'Chủ lực' : idx === 1 ? 'Bổ trợ' : 'Dự phòng') as MethodRecommendationItem['role'],
  }));

  const keyHighlights: string[] = [];
  if (avgGpa !== null) keyHighlights.push(`GPA 3 năm TB: ${avgGpa}/10`);
  if (bestMock !== null) keyHighlights.push(`Thi thử THPT cao nhất: ${bestMock}/30`);
  if (hsa !== null) keyHighlights.push(`HSA: ${hsa}/150`);
  if (tsa !== null) keyHighlights.push(`TSA: ${tsa}/100`);
  if (ieltsVal !== null) keyHighlights.push(`IELTS: ${ieltsVal}`);
  if (satVal !== null) keyHighlights.push(`SAT: ${satVal}`);

  const customMethodsCount = (state.customAdmissionMethods || []).length;
  const currentCount = (state.interestedMethodCodes || []).length + customMethodsCount;
  const overloadWarning =
    currentCount > 3
      ? `Hiện bạn đang chọn ${currentCount} phương thức — vượt trần tối đa 3 phương thức/ngành theo quy chế năm 2027 (hiện hành), rất dễ gây phân tán sức học.`
      : currentCount === 0
      ? 'Bạn chưa chọn phương thức xét tuyển nào. Hãy chọn tối đa 2–3 phương thức đề xuất bên dưới hoặc tự nhập phương thức riêng để lập cam kết điểm số.'
      : `Số lượng phương thức hiện tại (${currentCount} PT) phù hợp quy định năm 2027 (tối đa 3 PT/ngành) và sẵn sàng chuyển tiếp sang mốc 2 PT/ngành năm 2028.`;

  return {
    avgGpa,
    bestMock,
    latestMock,
    mockTrendText,
    recommendedCount,
    recommendedMethods: topPicked,
    allMethodScores: scored,
    keyHighlights,
    overloadWarning,
  };
}

export function buildScoreCommitmentDraft(
  state: AppState,
  acceptedCodes: string[]
): ScoreCommitmentRecord['targets'] {
  const ap = state.academicProfile;
  const gpas = [ap.gpaByGrade.grade10, ap.gpaByGrade.grade11, ap.gpaByGrade.grade12].filter(
    (v): v is number => v !== null && v > 0
  );
  const currentGpa = ap.gpaByGrade.grade12 ?? (gpas.length ? gpas[gpas.length - 1] : 8.2);
  const gpaTarget = Math.min(9.8, Number((currentGpa + 0.3).toFixed(1)));

  const mocks = [
    ap.mockExams.attempt1,
    ap.mockExams.attempt2,
    ap.mockExams.attempt3,
    ap.mockExams.attempt4,
  ].filter((v): v is number => v !== null && v > 0);
  const bestMock = mocks.length ? Math.max(...mocks) : 23.5;
  const thptTarget = Math.min(29.5, Number((bestMock + 1.2).toFixed(2)));

  const hsaCurrent = ap.competencyScores.hsa;
  const hsaTarget = acceptedCodes.includes('402')
    ? `${hsaCurrent ? Math.min(140, Math.round(hsaCurrent + 10)) : 100}/150`
    : 'Không bắt buộc';

  const tsaCurrent = ap.competencyScores.tsa;
  const tsaTarget = acceptedCodes.includes('402')
    ? `${tsaCurrent ? Math.min(95, Number((tsaCurrent + 6).toFixed(1))) : 68}/100`
    : 'Không bắt buộc';

  const ieltsVal = parseIeltsNumber(ap.certificates.ielts || '');
  const certTarget = acceptedCodes.includes('409')
    ? ieltsVal
      ? `IELTS ${Math.min(8.5, Number((ieltsVal + 0.5).toFixed(1)))}`
      : 'IELTS 6.5+ hoặc quy đổi ngoại ngữ'
    : ap.certificates.ielts
    ? `Giữ hiệu lực IELTS ${ap.certificates.ielts}`
    : 'Tập trung môn xét tuyển chính';

  return {
    gpa12Target: `${gpaTarget}/10`,
    thptTarget: `${thptTarget}/30`,
    hsaTarget,
    tsaTarget,
    certTarget,
    disciplineNote: `Giữ ổn định tối đa ${acceptedCodes.length || 2} phương thức đã chọn, không mở thêm phương thức mới gây phân tán trong 30 ngày tới.`,
  };
}

interface CareerKnowledgeTemplate {
  keywords: string[];
  trendTag: string;
  trendOutlook: string;
  salaryFresh: string;
  salaryMid: string;
  salarySenior: string;
  salaryBarFresh: number;
  salaryBarMid: number;
  salaryBarSenior: number;
  roles: string[];
  relevantStrengths: string[];
}

const CAREER_KNOWLEDGE_BASE: CareerKnowledgeTemplate[] = [
  {
    keywords: ['trí tuệ nhân tạo', 'ai', 'dữ liệu', 'công nghệ thông tin', 'an toàn thông tin', 'cntt', 'phần mềm'],
    trendTag: 'Tăng trưởng rất mạnh (+20–28%/năm)',
    trendOutlook:
      'Chuyển đổi số quốc gia, AI ứng dụng và an ninh mạng đang thiếu hụt lớn nhân lực chất lượng cao tại Việt Nam và thị trường toàn cầu.',
    salaryFresh: '15 – 25 triệu/tháng',
    salaryMid: '28 – 50 triệu/tháng',
    salarySenior: '55 – 100+ triệu/tháng',
    salaryBarFresh: 32,
    salaryBarMid: 60,
    salaryBarSenior: 95,
    roles: ['Kỹ sư AI / Dữ liệu', 'Lập trình viên Phần mềm', 'Chuyên viên An toàn thông tin'],
    relevantStrengths: ['Tư duy logic & Toán học', 'Lập trình & Công nghệ', 'Nghiên cứu khoa học'],
  },
  {
    keywords: ['bán dẫn', 'vi mạch', 'kỹ thuật', 'điện tử', 'tự động hóa'],
    trendTag: 'Mũi nhọn chiến lược (2025–2035)',
    trendOutlook:
      'Việt Nam đẩy mạnh đào tạo kỹ sư thiết kế vi mạch, đóng gói và kiểm thử bán dẫn với làn sóng FDI từ các tập đoàn công nghệ lớn.',
    salaryFresh: '16 – 26 triệu/tháng',
    salaryMid: '30 – 55 triệu/tháng',
    salarySenior: '60 – 110+ triệu/tháng',
    salaryBarFresh: 35,
    salaryBarMid: 65,
    salaryBarSenior: 98,
    roles: ['Kỹ sư Thiết kế vi mạch', 'Kỹ sư Kiểm thử bán dẫn', 'Kỹ sư Hệ thống nhúng'],
    relevantStrengths: ['Tư duy logic & Toán học', 'Nghiên cứu khoa học', 'Lập trình & Công nghệ'],
  },
  {
    keywords: ['tài chính', 'ngân hàng', 'fintech', 'kinh tế', 'kế toán', 'kiểm toán'],
    trendTag: 'Nhu cầu cao & Số hóa mạnh',
    trendOutlook:
      'Các định chế tài chính chuyển dịch mạnh sang ngân hàng số, phân tích dữ liệu tài chính và quản trị rủi ro định lượng.',
    salaryFresh: '12 – 19 triệu/tháng',
    salaryMid: '24 – 42 triệu/tháng',
    salarySenior: '45 – 85 triệu/tháng',
    salaryBarFresh: 26,
    salaryBarMid: 52,
    salaryBarSenior: 84,
    roles: ['Chuyên viên Phân tích tài chính', 'Quản trị rủi ro / Fintech', 'Chuyên viên Đầu tư'],
    relevantStrengths: ['Phân tích kinh doanh', 'Tư duy logic & Toán học', 'Giao tiếp & Ngoại ngữ'],
  },
  {
    keywords: ['thương mại điện tử', 'marketing', 'truyền thông', 'kinh doanh số', 'thiết kế'],
    trendTag: 'Năng động & Mở rộng nhanh',
    trendOutlook:
      'Thương mại điện tử, truyền thông đa nền tảng và tiếp thị dựa trên dữ liệu tiếp tục dẫn đầu nhu cầu tuyển dụng tại các đô thị lớn.',
    salaryFresh: '11 – 18 triệu/tháng',
    salaryMid: '20 – 38 triệu/tháng',
    salarySenior: '40 – 75 triệu/tháng',
    salaryBarFresh: 24,
    salaryBarMid: 48,
    salaryBarSenior: 76,
    roles: ['Chuyên viên Marketing số', 'Quản lý Thương mại điện tử', 'Nhà sản xuất nội dung / UX-UI'],
    relevantStrengths: ['Sáng tạo & Thiết kế', 'Phân tích kinh doanh', 'Ngôn ngữ & Viết lách'],
  },
  {
    keywords: ['logistics', 'chuỗi cung ứng', 'xuất nhập khẩu', 'ngoại thương'],
    trendTag: 'Tăng trưởng ổn định (+14–16%/năm)',
    trendOutlook:
      'Vị trí trung tâm sản xuất và xuất khẩu khu vực giúp ngành Logistics, quản lý chuỗi cung ứng và ngoại thương giữ nhu cầu tuyển dụng rất bền vững.',
    salaryFresh: '12 – 18 triệu/tháng',
    salaryMid: '22 – 40 triệu/tháng',
    salarySenior: '42 – 80 triệu/tháng',
    salaryBarFresh: 25,
    salaryBarMid: 50,
    salaryBarSenior: 80,
    roles: ['Điều phối Chuỗi cung ứng', 'Chuyên viên Xuất nhập khẩu', 'Quản trị Vận hành cảng/kho'],
    relevantStrengths: ['Lãnh đạo & Tổ chức', 'Giao tiếp & Ngoại ngữ', 'Phân tích kinh doanh'],
  },
  {
    keywords: ['y', 'dược', 'sinh học', 'sức khỏe'],
    trendTag: 'Nhu cầu thiết yếu bền vững',
    trendOutlook:
      'Chăm sóc sức khỏe chất lượng cao, dược phẩm và công nghệ y sinh có độ ổn định nghề nghiệp cao nhất nhưng đòi hỏi quá trình đào tạo dài.',
    salaryFresh: '12 – 20 triệu/tháng',
    salaryMid: '25 – 45 triệu/tháng',
    salarySenior: '50 – 95 triệu/tháng',
    salaryBarFresh: 26,
    salaryBarMid: 54,
    salaryBarSenior: 88,
    roles: ['Bác sĩ / Dược sĩ chuyên môn', 'Chuyên viên Nghiên cứu y sinh', 'Quản lý chất lượng dược phẩm'],
    relevantStrengths: ['Nghiên cứu khoa học', 'Tư duy logic & Toán học'],
  },
  {
    keywords: ['sư phạm', 'tâm lý', 'giáo dục'],
    trendTag: 'Chú trọng chất lượng & Phúc lợi',
    trendOutlook:
      'Nhu cầu giáo viên chất lượng cao, tư vấn tâm lý học đường và đào tạo kỹ năng ngày càng được quan tâm với chính sách đãi ngộ cải thiện.',
    salaryFresh: '10 – 16 triệu/tháng',
    salaryMid: '16 – 28 triệu/tháng',
    salarySenior: '28 – 55 triệu/tháng',
    salaryBarFresh: 22,
    salaryBarMid: 38,
    salaryBarSenior: 60,
    roles: ['Giáo viên / Giảng viên', 'Chuyên viên Tâm lý học đường', 'Chuyên gia Thiết kế học liệu số'],
    relevantStrengths: ['Giao tiếp & Ngoại ngữ', 'Ngôn ngữ & Viết lách', 'Lãnh đạo & Tổ chức'],
  },
  {
    keywords: ['luật', 'quan hệ quốc tế', 'ngôn ngữ', 'biên phiên dịch'],
    trendTag: 'Hội nhập quốc tế sâu rộng',
    trendOutlook:
      'Hợp tác kinh tế xuyên biên giới và pháp chế doanh nghiệp tạo nhiều cơ hội cho nhân sự giỏi ngoại ngữ, am hiểu luật thương mại.',
    salaryFresh: '11 – 18 triệu/tháng',
    salaryMid: '20 – 38 triệu/tháng',
    salarySenior: '40 – 78 triệu/tháng',
    salaryBarFresh: 24,
    salaryBarMid: 47,
    salaryBarSenior: 78,
    roles: ['Chuyên viên Pháp chế doanh nghiệp', 'Biên phiên dịch cấp cao', 'Chuyên viên Đối ngoại quốc tế'],
    relevantStrengths: ['Giao tiếp & Ngoại ngữ', 'Ngôn ngữ & Viết lách', 'Lãnh đạo & Tổ chức'],
  },
  {
    keywords: ['kiến trúc', 'xây dựng'],
    trendTag: 'Chuyển dịch đô thị xanh & BIM',
    trendOutlook:
      'Xu hướng thiết kế bền vững, công trình xanh và mô hình hóa thông tin công trình (BIM) mở rộng cơ hội cho kiến trúc sư trẻ.',
    salaryFresh: '12 – 18 triệu/tháng',
    salaryMid: '22 – 38 triệu/tháng',
    salarySenior: '40 – 75 triệu/tháng',
    salaryBarFresh: 25,
    salaryBarMid: 48,
    salaryBarSenior: 76,
    roles: ['Kiến trúc sư thiết kế', 'Kỹ sư BIM', 'Quản lý dự án công trình xanh'],
    relevantStrengths: ['Sáng tạo & Thiết kế', 'Tư duy logic & Toán học'],
  },
];

export function buildCareerMap(state: AppState): CareerMapEntry[] {
  const ap = state.academicProfile;
  const studentStrengths = new Set(ap.strengths || []);

  const candidates: { field: string; sourceLabel: string }[] = [];
  const seen = new Set<string>();

  const pushCandidate = (field: string, sourceLabel: string) => {
    const clean = field.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ field: clean, sourceLabel });
  };

  (ap.careerFields || []).forEach((f) => pushCandidate(f, 'Từ Hồ sơ định hướng'));
  if ((ap.customCareerField || '').trim()) {
    ap.customCareerField
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((f) => pushCandidate(f, 'Lĩnh vực tự nhập'));
  }

  state.options
    .filter((o) => o.status !== 'eliminated')
    .forEach((o) => pushCandidate(`${o.major} (${o.university})`, 'Từ Nguyện vọng'));

  if (candidates.length === 0) {
    pushCandidate('Công nghệ thông tin & An toàn thông tin', 'Gợi ý tham khảo');
    pushCandidate('Thương mại điện tử & Marketing số', 'Gợi ý tham khảo');
  }

  return candidates.map((cand, idx) => {
    const lower = cand.field.toLowerCase();
    const matchedTemplate =
      CAREER_KNOWLEDGE_BASE.find((tpl) => tpl.keywords.some((kw) => lower.includes(kw))) || {
        keywords: [],
        trendTag: 'Phát triển ổn định theo nhu cầu thị trường',
        trendOutlook:
          'Lĩnh vực này đòi hỏi kết hợp kiến thức chuyên môn vững với kỹ năng ngoại ngữ và công nghệ để tăng tốc thu nhập.',
        salaryFresh: '11 – 17 triệu/tháng',
        salaryMid: '20 – 36 triệu/tháng',
        salarySenior: '38 – 70 triệu/tháng',
        salaryBarFresh: 24,
        salaryBarMid: 45,
        salaryBarSenior: 72,
        roles: ['Chuyên viên chuyên môn', 'Trưởng nhóm dự án', 'Quản lý / Tư vấn độc lập'],
        relevantStrengths: ['Giao tiếp & Ngoại ngữ', 'Phân tích kinh doanh'],
      };

    const matchedTraits = matchedTemplate.relevantStrengths.filter((s) =>
      studentStrengths.has(s)
    );
    const baseFit = 64 + matchedTraits.length * 11 + (ap.certificates.ielts ? 5 : 0);
    const fitScore = Math.min(97, baseFit);

    return {
      id: `career-${idx}`,
      field: cand.field,
      sourceLabel: cand.sourceLabel,
      trendTag: matchedTemplate.trendTag,
      trendOutlook: matchedTemplate.trendOutlook,
      salaryFresh: matchedTemplate.salaryFresh,
      salaryMid: matchedTemplate.salaryMid,
      salarySenior: matchedTemplate.salarySenior,
      salaryBarFresh: matchedTemplate.salaryBarFresh,
      salaryBarMid: matchedTemplate.salaryBarMid,
      salaryBarSenior: matchedTemplate.salaryBarSenior,
      roles: matchedTemplate.roles,
      fitScore,
      matchedTraits,
    };
  });
}

export function buildAdvisorStudentContext(state: AppState): string {
  const analytics = computeAnalytics(state);
  const ov = analytics.overloadAssessment;
  const ap = state.academicProfile;
  const strategy = buildAdmissionStrategyAnalysis(state);

  const selectedMethodNames = MOET_ADMISSION_METHODS.filter((m) =>
    (state.interestedMethodCodes || []).includes(m.code)
  ).map((m) => `Mã ${m.code}: ${m.shortName}`);

  const activeOptions = state.options
    .filter((o) => o.status !== 'eliminated')
    .map((o) => `${o.major} – ${o.university} (${o.status}, tổ hợp ${o.combo})`)
    .slice(0, 6);

  const recentJournals = analytics.sortedJournals
    .slice(-3)
    .map(
      (j) =>
        `[${j.date}] ${j.title} (Tự tin ${j.confidence}/5, Phân vân ${j.confusion}/5${
          j.hesitationFactors ? `, Băn khoăn: ${j.hesitationFactors}` : ''
        })`
    );

  const customMethods = (state.customAdmissionMethods || []).map((c) => `Tự nhập: ${c}`);
  const allMethodLabels = [...selectedMethodNames, ...customMethods];

  return [
    `- Năm dự thi đại học mục tiêu (hiện hành): 2027 (quy chế tối đa 3 phương thức/ngành)`,
    `- Học sinh: ${state.profile.fullName} · ${state.profile.grade} · ${state.profile.school}`,
    `- Điểm GPA (Lớp 10 / 11 / 12): ${ap.gpaByGrade.grade10 ?? 'Chưa nhập'} / ${
      ap.gpaByGrade.grade11 ?? 'Chưa nhập'
    } / ${ap.gpaByGrade.grade12 ?? 'Chưa nhập'} (TB: ${strategy.avgGpa ?? 'Chưa đủ dữ liệu'})`,
    `- Điểm thi thử TN THPT (4 lần): ${
      [
        ap.mockExams.attempt1,
        ap.mockExams.attempt2,
        ap.mockExams.attempt3,
        ap.mockExams.attempt4,
      ]
        .map((v, i) => `Lần ${i + 1}: ${v ?? '—'}`)
        .join(', ')
    }${ap.mockExams.blockNote ? ` (${ap.mockExams.blockNote})` : ''}`,
    `- Điểm Đánh giá năng lực / Tư duy: HSA=${ap.competencyScores.hsa ?? 'Chưa thi'}, TSA=${
      ap.competencyScores.tsa ?? 'Chưa thi'
    }`,
    `- Chứng chỉ & Thành tích: IELTS=${ap.certificates.ielts || 'Chưa có'}, SAT=${
      ap.certificates.sat || 'Chưa có'
    }, Ngoại ngữ khác=${ap.certificates.otherLanguages || 'Không'}, Giải thưởng=${
      ap.certificates.awards || 'Không'
    }`,
    `- Môn yêu thích: ${[...(ap.favoriteSubjects || []), ap.customFavoriteSubject]
      .filter(Boolean)
      .join(', ') || 'Chưa chọn'}`,
    `- Thế mạnh: ${[...(ap.strengths || []), ap.customStrength].filter(Boolean).join(', ') || 'Chưa chọn'}`,
    `- Sở thích: ${ap.hobbies || 'Chưa nhập'}`,
    `- Lĩnh vực ngành nghề quan tâm: ${[...(ap.careerFields || []), ap.customCareerField]
      .filter(Boolean)
      .join(', ') || 'Chưa chọn'}`,
    `- Phương thức xét tuyển đang quan tâm (${allMethodLabels.length}): ${
      allMethodLabels.join('; ') || 'Chưa chọn'
    }`,
    `- Nguyện vọng ghi nhận: ${activeOptions.join(' | ') || 'Chưa thêm cụ thể'}`,
    `- Đánh giá quá tải hiện tại: ${ov.score}/100 (${ov.levelLabel}) — ${ov.headline}`,
    analytics.latestTestResult
      ? `- Test hành vi gần nhất (${analytics.latestTestResult.date}): ${analytics.latestTestResult.percentage}% (Quá tải thông tin ${analytics.latestTestResult.dimensions.infoLoad}%, Trì hoãn ${analytics.latestTestResult.dimensions.paralysis}%, Sợ bỏ lỡ ${analytics.latestTestResult.dimensions.regret}%, Căng thẳng ${analytics.latestTestResult.dimensions.stress}%)`
      : `- Test hành vi: Chưa thực hiện`,
    recentJournals.length
      ? `- Nhật ký gần đây: ${recentJournals.join(' ; ')}`
      : '- Nhật ký: Chưa có bài ghi',
  ].join('\n');
}
