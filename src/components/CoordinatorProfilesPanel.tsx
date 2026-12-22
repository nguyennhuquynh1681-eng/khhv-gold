import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  EyeOff,
  FileBarChart2,
  Search,
  X,
} from 'lucide-react';
import {
  AuthUser,
  MAJOR_GROUPS,
  NetworkDataSnapshot,
  NetworkStudentProfile,
  VIETNAM_REGIONS,
} from '../types/network';
import { AppState } from '../types/unichoice';
import {
  CONSULTATION_STATUS_META,
  buildStudentAnalysisReport,
  getStudentConsultationStatus,
} from '../utils/studentAnalytics';
import { StudentAnalysisReportView } from './StudentAnalysisReportView';

type SortKey = 'name' | 'overload_desc' | 'confidence_asc' | 'options_desc';

export const CoordinatorProfilesPanel: React.FC<{
  currentUser: AuthUser;
  networkData: NetworkDataSnapshot;
  getStudentAppState: (linkedAccountId: string) => AppState | null;
  onUpdateNetworkData: (next: NetworkDataSnapshot) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  currentUser,
  networkData,
  getStudentAppState,
  onUpdateNetworkData,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [majorFilter, setMajorFilter] = useState('all');
  const [overloadFilter, setOverloadFilter] = useState<'all' | 'stable' | 'watch' | 'moderate' | 'high'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('overload_desc');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [openInAnonymousMode, setOpenInAnonymousMode] = useState(false);
  const [showAnonPicker, setShowAnonPicker] = useState(false);

  const authorizedStudents = useMemo(() => {
    if (currentUser.role === 'coordinator') return networkData.studentProfiles;
    return [];
  }, [currentUser.role, networkData.studentProfiles]);

  const rows = useMemo(() => {
    return authorizedStudents.map((stu) => {
      const appState = getStudentAppState(stu.linkedAccountId);
      const userObj = networkData.users.find((u) => u.id === stu.userId);
      const report = buildStudentAnalysisReport({
        studentProfile: stu,
        studentEmail: userObj?.identifier,
        appState,
        networkData,
        isAnonymous: false,
      });
      const status = getStudentConsultationStatus(stu.userId, networkData);
      return {
        student: stu,
        email: userObj?.identifier,
        appState,
        overloadScore: report.group1.overloadScore,
        overloadLevel: report.group1.overloadLevel,
        overloadLevelLabel: report.group1.overloadLevelLabel,
        confidence: report.group1.currentConfidence,
        optionsCount: report.group4.totalOptions,
        status,
      };
    });
  }, [authorizedStudents, getStudentAppState, networkData]);

  const schools = useMemo(
    () => Array.from(new Set(authorizedStudents.map((s) => s.school))).sort(),
    [authorizedStudents]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (schoolFilter !== 'all' && r.student.school !== schoolFilter) return false;
      if (gradeFilter !== 'all' && r.student.grade !== gradeFilter) return false;
      if (regionFilter !== 'all' && r.student.region !== regionFilter) return false;
      if (majorFilter !== 'all' && !r.student.interestedMajorGroups.includes(majorFilter)) {
        return false;
      }
      if (overloadFilter !== 'all' && r.overloadLevel !== overloadFilter) return false;
      if (q && !r.student.fullName.toLowerCase().includes(q)) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') return a.student.fullName.localeCompare(b.student.fullName, 'vi');
      if (sortBy === 'overload_desc') return b.overloadScore - a.overloadScore;
      if (sortBy === 'confidence_asc') return (a.confidence ?? 99) - (b.confidence ?? 99);
      return b.optionsCount - a.optionsCount;
    });
  }, [rows, search, schoolFilter, gradeFilter, regionFilter, majorFilter, overloadFilter, sortBy]);

  const openDetail = (stu: NetworkStudentProfile, anonymous = false) => {
    setSelectedStudentId(stu.userId);
    setOpenInAnonymousMode(anonymous);
    setShowAnonPicker(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedStudentId) {
    const targetRow = rows.find((r) => r.student.userId === selectedStudentId);
    if (targetRow) {
      return (
        <StudentAnalysisReportView
          currentUser={currentUser}
          studentProfile={targetRow.student}
          studentEmail={targetRow.email}
          appState={targetRow.appState}
          networkData={networkData}
          defaultAnonymous={openInAnonymousMode}
          onUpdateNetworkData={onUpdateNetworkData}
          onBack={() => setSelectedStudentId(null)}
          backLabel="Quay lại danh sách hồ sơ"
          onNotify={onNotify}
        />
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-base font-extrabold text-stone-900">
            <FileBarChart2 className="h-5 w-5 text-orange-600" />
            QUẢN LÝ HỒ SƠ PHÂN TÍCH HỌC SINH ({filteredRows.length})
          </h3>
          <p className="mt-0.5 text-xs text-stone-600">
            Nhấn vào một học sinh để xem đủ 4 nhóm dữ liệu phân tích, phân công cố vấn hoặc xuất báo cáo PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAnonPicker(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-950 px-4 py-2 text-xs font-extrabold text-amber-300 shadow-sm hover:bg-stone-800"
        >
          <EyeOff className="h-4 w-4" />
          XUẤT BÁO CÁO MẪU ẨN DANH
        </button>
      </div>

      {/* Bộ lọc & Sắp xếp */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm theo tên học sinh..."
            className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-xs focus:border-orange-600 focus:outline-none"
          />
        </div>

        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả trường THPT</option>
          {schools.map((sc) => (
            <option key={sc} value={sc}>{sc}</option>
          ))}
        </select>

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả lớp</option>
          <option value="Lớp 10">Lớp 10</option>
          <option value="Lớp 11">Lớp 11</option>
          <option value="Lớp 12">Lớp 12</option>
        </select>

        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả khu vực</option>
          {VIETNAM_REGIONS.map((rg) => (
            <option key={rg} value={rg}>{rg}</option>
          ))}
        </select>

        <select
          value={majorFilter}
          onChange={(e) => setMajorFilter(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả nhóm ngành</option>
          {MAJOR_GROUPS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select
          value={overloadFilter}
          onChange={(e) => setOverloadFilter(e.target.value as typeof overloadFilter)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Mức độ quá tải: Tất cả</option>
          <option value="high">Quá tải cao</option>
          <option value="moderate">Quá tải vừa</option>
          <option value="watch">Cần theo dõi</option>
          <option value="stable">Ổn định</option>
        </select>

        <div className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-2.5">
          <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-stone-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="w-full bg-transparent py-2 text-xs font-semibold text-stone-800 focus:outline-none"
          >
            <option value="overload_desc">Sắp xếp: Quá tải giảm dần</option>
            <option value="confidence_asc">Sắp xếp: Tự tin thấp nhất</option>
            <option value="options_desc">Sắp xếp: Số nguyện vọng nhiều nhất</option>
            <option value="name">Sắp xếp: Tên A → Z</option>
          </select>
        </div>
      </div>

      {/* Bảng dữ liệu 9 cột */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold uppercase text-stone-600">
                <th className="px-4 py-3">Họ và tên</th>
                <th className="px-3 py-3">Trường THPT</th>
                <th className="px-3 py-3">Lớp</th>
                <th className="px-3 py-3">Khu vực</th>
                <th className="px-3 py-3">Nhóm ngành quan tâm</th>
                <th className="px-3 py-3 text-center">Quá tải</th>
                <th className="px-3 py-3 text-center">Tự tin</th>
                <th className="px-3 py-3 text-center">Nguyện vọng</th>
                <th className="px-4 py-3 text-right">Trạng thái tư vấn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-stone-500">
                    Không tìm thấy học sinh phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const statusMeta = CONSULTATION_STATUS_META[row.status];
                  return (
                    <tr
                      key={row.student.userId}
                      onClick={() => openDetail(row.student, false)}
                      className="cursor-pointer transition-colors hover:bg-amber-50/60"
                    >
                      <td className="px-4 py-3 font-bold text-stone-900">
                        {row.student.fullName}
                      </td>
                      <td className="px-3 py-3 text-stone-700">{row.student.school}</td>
                      <td className="px-3 py-3 text-stone-700">{row.student.grade}</td>
                      <td className="px-3 py-3 text-stone-600">{row.student.region}</td>
                      <td className="max-w-[200px] px-3 py-3 text-stone-700">
                        <div className="line-clamp-2">
                          {row.student.interestedMajorGroups.length > 0
                            ? row.student.interestedMajorGroups.join(', ')
                            : 'Chưa cập nhật'}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center tabular-nums">
                        <div
                          className={`font-extrabold ${
                            row.overloadLevel === 'high'
                              ? 'text-rose-700'
                              : row.overloadLevel === 'moderate'
                              ? 'text-orange-700'
                              : row.overloadLevel === 'watch'
                              ? 'text-amber-700'
                              : 'text-teal-800'
                          }`}
                        >
                          {row.overloadScore}/100
                        </div>
                        <div className="text-[10px] text-stone-500">{row.overloadLevelLabel}</div>
                      </td>
                      <td className="px-3 py-3 text-center font-bold text-stone-900 tabular-nums">
                        {row.confidence !== null ? `${row.confidence}/5` : '—'}
                      </td>
                      <td className="px-3 py-3 text-center font-bold text-stone-900 tabular-nums">
                        {row.optionsCount}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-block whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-bold ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal chọn hồ sơ xuất báo cáo mẫu ẩn danh */}
      {showAnonPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAnonPicker(false);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-amber-400/60 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-stone-950 px-5 py-3.5 text-white">
              <div>
                <h4 className="text-sm font-extrabold text-amber-300">
                  Chọn học sinh để xuất bản mẫu ẩn danh
                </h4>
                <p className="text-[11px] text-stone-300">
                  Bản xuất tự động loại bỏ tên, email, trường học và gắn nhãn KHKT
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAnonPicker(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-800 text-stone-200 hover:bg-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-stone-100 overflow-y-auto p-3">
              {rows.map((r) => (
                <button
                  key={r.student.userId}
                  type="button"
                  onClick={() => openDetail(r.student, true)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-amber-50"
                >
                  <div>
                    <div className="text-sm font-bold text-stone-900">{r.student.fullName}</div>
                    <div className="text-xs text-stone-500">
                      {r.student.school} · {r.student.grade} · Quá tải {r.overloadScore}/100 · {r.optionsCount} NV
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-[11px] font-extrabold text-stone-950">
                    <EyeOff className="h-3.5 w-3.5" />
                    Mở ẩn danh
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
