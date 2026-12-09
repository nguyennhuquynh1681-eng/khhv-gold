import React, { useEffect, useState } from 'react';
import { Download, Upload, RotateCcw, Trash2, Save, User, Database, ArrowLeftRight } from 'lucide-react';
import { AppState, StudentProfile } from '../types/unichoice';
import { exportJSONReport } from '../utils/storage';

export const SettingsPage: React.FC<{
  state: AppState;
  accountCount: number;
  onOpenAccountSwitch: () => void;
  onSaveProfile: (profile: StudentProfile) => void;
  onImportState: (imported: AppState) => void;
  onRequestResetSample: () => void;
  onRequestClearAll: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  state,
  accountCount,
  onOpenAccountSwitch,
  onSaveProfile,
  onImportState,
  onRequestResetSample,
  onRequestClearAll,
  onNotify,
}) => {
  const [fullName, setFullName] = useState(state.profile.fullName);
  const [studentCode, setStudentCode] = useState(state.profile.studentCode);
  const [grade, setGrade] = useState<StudentProfile['grade']>(state.profile.grade);
  const [school, setSchool] = useState(state.profile.school);
  const [journeyStartDate, setJourneyStartDate] = useState(state.profile.journeyStartDate);
  const [anonymizeInReport, setAnonymizeInReport] = useState(state.profile.anonymizeInReport);

  useEffect(() => {
    setFullName(state.profile.fullName);
    setStudentCode(state.profile.studentCode);
    setGrade(state.profile.grade);
    setSchool(state.profile.school);
    setJourneyStartDate(state.profile.journeyStartDate);
    setAnonymizeInReport(state.profile.anonymizeInReport);
  }, [state.profile]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      fullName: fullName.trim() || 'Học sinh THPT',
      studentCode: studentCode.trim() || 'HS-001',
      grade,
      school: school.trim(),
      journeyStartDate: journeyStartDate || state.profile.journeyStartDate,
      anonymizeInReport,
    });
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const candidate = parsed.duLieuGoc || parsed.rawData || parsed;
        if (!candidate.profile || !Array.isArray(candidate.options) || !Array.isArray(candidate.journals)) {
          throw new Error('Invalid format');
        }
        onImportState(candidate as AppState);
        onNotify('Đã khôi phục dữ liệu từ tệp sao lưu.');
      } catch {
        onNotify('Tệp sao lưu không đúng định dạng.', true);
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 p-5 text-white shadow-md">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
          Mục 5 · Quản lý tài khoản & sao lưu
        </div>
        <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">Cài đặt</h2>
        <p className="mt-0.5 text-sm text-stone-300">Hồ sơ học sinh và sao lưu dữ liệu.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <User className="h-4 w-4 text-orange-600" />
                Hồ sơ học sinh
              </h3>
              <p className="mt-0.5 text-xs text-stone-500">
                Đang quản lý {accountCount} tài khoản trên thiết bị này
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAccountSwitch}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-bold text-orange-900 hover:bg-amber-100"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-orange-600" />
              Đổi tài khoản
            </button>
          </div>
          <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Họ và tên</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Mã định danh</label>
              <input
                type="text"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Khối lớp</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as StudentProfile['grade'])}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                <option value="Lớp 10">Lớp 10</option>
                <option value="Lớp 11">Lớp 11</option>
                <option value="Lớp 12">Lớp 12</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Trường THPT</label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ngày bắt đầu</label>
              <input
                type="date"
                value={journeyStartDate}
                onChange={(e) => setJourneyStartDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={anonymizeInReport}
                  onChange={(e) => setAnonymizeInReport(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-orange-600"
                />
                <span>Ẩn họ tên và trường trên Báo cáo nghiên cứu</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
              >
                <Save className="h-4 w-4" />
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-stone-900">
            <Database className="h-4 w-4 text-amber-600" />
            Sao lưu & Dữ liệu
          </h3>
          <p className="mb-4 text-xs text-stone-600">
            Dữ liệu lưu tự động trên trình duyệt. Bạn có thể xuất tệp hoặc tạo mới bất kỳ lúc nào.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                exportJSONReport(state);
                onNotify('Đã tải bản sao lưu JSON.');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-amber-50"
            >
              <Download className="h-4 w-4 text-orange-600" />
              Xuất sao lưu JSON
            </button>

            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-amber-50">
              <Upload className="h-4 w-4 text-amber-600" />
              <span>Nhập tệp JSON</span>
              <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
            </label>

            <div className="my-2 border-t border-stone-200" />

            <button
              type="button"
              onClick={onRequestResetSample}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-500"
            >
              <RotateCcw className="h-4 w-4" />
              Khôi phục dữ liệu mẫu
            </button>

            <button
              type="button"
              onClick={onRequestClearAll}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Xóa toàn bộ dữ liệu
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
