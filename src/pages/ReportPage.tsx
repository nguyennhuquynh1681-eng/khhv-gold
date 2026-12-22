import React from 'react';
import { FileSpreadsheet, FileJson, Printer, UserCheck, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AppState, MOET_ADMISSION_METHODS, STATUS_META } from '../types/unichoice';
import {
  computeAnalytics,
  exportCSVReport,
  exportJSONReport,
  formatDateVN,
  todayISO,
} from '../utils/storage';

export const ReportPage: React.FC<{
  state: AppState;
  onNotify: (msg: string) => void;
  embedded?: boolean;
}> = ({ state, onNotify, embedded = false }) => {
  const a = computeAnalytics(state);
  const ov = a.overloadAssessment;
  const p = state.profile;
  const displayName = p.anonymizeInReport ? `Ẩn danh (${p.studentCode})` : p.fullName;
  const displaySchool = p.anonymizeInReport ? 'Đã ẩn thông tin trường' : p.school;
  const selectedMethods = MOET_ADMISSION_METHODS.filter((m) =>
    (state.interestedMethodCodes || []).includes(m.code)
  );

  const exportButtons = (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => {
          exportCSVReport(state);
          onNotify('Đã xuất bảng dữ liệu CSV.');
        }}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 hover:bg-amber-50"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
        Xuất CSV
      </button>
      <button
        type="button"
        onClick={() => {
          exportJSONReport(state);
          onNotify('Đã xuất tệp JSON.');
        }}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 hover:bg-amber-50"
      >
        <FileJson className="h-4 w-4 text-orange-700" />
        Xuất JSON
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-stone-900"
      >
        <Printer className="h-4 w-4" />
        In / PDF
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      {!embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-stone-900">Báo cáo nghiên cứu</h2>
            <p className="mt-0.5 text-sm text-stone-600">
              Tổng hợp đánh giá quá tải, test hành vi và xuất dữ liệu phục vụ đề tài KHKT hoặc mang đi tư vấn.
            </p>
          </div>
          {exportButtons}
        </div>
      ) : (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/50 px-4 py-3">
          <p className="text-xs font-medium text-stone-700">
            Xuất số liệu nghiên cứu KHKT hoặc in bản tóm tắt mang đi trao đổi với thầy cô, gia đình.
          </p>
          {exportButtons}
        </div>
      )}

      {/* Thông tin mẫu */}
      <section className="print-card rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <UserCheck className="h-4 w-4 text-orange-700" />
            Mẫu khảo sát
          </h3>
          <span className="text-xs font-semibold text-stone-500 tabular-nums">
            Ngày xuất: {formatDateVN(todayISO())}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div>
            <div className="text-xs text-stone-500">Học sinh / Mã</div>
            <div className="mt-0.5 font-bold text-stone-900">{displayName}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Khối lớp</div>
            <div className="mt-0.5 font-bold text-stone-900">{p.grade}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Trường THPT</div>
            <div className="mt-0.5 font-bold text-stone-900">{displaySchool}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Khoảng theo dõi</div>
            <div className="mt-0.5 font-bold text-stone-900 tabular-nums">
              {formatDateVN(a.earliestDate)} – {formatDateVN(todayISO())} ({a.journeyDays} ngày)
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-stone-100 pt-3 text-xs sm:grid-cols-3">
          <div>
            <span className="font-bold text-stone-800">GPA (10–11–12): </span>
            <span className="text-stone-700 tabular-nums">
              {[
                state.academicProfile.gpaByGrade.grade10 ?? '—',
                state.academicProfile.gpaByGrade.grade11 ?? '—',
                state.academicProfile.gpaByGrade.grade12 ?? '—',
              ].join(' / ')}
            </span>
          </div>
          <div>
            <span className="font-bold text-stone-800">Thi thử TN THPT / ĐGNL: </span>
            <span className="text-stone-700 tabular-nums">
              {[
                state.academicProfile.mockExams.attempt1,
                state.academicProfile.mockExams.attempt2,
                state.academicProfile.mockExams.attempt3,
                state.academicProfile.mockExams.attempt4,
              ]
                .filter((v): v is number => v !== null)
                .join(', ') || 'Chưa nhập'}
              {state.academicProfile.competencyScores.hsa !== null
                ? ` · HSA ${state.academicProfile.competencyScores.hsa}`
                : ''}
              {state.academicProfile.competencyScores.tsa !== null
                ? ` · TSA ${state.academicProfile.competencyScores.tsa}`
                : ''}
            </span>
          </div>
          <div>
            <span className="font-bold text-stone-800">Chứng chỉ & Thành tích: </span>
            <span className="text-stone-700">
              {[
                state.academicProfile.certificates.ielts
                  ? `IELTS ${state.academicProfile.certificates.ielts}`
                  : '',
                state.academicProfile.certificates.sat
                  ? `SAT ${state.academicProfile.certificates.sat}`
                  : '',
                state.academicProfile.certificates.otherLanguages,
                state.academicProfile.certificates.awards,
              ]
                .filter(Boolean)
                .join(' · ') || 'Chưa nhập'}
            </span>
          </div>
          <div className="sm:col-span-3">
            <span className="font-bold text-stone-800">Lĩnh vực & Ngành nghề quan tâm: </span>
            <span className="text-stone-700">
              {[
                ...(state.academicProfile.careerFields || []),
                state.academicProfile.customCareerField,
              ]
                .filter(Boolean)
                .join(', ') || 'Chưa chọn'}
            </span>
          </div>
        </div>
      </section>

      {/* Kết quả thuật toán nhận diện quá tải & Phương thức xét tuyển */}
      <section className="print-card rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              {ov.needsSupport ? (
                <AlertTriangle className="h-4 w-4 text-orange-700" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-orange-700" />
              )}
              Kết luận thuật toán nhận diện quá tải
            </h3>
            <p className="mt-1 text-sm font-bold text-stone-900">{ov.levelLabel}</p>
            <p className="mt-0.5 text-xs text-stone-700">{ov.headline}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-white px-4 py-2 text-center">
            <div className="text-[11px] font-semibold text-stone-500">Chỉ số quá tải</div>
            <div className="text-2xl font-extrabold text-orange-700 tabular-nums">{ov.score}/100</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-amber-200/70 pt-3 text-xs sm:grid-cols-2">
          <div>
            <span className="font-bold text-stone-800">
              Phương thức xét tuyển quan tâm ({selectedMethods.length}):{' '}
            </span>
            <span className="text-stone-700">
              {selectedMethods.length
                ? selectedMethods.map((m) => `Mã ${m.code} (${m.shortName})`).join(', ')
                : 'Chưa chọn'}
            </span>
          </div>
          <div>
            <span className="font-bold text-stone-800">Test hành vi gần nhất: </span>
            <span className="text-stone-700 tabular-nums">
              {a.latestTestResult
                ? `${a.latestTestResult.percentage}% – ${a.latestTestResult.levelLabel} (${formatDateVN(a.latestTestResult.date)})`
                : 'Chưa thực hiện'}
            </span>
          </div>
        </div>
      </section>

      {/* Bảng tổng hợp chỉ số */}
      <section className="print-card rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="mb-3 text-base font-bold text-stone-900">Chỉ số định lượng</h3>
        <div className="overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-stone-300">
                <th className="px-4 py-3">Nhóm</th>
                <th className="px-4 py-3">Chỉ số</th>
                <th className="px-4 py-3">Giá trị</th>
                <th className="px-4 py-3">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Quy mô</td>
                <td className="px-4 py-3">Tổng phương án</td>
                <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">{state.options.length}</td>
                <td className="px-4 py-3 text-xs text-stone-600 tabular-nums">
                  Cân nhắc/ưu tiên: {a.consideringCount} · Loại: {a.eliminatedCount} · Chốt: {a.decidedCount}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Quy mô</td>
                <td className="px-4 py-3">Trường & phương thức</td>
                <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">
                  {a.uniqueUniversities} trường / {a.interestedMethodsCount} PT quan tâm
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">Theo mã chuẩn Bộ GD&ĐT</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Dao động</td>
                <td className="px-4 py-3">Số lần đổi trạng thái</td>
                <td className="px-4 py-3 font-bold text-orange-700 tabular-nums">{a.totalStatusChanges} lần</td>
                <td className="px-4 py-3 text-xs text-stone-600 tabular-nums">
                  Ưu tiên: {a.priorityChanges} · Quay lại: {a.returnedFromEliminated}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Thời gian</td>
                <td className="px-4 py-3">Tổng thời gian ghi nhật ký</td>
                <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">{a.totalThinkingMinutes} phút</td>
                <td className="px-4 py-3 text-xs text-stone-600 tabular-nums">
                  TB {a.sortedJournals.length ? Math.round(a.totalThinkingMinutes / a.sortedJournals.length) : 0}p / bài
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Thời gian</td>
                <td className="px-4 py-3">Thời gian đến khi chốt</td>
                <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">
                  {a.avgDecidedDays !== null ? `${a.avgDecidedDays} ngày` : 'Chưa chốt'}
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">Từ ngày bắt đầu đến Đã quyết định</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Tâm lý</td>
                <td className="px-4 py-3">Tự tin (1–5)</td>
                <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">
                  TB {a.avgConfidence}/5 · Hiện tại {a.currentConfidence}/5
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">1: Rất thấp · 5: Rất cao</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-700">Tâm lý</td>
                <td className="px-4 py-3">Phân vân (1–5)</td>
                <td className="px-4 py-3 font-bold text-orange-700 tabular-nums">
                  TB {a.avgConfusion}/5 · Hiện tại {a.currentConfusion}/5
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">1: Rất thấp · 5: Rất cao</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Bảng phương án */}
      <section className="print-card rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="mb-3 text-base font-bold text-stone-900">
          Danh sách phương án ({state.options.length})
        </h3>
        {state.options.length ? (
          <div className="overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-stone-300">
                  <th className="px-4 py-3">Trường / Ngành</th>
                  <th className="px-4 py-3">Phương thức</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Thích / Hợp</th>
                  <th className="px-4 py-3">Số lần đổi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {state.options.map((o) => {
                  const st = STATUS_META[o.status];
                  return (
                    <tr key={o.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-stone-900">{o.major}</div>
                        <div className="text-xs text-stone-500">{o.university}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-700">{o.method}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold ${st.textClass}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        {o.interest}/5 · {o.fit}/5
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        {Math.max(0, (o.statusHistory || []).length - 1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-stone-500">Chưa có phương án nào.</p>
        )}
      </section>

      {/* Bảng nhật ký */}
      <section className="print-card rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="mb-3 text-base font-bold text-stone-900">
          Nhật ký theo thời gian ({a.sortedJournals.length})
        </h3>
        {a.sortedJournals.length ? (
          <div className="overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-stone-300">
                  <th className="px-4 py-3">Ngày</th>
                  <th className="px-4 py-3">Tiêu đề & Phương án</th>
                  <th className="px-4 py-3">Tự tin</th>
                  <th className="px-4 py-3">Phân vân</th>
                  <th className="px-4 py-3">Phân vân & Thay đổi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {a.sortedJournals.map((j) => (
                  <tr key={j.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums">
                      {formatDateVN(j.date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-stone-900">{j.title}</div>
                      <div className="text-xs text-stone-500">{j.optionName}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-stone-900 tabular-nums">{j.confidence}/5</td>
                    <td className="px-4 py-3 font-bold text-orange-700 tabular-nums">{j.confusion}/5</td>
                    <td className="px-4 py-3 text-xs text-stone-700">
                      <div>{j.hesitationFactors || '—'}</div>
                      {j.changeFactors && (
                        <div className="mt-1 text-stone-500">{j.changeFactors}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-stone-500">Chưa có nhật ký nào.</p>
        )}
      </section>
    </div>
  );
};
