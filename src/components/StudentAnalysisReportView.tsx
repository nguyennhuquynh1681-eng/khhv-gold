import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Printer,
  ShieldCheck,
  UserCheck,
  EyeOff,
  Eye,
  GraduationCap,
  Activity,
  Award,
  Layers,
  Loader2,
  Users,
  Clock,
  FileText,
} from 'lucide-react';
import {
  AuthUser,
  NetworkDataSnapshot,
  NetworkStudentProfile,
} from '../types/network';
import { AppState } from '../types/unichoice';
import {
  CONSULTATION_STATUS_META,
  TieredOptionItem,
  buildStudentAnalysisReport,
} from '../utils/studentAnalytics';
import { assignAdvisorToStudent } from '../utils/networkStore';
import { exportA4PagesToPdf } from '../utils/pdfReport';
import {
  ComboScoreBarSvg,
  ConfidenceComparisonSvg,
  MockExamTrendSvg,
  OverloadBarChart,
} from './AnalysisCharts';
import { PrintableA4Report } from './PrintableA4Report';

const TierSectionCard: React.FC<{
  title: string;
  subtitle: string;
  items: TieredOptionItem[];
  accentClass: string;
  headerBgClass: string;
}> = ({ title, subtitle, items, accentClass, headerBgClass }) => (
  <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
    <div className={`border-b border-stone-200 px-4 py-3 ${headerBgClass}`}>
      <div className={`text-sm font-extrabold ${accentClass}`}>
        {title} ({items.length})
      </div>
      <div className="mt-0.5 text-xs text-stone-600">{subtitle}</div>
    </div>
    {items.length === 0 ? (
      <div className="px-4 py-5 text-xs text-stone-500">
        Chưa có phương án nào thuộc nhóm này.
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold uppercase text-stone-600">
              <th className="px-4 py-2.5">Trường đại học / Ngành</th>
              <th className="px-3 py-2.5">Phương thức & Tổ hợp</th>
              <th className="px-3 py-2.5 text-center">Mức độ phù hợp</th>
              <th className="px-3 py-2.5">Dự kiến học phí</th>
              <th className="px-4 py-2.5">Ghi chú & lý do đề xuất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((opt) => (
              <tr key={opt.id} className="align-top hover:bg-amber-50/30">
                <td className="px-4 py-3">
                  <div className="font-bold text-stone-900">{opt.major}</div>
                  <div className="mt-0.5 text-stone-600">{opt.university}</div>
                </td>
                <td className="px-3 py-3">
                  <div className="font-bold text-orange-700">{opt.combo}</div>
                  <div className="mt-0.5 text-[11px] text-stone-500">{opt.method}</div>
                </td>
                <td className="px-3 py-3 text-center">
                  <div className={`text-sm font-extrabold tabular-nums ${accentClass}`}>
                    {opt.fitScore}%
                  </div>
                  <div className="text-[11px] text-stone-600">{opt.fitLabel}</div>
                </td>
                <td className="px-3 py-3 font-medium text-stone-800">
                  {opt.estimatedTuition}
                </td>
                <td className="px-4 py-3 text-stone-700 leading-relaxed">
                  <div>{opt.reason}</div>
                  {opt.note && opt.note !== 'Chưa có ghi chú thêm' && (
                    <div className="mt-1 text-[11px] text-stone-500">{opt.note}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export const StudentAnalysisReportView: React.FC<{
  currentUser: AuthUser;
  studentProfile: NetworkStudentProfile;
  studentEmail?: string;
  appState: AppState | null;
  networkData: NetworkDataSnapshot;
  defaultAnonymous?: boolean;
  onUpdateNetworkData?: (next: NetworkDataSnapshot) => void;
  onBack?: () => void;
  backLabel?: string;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  currentUser,
  studentProfile,
  studentEmail,
  appState,
  networkData,
  defaultAnonymous = false,
  onUpdateNetworkData,
  onBack,
  backLabel = 'Quay lại',
  onNotify,
}) => {
  const isOwnerStudent =
    currentUser.role === 'student' && currentUser.id === studentProfile.userId;
  const isCoordinator = currentUser.role === 'coordinator';
  const canExportFull = isOwnerStudent || isCoordinator;

  const [exportAnonymous, setExportAnonymous] = useState<boolean>(
    defaultAnonymous || (!canExportFull ? true : false)
  );
  const [exporting, setExporting] = useState(false);

  // Coordinator quick advisor assign
  const [assignAdvisorId, setAssignAdvisorId] = useState('');
  const [assignGroupId, setAssignGroupId] = useState(
    networkData.consultationGroups[0]?.id || ''
  );

  const pdfRef = useRef<HTMLDivElement | null>(null);

  const report = useMemo(
    () =>
      buildStudentAnalysisReport({
        studentProfile,
        studentEmail,
        appState,
        networkData,
        isAnonymous: exportAnonymous,
      }),
    [studentProfile, studentEmail, appState, networkData, exportAnonymous]
  );

  const advisorUsers = useMemo(
    () => networkData.users.filter((u) => u.role === 'advisor'),
    [networkData.users]
  );

  const handleExportPdf = async () => {
    if (!pdfRef.current) {
      onNotify('Không thể khởi tạo mẫu báo cáo PDF.', true);
      return;
    }
    setExporting(true);
    try {
      const fileLabel = exportAnonymous
        ? `BaoCao_AnDanh_${report.anonymousCode}`
        : `BaoCao_PhanTich_${studentProfile.fullName}`;
      await exportA4PagesToPdf(pdfRef.current, fileLabel);
      onNotify(
        exportAnonymous
          ? `Đã xuất báo cáo PDF ẩn danh (${report.anonymousCode}).`
          : 'Đã xuất báo cáo PDF đầy đủ thành công.'
      );
    } catch (err) {
      console.error(err);
      onNotify('Có lỗi khi tạo tệp PDF. Vui lòng thử lại hoặc dùng nút In báo cáo A4.', true);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAssignAdvisor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateNetworkData) return;
    if (!assignAdvisorId || !assignGroupId) {
      onNotify('Vui lòng chọn cố vấn và nhóm tư vấn.', true);
      return;
    }
    const res = assignAdvisorToStudent(networkData, currentUser, {
      advisorId: assignAdvisorId,
      studentId: studentProfile.userId,
      groupId: assignGroupId,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setAssignAdvisorId('');
    onNotify('Đã phân công cố vấn cho học sinh.');
  };

  const statusMeta = CONSULTATION_STATUS_META[report.advisory.consultationStatus];
  const g1 = report.group1;
  const g2 = report.group2;
  const g3 = report.group3;
  const g4 = report.group4;

  return (
    <div className="space-y-5">
      {/* Header cam vàng - than chì */}
      <div className="no-print rounded-2xl border border-amber-400/50 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/90 p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-stone-900 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400 hover:text-stone-950"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {backLabel}
              </button>
            )}
            <span className="rounded-lg border border-amber-400/30 bg-stone-900/80 px-2.5 py-1 text-[11px] font-bold text-amber-200">
              {exportAnonymous ? 'Chế độ ẩn danh · KHKT' : 'Hồ sơ đầy đủ'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Chuyển chế độ đầy đủ / ẩn danh */}
            <div className="inline-flex rounded-xl border border-white/20 bg-stone-950/60 p-1">
              {canExportFull && (
                <button
                  type="button"
                  onClick={() => setExportAnonymous(false)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    !exportAnonymous
                      ? 'bg-amber-400 text-stone-950'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Báo cáo đầy đủ
                </button>
              )}
              <button
                type="button"
                onClick={() => setExportAnonymous(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  exportAnonymous
                    ? 'bg-amber-400 text-stone-950'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" />
                Bản mẫu ẩn danh
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-stone-900 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-stone-800"
            >
              <Printer className="h-3.5 w-3.5" />
              In báo cáo A4
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-extrabold text-stone-950 shadow-sm hover:from-amber-300 hover:to-orange-400 disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tạo PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  XUẤT BÁO CÁO PDF
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 border-t border-amber-500/20 pt-3.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
            {isOwnerStudent
              ? 'HỒ SƠ PHÂN TÍCH CỦA TÔI'
              : isCoordinator
              ? 'QUẢN LÝ HỒ SƠ PHÂN TÍCH HỌC SINH'
              : 'XEM HỒ SƠ HỌC SINH ĐƯỢC PHÂN CÔNG (CHỈ ĐỌC)'}
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            BÁO CÁO PHÂN TÍCH HỒ SƠ VÀ ĐỊNH HƯỚNG TUYỂN SINH
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-300">
            <span className="font-bold text-white">{report.displayName}</span>
            <span aria-hidden="true">·</span>
            <span>{report.schoolDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>{report.grade}</span>
            <span aria-hidden="true">·</span>
            <span>{report.region}</span>
            <span aria-hidden="true">·</span>
            <span>Cập nhật: {report.lastUpdatedText}</span>
          </div>
        </div>
      </div>

      {/* Banner ẩn danh rõ ràng */}
      {exportAnonymous && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400 bg-amber-50 px-4 py-3 text-xs font-extrabold text-orange-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-orange-600" />
            <span>{report.watermarkBanner}</span>
          </div>
          <span className="font-semibold text-stone-700">
            Đã ẩn họ tên, email, trường học · Mã thay thế: <strong>{report.anonymousCode}</strong>
          </span>
        </div>
      )}

      {/* Nội dung tương tác 4 nhóm cốt lõi (ẩn khi in vì dùng bản A4 chuyên dụng bên dưới) */}
      <div className="no-print space-y-5">
        {/* NHÓM 1 */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
                NHÓM 1
              </div>
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-stone-900">
                <Activity className="h-5 w-5 text-orange-600" />
                Chỉ số quá tải lựa chọn và mức độ tự tin
              </h3>
            </div>
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-[11px] font-bold text-stone-500">Chỉ số quá tải</div>
              <div className="mt-1 text-2xl font-extrabold text-orange-700 tabular-nums">
                {g1.overloadScore}/100
              </div>
              <div className="text-xs font-semibold text-stone-600">{g1.overloadLevelLabel}</div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-[11px] font-bold text-stone-500">Mức độ tự tin hiện tại</div>
              <div className="mt-1 text-2xl font-extrabold text-teal-800 tabular-nums">
                {g1.currentConfidence !== null ? `${g1.currentConfidence}/5` : 'Chưa cập nhật'}
              </div>
              <div className="text-xs text-stone-600">
                {g1.avgConfidence !== null
                  ? `TB nhật ký: ${g1.avgConfidence}/5`
                  : 'Chưa có nhật ký'}
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-[11px] font-bold text-stone-500">Test hành vi</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-700 tabular-nums">
                {g1.latestTestPercentage !== null ? `${g1.latestTestPercentage}%` : 'Chưa làm'}
              </div>
              <div className="text-xs text-stone-600">
                {g1.latestTestLevelLabel || 'Chưa cập nhật'}
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-[11px] font-bold text-stone-500">Nguyện vọng theo dõi</div>
              <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
                {g4.totalOptions}
              </div>
              <div className="text-xs text-stone-600">
                {g1.hasBeforeAfterData
                  ? `${g1.confidenceRecordsCount} lần đánh giá lại`
                  : `${g1.journalCount} nhật ký`}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <OverloadBarChart score={g1.overloadScore} levelLabel={g1.overloadLevelLabel} />
            <div className="mt-3 text-sm font-extrabold text-stone-900">{g1.overloadHeadline}</div>
            <p className="mt-1 text-xs leading-relaxed text-stone-700">{g1.overloadExplanation}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="rounded-xl border border-stone-200 p-4 lg:col-span-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-stone-900">
                  Biểu đồ thay đổi mức độ tự tin trước và sau tư vấn
                </h4>
                {g1.beforeConfidenceAvg !== null && g1.afterConfidenceAvg !== null && (
                  <span className="text-[11px] font-bold text-teal-800 tabular-nums">
                    {g1.beforeConfidenceAvg}/5 → {g1.afterConfidenceAvg}/5
                  </span>
                )}
              </div>
              <ConfidenceComparisonSvg series={g1.confidenceSeries} height={200} />
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 lg:col-span-2">
              <h4 className="mb-2 text-sm font-bold text-stone-900">
                Nhận xét tình trạng phân vân & quá tải
              </h4>
              <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-stone-700">
                {g1.commentary.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* NHÓM 2 */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="border-b border-stone-100 pb-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
              NHÓM 2
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-stone-900">
              <GraduationCap className="h-5 w-5 text-orange-600" />
              Kết quả học tập và điểm thi thử
            </h3>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-600">
              Điểm từng môn học sinh đã nhập
            </h4>
            {g2.subjectScores.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-4 text-xs text-stone-500">
                Chưa cập nhật điểm từng môn.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {g2.subjectScores.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-stone-700">{s.label}</span>
                    <span className="font-extrabold text-orange-700 tabular-nums">
                      {s.score.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-stone-200 p-4">
            <h4 className="mb-2 text-sm font-bold text-stone-900">
              Biểu đồ so sánh tổng điểm giữa các tổ hợp xét tuyển
            </h4>
            <ComboScoreBarSvg combos={g2.comboScores} height={215} />
            {g2.comboScores.length > 0 && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold text-stone-600">
                      <th className="px-3 py-2">Tổ hợp</th>
                      <th className="px-3 py-2">Điểm từng môn</th>
                      <th className="px-3 py-2 text-right">Tổng điểm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {g2.comboScores.map((c) => (
                      <tr key={c.code}>
                        <td className="px-3 py-2 font-bold text-stone-900">
                          {c.code}{' '}
                          {c.isDesired && (
                            <span className="text-[11px] font-bold text-orange-700">· Quan tâm</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-stone-600">
                          {c.subjects.map((sub) => `${sub.label}: ${sub.score}`).join(' · ')}
                        </td>
                        <td className="px-3 py-2 text-right font-extrabold text-stone-900 tabular-nums">
                          {c.totalScore.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-stone-200 p-4 lg:col-span-2">
              <h4 className="mb-2 text-sm font-bold text-stone-900">
                Điểm thi thử tốt nghiệp THPT (lần 1–4)
              </h4>
              <MockExamTrendSvg attempts={g2.mockAttempts} />
              {g2.mockBlockNote && (
                <p className="mt-2 text-xs text-stone-600">Ghi chú: {g2.mockBlockNote}</p>
              )}
            </div>

            <div className="flex flex-col justify-center gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-stone-600">Điểm HSA</div>
                <div className="mt-0.5 text-2xl font-extrabold text-orange-700 tabular-nums">
                  {g2.hsaScore !== null ? `${g2.hsaScore} điểm` : 'Chưa cập nhật'}
                </div>
              </div>
              <div className="border-t border-amber-200 pt-3">
                <div className="text-[11px] font-bold uppercase text-stone-600">Điểm TSA</div>
                <div className="mt-0.5 text-2xl font-extrabold text-teal-800 tabular-nums">
                  {g2.tsaScore !== null ? `${g2.tsaScore} điểm` : 'Chưa cập nhật'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* NHÓM 3 */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="border-b border-stone-100 pb-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
              NHÓM 3
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-stone-900">
              <Award className="h-5 w-5 text-orange-600" />
              Hồ sơ năng lực và ngành quan tâm
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4">
              <h4 className="text-sm font-bold text-stone-900">Năng lực học tập (GPA & Chứng chỉ)</h4>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'GPA Lớp 10', val: g3.gpa10 },
                  { label: 'GPA Lớp 11', val: g3.gpa11 },
                  { label: 'GPA Lớp 12', val: g3.gpa12 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-stone-200 bg-white p-2.5 text-center"
                  >
                    <div className="text-[11px] font-semibold text-stone-500">{item.label}</div>
                    <div className="mt-0.5 text-lg font-extrabold text-stone-900 tabular-nums">
                      {item.val !== null ? item.val.toFixed(1) : '—'}
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1 text-xs text-stone-700">
                <div><strong>IELTS:</strong> {g3.ielts}</div>
                <div><strong>Ngoại ngữ khác:</strong> {g3.otherLanguages}</div>
                <div><strong>SAT:</strong> {g3.sat}</div>
                <div><strong>Giải thưởng / thành tích:</strong> {g3.awards}</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4 text-xs text-stone-700">
              <h4 className="text-sm font-bold text-stone-900">Thế mạnh, sở thích & lĩnh vực</h4>
              <div>
                <strong className="text-stone-900">Các môn học thế mạnh: </strong>
                {g3.favoriteSubjects.length > 0 ? g3.favoriteSubjects.join(' · ') : 'Chưa cập nhật'}
              </div>
              <div>
                <strong className="text-stone-900">Thế mạnh nổi bật: </strong>
                {g3.strengths.length > 0 ? g3.strengths.join(' · ') : 'Chưa cập nhật'}
              </div>
              <div>
                <strong className="text-stone-900">Sở thích: </strong>
                {g3.hobbies}
              </div>
              <div>
                <strong className="text-stone-900">Lĩnh vực nghề nghiệp quan tâm: </strong>
                {g3.careerFields.length > 0 ? g3.careerFields.join(' · ') : 'Chưa cập nhật'}
              </div>
              <div>
                <strong className="text-stone-900">Nhóm ngành đang tìm hiểu: </strong>
                {g3.interestedMajorGroups.length > 0
                  ? g3.interestedMajorGroups.join(' · ')
                  : 'Chưa cập nhật'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-stone-200 p-4">
              <h4 className="mb-2 text-sm font-bold text-stone-900">
                Các ngành học đang cân nhắc ({g3.consideringMajors.length})
              </h4>
              {g3.consideringMajors.length === 0 ? (
                <div className="text-xs text-stone-500">Chưa cập nhật ngành học đang cân nhắc.</div>
              ) : (
                <div className="divide-y divide-stone-100 text-xs">
                  {g3.consideringMajors.map((m, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 py-2">
                      <div>
                        <div className="font-bold text-stone-900">{m.major}</div>
                        <div className="text-stone-500">{m.university}</div>
                      </div>
                      <span className="shrink-0 font-bold text-orange-700">{m.combo}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <h4 className="mb-2 text-sm font-bold text-stone-900">
                Yếu tố cá nhân ảnh hưởng đến quyết định lựa chọn
              </h4>
              {g3.personalDecisionFactors.length === 0 ? (
                <div className="text-xs text-stone-500">
                  Chưa có ghi nhận từ nhật ký quyết định của học sinh.
                </div>
              ) : (
                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-stone-700">
                  {g3.personalDecisionFactors.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* NHÓM 4 */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="border-b border-stone-100 pb-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
              NHÓM 4
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-stone-900">
              <Layers className="h-5 w-5 text-orange-600" />
              Phương án phân tầng nguyện vọng và dự kiến học phí
            </h3>
          </div>

          <TierSectionCard
            title="1. Nhóm ưu tiên cao"
            subtitle="Các phương án có mức độ thử thách cao, phù hợp với mục tiêu của học sinh."
            items={g4.highPriority}
            accentClass="text-orange-700"
            headerBgClass="bg-orange-50/70"
          />

          <TierSectionCard
            title="2. Nhóm phù hợp"
            subtitle="Các phương án có mức độ tương thích tốt với năng lực và điều kiện hiện tại."
            items={g4.suitable}
            accentClass="text-amber-800"
            headerBgClass="bg-amber-50/70"
          />

          <TierSectionCard
            title="3. Nhóm an toàn"
            subtitle="Các phương án dự phòng giúp đa dạng hóa lựa chọn."
            items={g4.safe}
            accentClass="text-teal-800"
            headerBgClass="bg-teal-50/70"
          />

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <strong className="text-stone-900">Nhận xét định hướng: </strong>
            {g4.orientationNotes.join(' ')} Mức học phí chưa có dữ liệu chính thức được hiển thị là{' '}
            <strong>“Chưa có thông tin”</strong>.
          </div>
        </section>

        {/* LIÊN KẾT MẠNG LƯỚI TƯ VẤN (dành cho Điều phối viên / Cố vấn / Học sinh xem lịch sử) */}
        <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <div className="border-b border-stone-100 pb-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
              LIÊN KẾT HỆ THỐNG TƯ VẤN
            </div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-stone-900">
              <Users className="h-5 w-5 text-teal-700" />
              Phân công cố vấn, đề xuất và lịch sử cập nhật
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                <UserCheck className="h-4 w-4 text-orange-600" />
                Cố vấn đang phụ trách ({report.advisory.assignments.length})
              </h4>
              {report.advisory.assignments.length === 0 ? (
                <p className="text-xs text-stone-500">Chưa có cố vấn nào được phân công.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {report.advisory.assignments.map((a, i) => (
                    <div
                      key={`${a.advisorId}-${i}`}
                      className="rounded-lg border border-stone-200 bg-white px-3 py-2"
                    >
                      <div className="font-bold text-stone-900">{a.advisorName}</div>
                      <div className="text-stone-500">
                        {a.groupName} · Phân công ngày {a.assignedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {isCoordinator && !exportAnonymous && onUpdateNetworkData && (
                <form
                  onSubmit={handleAssignAdvisor}
                  className="space-y-2 border-t border-stone-200 pt-3"
                >
                  <div className="text-xs font-bold text-stone-800">Phân công nhanh cố vấn</div>
                  <select
                    value={assignAdvisorId}
                    onChange={(e) => setAssignAdvisorId(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="">— Chọn cố vấn —</option>
                    {advisorUsers.map((adv) => (
                      <option key={adv.id} value={adv.id}>
                        {adv.fullName} ({adv.school} · {adv.region})
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignGroupId}
                    onChange={(e) => setAssignGroupId(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {networkData.consultationGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-950 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-stone-800"
                  >
                    Phân công cố vấn
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                <FileText className="h-4 w-4 text-orange-600" />
                Đề xuất điều chỉnh nguyện vọng ({report.advisory.proposals.length})
              </h4>
              {report.advisory.proposals.length === 0 ? (
                <p className="text-xs text-stone-500">Chưa có đề xuất nào từ cố vấn.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {report.advisory.proposals.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-stone-200 bg-white px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-900">{p.advisorName}</span>
                        <span
                          className={`font-bold ${
                            p.status === 'accepted'
                              ? 'text-emerald-700'
                              : p.status === 'rejected'
                              ? 'text-rose-700'
                              : 'text-orange-700'
                          }`}
                        >
                          {p.status === 'accepted'
                            ? 'Đã chấp nhận'
                            : p.status === 'rejected'
                            ? 'Đã từ chối'
                            : 'Chờ phản hồi'}
                        </span>
                      </div>
                      <div className="mt-1 text-stone-600">{p.reason}</div>
                      <div className="mt-1 text-[11px] text-stone-400">
                        {p.createdAt} · {p.changesCount} thay đổi
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 p-4">
            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-stone-900">
              <Clock className="h-4 w-4 text-amber-600" />
              Lịch sử cập nhật & quyết định gần nhất ({report.advisory.historyLogs.length})
            </h4>
            {report.advisory.historyLogs.length === 0 ? (
              <p className="text-xs text-stone-500">Chưa có lịch sử cập nhật từ mạng lưới.</p>
            ) : (
              <div className="divide-y divide-stone-100 text-xs">
                {report.advisory.historyLogs.slice(0, 8).map((h) => (
                  <div key={h.id} className="flex flex-wrap items-start justify-between gap-2 py-2">
                    <div>
                      <div className="font-bold text-stone-900">{h.title}</div>
                      <div className="text-stone-600">{h.detail}</div>
                    </div>
                    <div className="shrink-0 text-[11px] text-stone-500 tabular-nums">
                      {h.date} · {h.actorName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bản A4 off-screen dành cho xuất PDF & hiển thị khi In trình duyệt */}
      <div className="print-only pointer-events-none fixed -left-[10000px] top-0 z-[-1] print:static print:left-0">
        <PrintableA4Report report={report} containerRef={pdfRef} />
      </div>
    </div>
  );
};
