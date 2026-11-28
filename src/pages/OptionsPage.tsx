import React, { useState } from 'react';
import {
  Plus,
  Search,
  History,
  ArrowLeftRight,
  Pencil,
  Trash2,
  Heart,
  Target,
  ThumbsUp,
  AlertCircle,
  Lightbulb,
  Calendar,
  GraduationCap,
} from 'lucide-react';
import {
  ADMISSION_METHODS,
  AdmissionOption,
  OptionStatus,
  STATUS_META,
} from '../types/unichoice';
import { formatDateVN } from '../utils/storage';

export const OptionsPage: React.FC<{
  options: AdmissionOption[];
  onCreate: () => void;
  onEdit: (option: AdmissionOption) => void;
  onDelete: (option: AdmissionOption) => void;
  onChangeStatus: (option: AdmissionOption) => void;
  onViewHistory: (option: AdmissionOption) => void;
}> = ({ options, onCreate, onEdit, onDelete, onChangeStatus, onViewHistory }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | OptionStatus>('all');
  const [filterMethod, setFilterMethod] = useState('all');

  const q = search.trim().toLowerCase();
  const filtered = options.filter((o) => {
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    if (filterMethod !== 'all' && o.method !== filterMethod) return false;
    if (q && ![o.university, o.major, o.reason, o.pros, o.cons].some((f) => (f || '').toLowerCase().includes(q))) {
      return false;
    }
    return true;
  });

  const counts = {
    all: options.length,
    priority: options.filter((o) => o.status === 'priority').length,
    considering: options.filter((o) => o.status === 'considering').length,
    decided: options.filter((o) => o.status === 'decided').length,
    eliminated: options.filter((o) => o.status === 'eliminated').length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">Danh sách lựa chọn</h2>
          <p className="mt-0.5 text-sm text-stone-600">Quản lý trường, ngành và lịch sử thay đổi trạng thái.</p>
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/25 hover:from-orange-700 hover:to-amber-600"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Thêm phương án
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm trường hoặc ngành..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>

        <select
          value={filterMethod}
          onChange={(e) => setFilterMethod(e.target.value)}
          className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả phương thức</option>
          {ADMISSION_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
        {(
          [
            ['all', `Tất cả (${counts.all})`],
            ['priority', `Ưu tiên (${counts.priority})`],
            ['considering', `Cân nhắc (${counts.considering})`],
            ['decided', `Đã chốt (${counts.decided})`],
            ['eliminated', `Đã loại (${counts.eliminated})`],
          ] as ['all' | OptionStatus, string][]
        ).map(([statusKey, label]) => (
          <button
            key={statusKey}
            type="button"
            onClick={() => setFilterStatus(statusKey)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums transition-colors ${
              filterStatus === statusKey
                ? 'bg-amber-400 text-stone-950 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((opt) => {
            const st = STATUS_META[opt.status];
            const changeCount = Math.max(0, (opt.statusHistory || []).length - 1);
            return (
              <div
                key={opt.id}
                className="flex flex-col justify-between gap-3.5 rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-amber-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-orange-700">{opt.university}</div>
                      <h3 className="mt-0.5 text-lg font-bold text-stone-900">{opt.major}</h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-bold ${st.bgClass} ${st.textClass} ${st.borderClass}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-600 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                      Tổ hợp {opt.combo || 'A01'} · Chuẩn {opt.benchmarkScore ?? 25}/30
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-amber-700" />
                      {opt.method}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-stone-400" />
                      {formatDateVN(opt.startDate)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-5 border-y border-stone-100 py-2 text-xs font-semibold tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-stone-800">
                      <Heart className="h-3.5 w-3.5 text-orange-600" />
                      Yêu thích: <strong>{opt.interest}/5</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-stone-800">
                      <Target className="h-3.5 w-3.5 text-amber-600" />
                      Phù hợp: <strong>{opt.fit}/5</strong>
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-sm text-stone-700">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{opt.reason || '—'}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <ThumbsUp className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                      <span>{opt.pros || '—'}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                      <span>{opt.cons || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeStatus(opt)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-500"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Đổi trạng thái
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewHistory(opt)}
                      title="Xem lịch sử thay đổi"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 tabular-nums hover:bg-stone-50"
                    >
                      <History className="h-3.5 w-3.5" />
                      {changeCount}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(opt)}
                      title="Chỉnh sửa phương án"
                      aria-label="Chỉnh sửa phương án"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(opt)}
                      title="Xóa phương án"
                      aria-label="Xóa phương án"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-stone-600">Không có phương án phù hợp.</p>
          <button
            type="button"
            onClick={onCreate}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" />
            Thêm phương án
          </button>
        </div>
      )}
    </div>
  );
};
