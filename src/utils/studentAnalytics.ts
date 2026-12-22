import {
  ADMISSION_COMBOS,
  AdmissionOption,
  AppState,
  SUBJECT_LIST,
  SubjectKey,
} from '../types/unichoice';
import {
  AdvisorAssignment,
  ConfidenceRecord,
  DecisionHistoryRecord,
  NetworkDataSnapshot,
  NetworkStudentProfile,
  RecommendationRequest,
} from '../types/network';
import { computeAnalytics } from './storage';

export type ConsultationStatusKey =
  | 'unconnected'
  | 'connected'
  | 'pending_proposal'
  | 'responded';

export const CONSULTATION_STATUS_META: Record<
  ConsultationStatusKey,
  { label: string; className: string }
> = {
  unconnected: {
    label: 'Chưa kết nối',
    className: 'bg-stone-100 text-stone-700 border-stone-300',
  },
  connected: {
    label: 'Đang tư vấn',
    className: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  pending_proposal: {
    label: 'Chờ phản hồi đề xuất',
    className: 'bg-amber-50 text-orange-800 border-amber-300',
  },
  responded: {
    label: 'Đã phản hồi đề xuất',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

export interface SubjectScoreItem {
  key: SubjectKey;
  label: string;
  score: number;
}

export interface ComboScoreSummary {
  code: string;
  label: string;
  subjects: { label: string; score: number }[];
  totalScore: number;
  isDesired: boolean;
}

export interface ConfidenceSeriesPoint {
  label: string;
  date: string;
  score: number;
  phase: 'before' | 'after' | 'journal';
  detail?: string;
}

export interface TieredOptionItem {
  id: string;
  university: string;
  major: string;
  method: string;
  combo: string;
  benchmarkScore: number | null;
  studentComboScore: number | null;
  fitScore: number; // 0-100
  fitLabel: string;
  estimatedTuition: string; // 'Chưa có thông tin' if missing
  reason: string;
  note: string;
  status: AdmissionOption['status'];
}

export interface StudentAnalysisReportData {
  // Meta & Identification
  isAnonymous: boolean;
  displayName: string;
  anonymousCode: string;
  displayCode: string;
  schoolDisplay: string;
  grade: string;
  region: string;
  province: string;
  emailDisplay: string;
  generatedAtText: string;
  lastUpdatedText: string;
  watermarkBanner: string;

  // Group 1: Overload & Confidence
  group1: {
    overloadScore: number;
    overloadLevel: 'stable' | 'watch' | 'moderate' | 'high';
    overloadLevelLabel: string;
    overloadHeadline: string;
    overloadExplanation: string;
    currentConfidence: number | null; // 1-5
    avgConfidence: number | null;
    currentConfusion: number | null;
    hasBeforeAfterData: boolean;
    beforeConfidenceAvg: number | null;
    afterConfidenceAvg: number | null;
    confidenceSeries: ConfidenceSeriesPoint[];
    confidenceRecordsCount: number;
    journalCount: number;
    hasTestResult: boolean;
    latestTestPercentage: number | null;
    latestTestLevelLabel: string | null;
    commentary: string[];
  };

  // Group 2: Academic Results & Mock Exams
  group2: {
    subjectScores: SubjectScoreItem[];
    comboScores: ComboScoreSummary[];
    mockAttempts: { label: string; score: number | null }[];
    mockBlockNote: string;
    hsaScore: number | null;
    tsaScore: number | null;
    hasAnyScoreData: boolean;
  };

  // Group 3: Competency Profile & Interests
  group3: {
    gpa10: number | null;
    gpa11: number | null;
    gpa12: number | null;
    ielts: string;
    otherLanguages: string;
    sat: string;
    awards: string;
    strengths: string[];
    favoriteSubjects: string[];
    hobbies: string;
    careerFields: string[];
    interestedMajorGroups: string[];
    consideringMajors: { major: string; university: string; combo: string }[];
    personalDecisionFactors: string[];
    interestedMethodsCount: number;
    customMethods: string[];
  };

  // Group 4: Tiered Wishes & Estimated Tuition
  group4: {
    highPriority: TieredOptionItem[];
    suitable: TieredOptionItem[];
    safe: TieredOptionItem[];
    totalOptions: number;
    orientationNotes: string[];
  };

  // Advisory Linkage
  advisory: {
    consultationStatus: ConsultationStatusKey;
    assignments: {
      advisorId: string;
      advisorName: string;
      groupName: string;
      assignedAt: string;
    }[];
    proposals: {
      id: string;
      advisorName: string;
      status: RecommendationRequest['status'];
      reason: string;
      createdAt: string;
      respondedAt?: string;
      changesCount: number;
    }[];
    confidenceReflections: ConfidenceRecord[];
    historyLogs: DecisionHistoryRecord[];
  };
}

export function generateAnonymousCode(seed: string): string {
  let hash = 2166136261;
  const input = `antamtuyensinh-anon:${seed}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `HS-AN-${num}`;
}

export function getStudentConsultationStatus(
  studentUserId: string,
  networkData: NetworkDataSnapshot
): ConsultationStatusKey {
  const proposals = networkData.recommendationRequests.filter(
    (r) => r.studentId === studentUserId
  );
  if (proposals.some((r) => r.status === 'pending')) return 'pending_proposal';
  if (proposals.some((r) => r.status === 'accepted' || r.status === 'rejected')) {
    return 'responded';
  }
  const assigned = networkData.advisorAssignments.some((a) => a.studentId === studentUserId);
  const inGroup = networkData.groupMembers.some(
    (m) => m.userId === studentUserId && m.roleInGroup === 'student'
  );
  if (assigned || inGroup) return 'connected';
  return 'unconnected';
}

function formatNowVN(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mi} ngày ${dd}/${mm}/${yyyy}`;
}

function extractComboCode(rawCombo: string): string {
  const match = (rawCombo || '').toUpperCase().match(/[A-Z]\d{2}/);
  return match ? match[0] : (rawCombo || '').trim().toUpperCase();
}

function computeFitLabel(fitScore: number): string {
  if (fitScore >= 80) return 'Rất phù hợp';
  if (fitScore >= 65) return 'Khá phù hợp';
  if (fitScore >= 50) return 'Cần cân nhắc thêm';
  return 'Thử thách cao';
}

function maskEmailOrName(value: string, fullName: string, anonCode: string): string {
  if (!value) return value;
  let cleaned = value;
  if (fullName && fullName.trim().length > 1) {
    const escaped = fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(escaped, 'gi'), anonCode);
  }
  // Mask any email pattern
  cleaned = cleaned.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[đã ẩn]');
  // Mask Vietnamese phone patterns (9-11 digits)
  cleaned = cleaned.replace(/(?:\+84|0)[0-9\s.-]{8,12}/g, '[đã ẩn]');
  return cleaned;
}

export function buildStudentAnalysisReport(params: {
  studentProfile: NetworkStudentProfile;
  studentEmail?: string;
  appState: AppState | null;
  networkData: NetworkDataSnapshot;
  isAnonymous: boolean;
  customAnonymousCode?: string;
}): StudentAnalysisReportData {
  const {
    studentProfile,
    studentEmail,
    appState,
    networkData,
    isAnonymous,
    customAnonymousCode,
  } = params;

  const anonCode = customAnonymousCode || generateAnonymousCode(studentProfile.userId);
  const generatedAtText = formatNowVN();

  // Compute last updated timestamp strictly from real records
  const latestActivity = appState?.activities?.[0]?.time;
  const lastUpdatedText =
    latestActivity || studentProfile.updatedAt || 'Chưa cập nhật';

  // --- If no AppState exists yet, build clean empty-safe report (no fabricated numbers!) ---
  const safeAnalytics = appState ? computeAnalytics(appState) : null;
  const ov = safeAnalytics?.overloadAssessment || null;

  // --- Group 1: Overload & Confidence ---
  const journals = appState ? [...appState.journals].sort((a, b) => a.date.localeCompare(b.date)) : [];
  const reflections = networkData.confidenceRecords.filter(
    (c) => c.studentId === studentProfile.userId
  );

  const confidenceSeries: ConfidenceSeriesPoint[] = [];
  reflections
    .slice()
    .reverse()
    .forEach((rec, idx) => {
      confidenceSeries.push({
        label: `Trước #${idx + 1}`,
        date: rec.createdAt,
        score: rec.beforeScore,
        phase: 'before',
        detail: rec.optionName || rec.majorGroup,
      });
      confidenceSeries.push({
        label: `Sau #${idx + 1}`,
        date: rec.createdAt,
        score: rec.afterScore,
        phase: 'after',
        detail: rec.optionName || rec.majorGroup,
      });
    });

  if (confidenceSeries.length === 0 && journals.length > 0) {
    journals.slice(-6).forEach((j, idx) => {
      confidenceSeries.push({
        label: `Lần ${idx + 1}`,
        date: j.date,
        score: j.confidence,
        phase: 'journal',
        detail: j.title,
      });
    });
  }

  const beforeAvg =
    reflections.length > 0
      ? Number(
          (
            reflections.reduce((acc, r) => acc + r.beforeScore, 0) / reflections.length
          ).toFixed(1)
        )
      : null;
  const afterAvg =
    reflections.length > 0
      ? Number(
          (
            reflections.reduce((acc, r) => acc + r.afterScore, 0) / reflections.length
          ).toFixed(1)
        )
      : null;

  const latestTest = appState?.testResults?.[0] || null;
  const currentConfidence =
    afterAvg !== null
      ? afterAvg
      : journals.length > 0
      ? journals[journals.length - 1].confidence
      : null;
  const currentConfusion =
    journals.length > 0 ? journals[journals.length - 1].confusion : null;

  const g1Commentary: string[] = [];
  if (ov) {
    if (ov.level === 'high') {
      g1Commentary.push(
        'Mức độ quá tải lựa chọn đang ở ngưỡng cao, học sinh cần thu hẹp số phương án phân vân và trao đổi sớm với cố vấn.'
      );
    } else if (ov.level === 'moderate') {
      g1Commentary.push(
        'Học sinh có dấu hiệu quá tải vừa, nên ưu tiên chốt 3–5 nguyện vọng trọng tâm thay vì mở rộng thêm.'
      );
    } else if (ov.level === 'watch') {
      g1Commentary.push(
        'Tình trạng lựa chọn ở mức cần theo dõi; duy trì ghi nhật ký và kiểm tra lại mức độ tự tin sau mỗi lần tìm hiểu.'
      );
    } else {
      g1Commentary.push('Học sinh đang giữ nhịp lựa chọn ổn định và tương đối rõ ràng.');
    }
  } else {
    g1Commentary.push('Chưa có đủ dữ liệu hành vi hoặc nhật ký để tính đầy đủ chỉ số quá tải.');
  }

  if (beforeAvg !== null && afterAvg !== null) {
    const diff = Number((afterAvg - beforeAvg).toFixed(1));
    if (diff > 0) {
      g1Commentary.push(
        `Mức độ tự tin tăng +${diff} điểm (từ ${beforeAvg}/5 lên ${afterAvg}/5) sau khi tham khảo trải nghiệm thực tế và tư vấn.`
      );
    } else if (diff < 0) {
      g1Commentary.push(
        `Mức độ tự tin giảm ${diff} điểm (từ ${beforeAvg}/5 xuống ${afterAvg}/5), cho thấy học sinh nhận diện thêm rủi ro và cần được hỗ trợ thêm.`
      );
    } else {
      g1Commentary.push(`Mức độ tự tin giữ nguyên ở mức ${afterAvg}/5 trước và sau phản tư.`);
    }
  }

  // --- Group 2: Academic Results & Mock Exams (strictly REAL entered values) ---
  const acad = appState?.academicProfile;
  const rawScores = acad?.scores || ({} as Record<SubjectKey, number>);
  const subjectScores: SubjectScoreItem[] = SUBJECT_LIST.map((s) => ({
    key: s.key,
    label: s.label,
    score: typeof rawScores[s.key] === 'number' ? rawScores[s.key] : 0,
  })).filter((item) => item.score > 0);

  const desiredComboSet = new Set(
    (acad?.desiredCombos || []).map((c) => extractComboCode(c))
  );
  const optionComboSet = new Set(
    (appState?.options || []).map((o) => extractComboCode(o.combo))
  );

  const comboScores: ComboScoreSummary[] = ADMISSION_COMBOS.map((combo) => {
    const items = combo.subjects.map((subKey) => {
      const meta = SUBJECT_LIST.find((s) => s.key === subKey);
      const val = typeof rawScores[subKey] === 'number' ? rawScores[subKey] : 0;
      return { label: meta?.label || subKey, score: val };
    });
    const allPositive = items.every((i) => i.score > 0);
    if (!allPositive) return null;
    const totalScore = Number(items.reduce((sum, i) => sum + i.score, 0).toFixed(2));
    const isDesired = desiredComboSet.has(combo.code) || optionComboSet.has(combo.code);
    return {
      code: combo.code,
      label: combo.label,
      subjects: items,
      totalScore,
      isDesired,
    };
  })
    .filter((x): x is ComboScoreSummary => Boolean(x))
    .sort((a, b) => {
      if (a.isDesired !== b.isDesired) return a.isDesired ? -1 : 1;
      return b.totalScore - a.totalScore;
    });

  const mockAttempts = [
    { label: 'Thi thử lần 1', score: acad?.mockExams?.attempt1 ?? null },
    { label: 'Thi thử lần 2', score: acad?.mockExams?.attempt2 ?? null },
    { label: 'Thi thử lần 3', score: acad?.mockExams?.attempt3 ?? null },
    { label: 'Thi thử lần 4', score: acad?.mockExams?.attempt4 ?? null },
  ];
  const hsaScore = acad?.competencyScores?.hsa ?? null;
  const tsaScore = acad?.competencyScores?.tsa ?? null;
  const hasAnyScoreData =
    subjectScores.length > 0 ||
    comboScores.length > 0 ||
    mockAttempts.some((m) => m.score !== null) ||
    hsaScore !== null ||
    tsaScore !== null;

  // --- Group 3: Competency Profile & Interests ---
  const strengths = [
    ...(acad?.strengths || []),
    ...(acad?.customStrength?.trim() ? [acad.customStrength.trim()] : []),
  ];
  const favoriteSubjects = [
    ...(acad?.favoriteSubjects || []),
    ...(acad?.customFavoriteSubject?.trim() ? [acad.customFavoriteSubject.trim()] : []),
  ];
  const careerFields = [
    ...(acad?.careerFields || []),
    ...(acad?.customCareerField?.trim() ? [acad.customCareerField.trim()] : []),
  ];
  const consideringMajors = (appState?.options || [])
    .filter((o) => o.status !== 'eliminated')
    .map((o) => ({ major: o.major, university: o.university, combo: o.combo }));

  const personalDecisionFactors: string[] = [];
  journals.forEach((j) => {
    if (j.hesitationFactors?.trim()) {
      const clean = isAnonymous
        ? maskEmailOrName(j.hesitationFactors.trim(), studentProfile.fullName, anonCode)
        : j.hesitationFactors.trim();
      if (!personalDecisionFactors.includes(clean)) personalDecisionFactors.push(clean);
    }
    if (j.changeFactors?.trim()) {
      const clean = isAnonymous
        ? maskEmailOrName(j.changeFactors.trim(), studentProfile.fullName, anonCode)
        : j.changeFactors.trim();
      if (!personalDecisionFactors.includes(clean)) personalDecisionFactors.push(clean);
    }
  });

  // --- Group 4: Tiered Wishes & Tuition ---
  const comboScoreMap = new Map(comboScores.map((c) => [c.code, c.totalScore]));
  const activeOptions = (appState?.options || []).filter((o) => o.status !== 'eliminated');

  const highPriority: TieredOptionItem[] = [];
  const suitable: TieredOptionItem[] = [];
  const safe: TieredOptionItem[] = [];

  activeOptions.forEach((opt) => {
    const cCode = extractComboCode(opt.combo);
    const studentComboScore = comboScoreMap.get(cCode) ?? null;
    const benchmark =
      typeof opt.benchmarkScore === 'number' && opt.benchmarkScore > 0
        ? opt.benchmarkScore
        : null;

    // Fit score strictly derived from real option fields (fit/interest/score gap)
    let fitPct = Math.round(((opt.fit || 3) * 0.6 + (opt.interest || 3) * 0.4) * 20);
    if (studentComboScore !== null && benchmark !== null) {
      const gap = studentComboScore - benchmark;
      if (gap >= 1) fitPct = Math.min(98, fitPct + 8);
      else if (gap <= -1.5) fitPct = Math.max(35, fitPct - 15);
    }

    const item: TieredOptionItem = {
      id: opt.id,
      university: opt.university,
      major: opt.major,
      method: opt.method || 'Chưa cập nhật',
      combo: opt.combo || 'Chưa cập nhật',
      benchmarkScore: benchmark,
      studentComboScore,
      fitScore: fitPct,
      fitLabel: computeFitLabel(fitPct),
      estimatedTuition: opt.estimatedTuition?.trim() || 'Chưa có thông tin',
      reason: opt.reason?.trim()
        ? isAnonymous
          ? maskEmailOrName(opt.reason.trim(), studentProfile.fullName, anonCode)
          : opt.reason.trim()
        : 'Chưa cập nhật',
      note: opt.compareNote?.trim()
        ? isAnonymous
          ? maskEmailOrName(opt.compareNote.trim(), studentProfile.fullName, anonCode)
          : opt.compareNote.trim()
        : opt.cons?.trim()
        ? isAnonymous
          ? maskEmailOrName(opt.cons.trim(), studentProfile.fullName, anonCode)
          : opt.cons.trim()
        : 'Chưa có ghi chú thêm',
      status: opt.status,
    };

    // Stratify into 3 realistic tiers using benchmark gap or status
    if (studentComboScore !== null && benchmark !== null) {
      const diff = studentComboScore - benchmark;
      if (diff <= -0.5) {
        highPriority.push(item);
      } else if (diff >= 1.5) {
        safe.push(item);
      } else {
        suitable.push(item);
      }
    } else if (opt.status === 'priority' || opt.status === 'decided') {
      highPriority.push(item);
    } else if ((opt.fit || 0) >= 4) {
      suitable.push(item);
    } else {
      safe.push(item);
    }
  });

  const orientationNotes: string[] = [];
  if (activeOptions.length === 0) {
    orientationNotes.push('Học sinh chưa thêm nguyện vọng xét tuyển để phân tầng.');
  } else {
    if (highPriority.length === 0) {
      orientationNotes.push('Chưa có phương án nhóm ưu tiên cao (thử thách).');
    }
    if (suitable.length === 0) {
      orientationNotes.push('Nên bổ sung ít nhất 1–2 phương án nhóm phù hợp với năng lực hiện tại.');
    }
    if (safe.length === 0) {
      orientationNotes.push('Nên bổ sung ít nhất 1 phương án nhóm an toàn để giảm rủi ro trượt toàn bộ.');
    }
    if (highPriority.length > 0 && suitable.length > 0 && safe.length > 0) {
      orientationNotes.push(
        'Danh sách đã đủ 3 tầng (Ưu tiên cao – Phù hợp – An toàn), giúp cân bằng mục tiêu và giảm áp lực lựa chọn.'
      );
    }
  }

  // --- Advisory Linkage ---
  const assignments = networkData.advisorAssignments
    .filter((a: AdvisorAssignment) => a.studentId === studentProfile.userId)
    .map((a, idx) => {
      const adv = networkData.users.find((u) => u.id === a.advisorId);
      const grp = networkData.consultationGroups.find((g) => g.id === a.groupId);
      return {
        advisorId: a.advisorId,
        advisorName: isAnonymous ? `Cố vấn #${idx + 1}` : adv?.fullName || 'Cố vấn',
        groupName: grp?.name || a.majorGroup,
        assignedAt: a.assignedAt,
      };
    });

  const proposals = networkData.recommendationRequests
    .filter((r) => r.studentId === studentProfile.userId)
    .map((r, idx) => ({
      id: r.id,
      advisorName: isAnonymous ? `Cố vấn #${idx + 1}` : r.advisorName,
      status: r.status,
      reason: isAnonymous
        ? maskEmailOrName(r.reason, studentProfile.fullName, anonCode)
        : r.reason,
      createdAt: r.createdAt,
      respondedAt: r.respondedAt,
      changesCount: r.changes.length,
    }));

  const historyLogs = networkData.decisionHistory
    .filter((h) => h.studentId === studentProfile.userId)
    .map((h) => ({
      ...h,
      title: isAnonymous ? maskEmailOrName(h.title, studentProfile.fullName, anonCode) : h.title,
      detail: isAnonymous ? maskEmailOrName(h.detail, studentProfile.fullName, anonCode) : h.detail,
      actorName: isAnonymous
        ? h.actorName === studentProfile.fullName
          ? anonCode
          : 'Cố vấn / Hệ thống'
        : h.actorName,
    }));

  const sanitizedReflections = reflections.map((r) => ({
    ...r,
    learnedNote: isAnonymous
      ? maskEmailOrName(r.learnedNote, studentProfile.fullName, anonCode)
      : r.learnedNote,
    hesitationNote: isAnonymous
      ? maskEmailOrName(r.hesitationNote, studentProfile.fullName, anonCode)
      : r.hesitationNote,
  }));

  return {
    isAnonymous,
    displayName: isAnonymous ? anonCode : studentProfile.fullName,
    anonymousCode: anonCode,
    displayCode: isAnonymous ? anonCode : appState?.profile?.studentCode || 'Chưa cập nhật',
    schoolDisplay: isAnonymous ? 'Trường THPT [Đã ẩn danh]' : studentProfile.school || 'Chưa cập nhật',
    grade: studentProfile.grade || 'Chưa cập nhật',
    region: studentProfile.region || 'Chưa cập nhật',
    province: isAnonymous ? '[Đã ẩn danh]' : studentProfile.province || 'Chưa cập nhật',
    emailDisplay: isAnonymous ? '[Đã ẩn danh]' : studentEmail || 'Chưa cập nhật',
    generatedAtText,
    lastUpdatedText,
    watermarkBanner: isAnonymous
      ? 'BẢN MẪU ẨN DANH – PHỤC VỤ NGHIÊN CỨU KHOA HỌC'
      : '',
    group1: {
      overloadScore: ov?.score ?? 0,
      overloadLevel: ov?.level ?? 'stable',
      overloadLevelLabel: ov ? ov.levelLabel : 'Chưa cập nhật',
      overloadHeadline: ov?.headline || 'Chưa đủ dữ liệu để đánh giá chi tiết',
      overloadExplanation:
        ov?.explanation ||
        'Học sinh chưa hoàn thành Test hành vi hoặc chưa có bản ghi nhật ký lựa chọn.',
      currentConfidence,
      avgConfidence: safeAnalytics && journals.length > 0 ? Number(safeAnalytics.avgConfidence.toFixed(1)) : null,
      currentConfusion,
      hasBeforeAfterData: reflections.length > 0,
      beforeConfidenceAvg: beforeAvg,
      afterConfidenceAvg: afterAvg,
      confidenceSeries,
      confidenceRecordsCount: reflections.length,
      journalCount: journals.length,
      hasTestResult: Boolean(latestTest),
      latestTestPercentage: latestTest?.percentage ?? null,
      latestTestLevelLabel: latestTest?.levelLabel ?? null,
      commentary: g1Commentary,
    },
    group2: {
      subjectScores,
      comboScores,
      mockAttempts,
      mockBlockNote: acad?.mockExams?.blockNote?.trim() || '',
      hsaScore,
      tsaScore,
      hasAnyScoreData,
    },
    group3: {
      gpa10: acad?.gpaByGrade?.grade10 ?? null,
      gpa11: acad?.gpaByGrade?.grade11 ?? null,
      gpa12: acad?.gpaByGrade?.grade12 ?? null,
      ielts: acad?.certificates?.ielts?.trim() || 'Chưa cập nhật',
      otherLanguages: acad?.certificates?.otherLanguages?.trim() || 'Chưa cập nhật',
      sat: acad?.certificates?.sat?.trim() || 'Chưa cập nhật',
      awards: acad?.certificates?.awards?.trim() || 'Chưa cập nhật',
      strengths,
      favoriteSubjects,
      hobbies: acad?.hobbies?.trim() || 'Chưa cập nhật',
      careerFields,
      interestedMajorGroups: studentProfile.interestedMajorGroups || [],
      consideringMajors,
      personalDecisionFactors,
      interestedMethodsCount:
        (appState?.interestedMethodCodes?.length || 0) +
        (appState?.customAdmissionMethods?.length || 0),
      customMethods: appState?.customAdmissionMethods || [],
    },
    group4: {
      highPriority,
      suitable,
      safe,
      totalOptions: activeOptions.length,
      orientationNotes,
    },
    advisory: {
      consultationStatus: getStudentConsultationStatus(studentProfile.userId, networkData),
      assignments,
      proposals,
      confidenceReflections: sanitizedReflections,
      historyLogs,
    },
  };
}
