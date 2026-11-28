import React, { useState } from 'react';
import { X, Save, Check, UserPlus, Users, Trash2, ArrowLeftRight } from 'lucide-react';
import {
  ADMISSION_COMBOS,
  ADMISSION_METHODS,
  AdmissionOption,
  JournalEntry,
  OptionStatus,
  SCALE_LABELS,
  STATUS_META,
  STRENGTH_OPTIONS,
  StudentAccount,
  StudentProfile,
} from '../types/unichoice';
import { formatDateVN, todayISO } from '../utils/storage';

const ScaleInput: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  tone?: 'amber' | 'orange';
}> = ({ label, value, onChange, tone = 'amber' }) => {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-stone-800">{label}</label>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          const activeClass =
            tone === 'orange'
              ? 'border-orange-600 bg-orange-600 text-white'
              : 'border-amber-500 bg-amber-400 text-stone-950';
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`min-h-[48px] rounded-lg border px-1.5 py-2 text-center transition-colors ${
                active
                  ? `${activeClass} font-bold shadow-sm`
                  : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300 hover:bg-amber-50/60'
              }`}
            >
              <span className="block text-sm font-bold tabular-nums">{num}</span>
              <span className="mt-0.5 block text-[11px] leading-tight">{SCALE_LABELS[num]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const JournalModal: React.FC<{
  initial?: JournalEntry | null;
  options: AdmissionOption[];
  onClose: () => void;
  onSave: (entry: JournalEntry) => void;
}> = ({ initial, options, onClose, onSave }) => {
  const [date, setDate] = useState(initial?.date || todayISO());
  const [durationMinutes, setDurationMinutes] = useState(initial?.durationMinutes ?? 30);
  const [title, setTitle] = useState(initial?.title || '');
  const [optionName, setOptionName] = useState(initial?.optionName || '');
  const [method, setMethod] = useState(initial?.method || ADMISSION_METHODS[0]);
  const [interestReason, setInterestReason] = useState(initial?.interestReason || '');
  const [hesitationFactors, setHesitationFactors] = useState(initial?.hesitationFactors || '');
  const [decisionReason, setDecisionReason] = useState(initial?.decisionReason || '');
  const [changeFactors, setChangeFactors] = useState(initial?.changeFactors || '');
  const [confidence, setConfidence] = useState(initial?.confidence || 3);
  const [confusion, setConfusion] = useState(initial?.confusion || 3);
  const [notes, setNotes] = useState(initial?.notes || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !title.trim() || !optionName.trim()) {
      setError('Vui lòng nhập Ngày, Tiêu đề và Trường/ngành cân nhắc.');
      return;
    }
    onSave({
      id: initial ? initial.id : `jrn-${Date.now()}`,
      date,
      title: title.trim(),
      optionName: optionName.trim(),
      method,
      interestReason: interestReason.trim(),
      hesitationFactors: hesitationFactors.trim(),
      decisionReason: decisionReason.trim(),
      changeFactors: changeFactors.trim(),
      confidence,
      confusion,
      durationMinutes: Math.max(0, Number(durationMinutes) || 0),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-amber-50/70 px-5 py-4">
          <h3 className="text-lg font-bold text-stone-900">
            {initial ? 'Sửa nhật ký' : 'Nhật ký mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
            {error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800 sm:col-span-2">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ngày ghi *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Thời gian suy nghĩ (phút)</label>
              <input
                type="number"
                min={0}
                max={600}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Tiêu đề *</label>
              <input
                type="text"
                placeholder="Ví dụ: Cân nhắc lại ngành CNTT và Kinh tế số"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Trường / ngành cân nhắc *</label>
              <input
                type="text"
                list="option-suggest-list"
                placeholder="Nhập hoặc chọn"
                value={optionName}
                onChange={(e) => setOptionName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
              <datalist id="option-suggest-list">
                {options.map((o) => (
                  <option key={o.id} value={`${o.major} – ${o.university}`} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Phương thức xét tuyển</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {ADMISSION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Lý do quan tâm</label>
              <textarea
                rows={2}
                value={interestReason}
                onChange={(e) => setInterestReason(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Yếu tố gây phân vân</label>
              <textarea
                rows={2}
                value={hesitationFactors}
                onChange={(e) => setHesitationFactors(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Lý do chọn / loại bỏ</label>
              <textarea
                rows={2}
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Yếu tố đổi quyết định</label>
              <textarea
                rows={2}
                value={changeFactors}
                onChange={(e) => setChangeFactors(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <ScaleInput label="Mức độ tự tin (1–5)" value={confidence} onChange={setConfidence} tone="amber" />
            </div>

            <div className="sm:col-span-2">
              <ScaleInput label="Mức độ phân vân (1–5)" value={confusion} onChange={setConfusion} tone="orange" />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ghi chú cá nhân</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const OptionModal: React.FC<{
  initial?: AdmissionOption | null;
  onClose: () => void;
  onSave: (option: AdmissionOption, isNew: boolean) => void;
}> = ({ initial, onClose, onSave }) => {
  const [university, setUniversity] = useState(initial?.university || '');
  const [major, setMajor] = useState(initial?.major || '');
  const [method, setMethod] = useState(initial?.method || ADMISSION_METHODS[0]);
  const [combo, setCombo] = useState(initial?.combo || ADMISSION_COMBOS[1].code);
  const [benchmarkScore, setBenchmarkScore] = useState(initial?.benchmarkScore ?? 25.5);
  const [strengthTags, setStrengthTags] = useState<string[]>(initial?.strengthTags || []);
  const [startDate, setStartDate] = useState(initial?.startDate || todayISO());
  const [status, setStatus] = useState<OptionStatus>(initial?.status || 'considering');
  const [reason, setReason] = useState(initial?.reason || '');
  const [pros, setPros] = useState(initial?.pros || '');
  const [cons, setCons] = useState(initial?.cons || '');
  const [interest, setInterest] = useState(initial?.interest || 3);
  const [fit, setFit] = useState(initial?.fit || 3);
  const [error, setError] = useState('');

  const toggleStrengthTag = (tag: string) => {
    setStrengthTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!university.trim() || !major.trim()) {
      setError('Vui lòng nhập Tên trường đại học và Tên ngành học.');
      return;
    }

    if (initial) {
      onSave(
        {
          ...initial,
          university: university.trim(),
          major: major.trim(),
          method,
          combo,
          benchmarkScore: Math.min(30, Math.max(0, Number(benchmarkScore) || 24)),
          strengthTags,
          startDate: startDate || initial.startDate,
          reason: reason.trim(),
          pros: pros.trim(),
          cons: cons.trim(),
          interest,
          fit,
          scores: { ...initial.scores, interest, fit },
        },
        false
      );
    } else {
      const sd = startDate || todayISO();
      onSave(
        {
          id: `opt-${Date.now()}`,
          university: university.trim(),
          major: major.trim(),
          method,
          combo,
          benchmarkScore: Math.min(30, Math.max(0, Number(benchmarkScore) || 24)),
          strengthTags,
          reason: reason.trim(),
          pros: pros.trim(),
          cons: cons.trim(),
          interest,
          fit,
          status,
          startDate: sd,
          decidedDate: status === 'decided' ? todayISO() : '',
          scores: {
            interest,
            fit,
            finance: 3,
            location: 3,
            quality: 3,
            career: 3,
            competition: 3,
            custom: 3,
          },
          compareNote: '',
          statusHistory: [{ date: sd, from: '', to: status, reason: 'Thêm phương án vào danh sách.' }],
        },
        true
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-amber-50/70 px-5 py-4">
          <h3 className="text-lg font-bold text-stone-900">
            {initial ? 'Sửa phương án' : 'Thêm phương án'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
            {error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800 sm:col-span-2">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Trường đại học *</label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ngành học *</label>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Phương thức</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {ADMISSION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Tổ hợp xét tuyển</label>
              <select
                value={combo}
                onChange={(e) => setCombo(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {ADMISSION_COMBOS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">
                Điểm chuẩn tham khảo (thang 30)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={30}
                value={benchmarkScore}
                onChange={(e) => setBenchmarkScore(Number(e.target.value))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ngày bắt đầu</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            {!initial && (
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-stone-800">Trạng thái ban đầu</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OptionStatus)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                >
                  <option value="considering">Đang cân nhắc</option>
                  <option value="priority">Ưu tiên</option>
                  <option value="decided">Đã quyết định</option>
                  <option value="eliminated">Đã loại bỏ</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">
                Nhóm sở trường phù hợp với ngành
              </label>
              <div className="flex flex-wrap gap-1.5">
                {STRENGTH_OPTIONS.map((tag) => {
                  const active = strengthTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleStrengthTag(tag)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-amber-500 bg-amber-400 font-bold text-stone-950'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-amber-50'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Lý do quan tâm</label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ưu điểm</label>
              <textarea
                rows={2}
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Hạn chế</label>
              <textarea
                rows={2}
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <ScaleInput label="Yêu thích (1–5)" value={interest} onChange={setInterest} tone="amber" />
            </div>

            <div className="sm:col-span-2">
              <ScaleInput label="Phù hợp năng lực (1–5)" value={fit} onChange={setFit} tone="orange" />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const StatusChangeModal: React.FC<{
  option: AdmissionOption;
  onClose: () => void;
  onConfirm: (toStatus: OptionStatus, date: string, reason: string) => void;
}> = ({ option, onClose, onConfirm }) => {
  const [toStatus, setToStatus] = useState<OptionStatus>(option.status);
  const [date, setDate] = useState(todayISO());
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (toStatus === option.status) {
      setError('Vui lòng chọn trạng thái mới khác hiện tại.');
      return;
    }
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do thay đổi trạng thái.');
      return;
    }
    onConfirm(toStatus, date || todayISO(), reason.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-amber-50/70 px-5 py-4">
          <h3 className="text-base font-bold text-stone-900">Đổi trạng thái</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-sm">
              <div className="font-bold text-stone-900">
                {option.major} · {option.university}
              </div>
              <div className="mt-1 text-stone-700">
                Hiện tại:{' '}
                <span className={`font-semibold ${STATUS_META[option.status].textClass}`}>
                  {STATUS_META[option.status].label}
                </span>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Trạng thái mới</label>
              <select
                value={toStatus}
                onChange={(e) => setToStatus(e.target.value as OptionStatus)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {(Object.keys(STATUS_META) as OptionStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {STATUS_META[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Ngày thay đổi</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">Lý do thay đổi *</label>
              <textarea
                rows={3}
                placeholder="Ghi ngắn gọn nguyên nhân thay đổi..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-stone-950 hover:bg-amber-500"
            >
              <Check className="h-4 w-4" />
              Xác nhận
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const OptionHistoryModal: React.FC<{
  option: AdmissionOption;
  onClose: () => void;
}> = ({ option, onClose }) => {
  const history = [...(option.statusHistory || [])].reverse();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-amber-50/70 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-stone-900">Lịch sử thay đổi</h3>
            <p className="text-xs text-stone-600">
              {option.major} · {option.university}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {history.length ? (
            history.map((item, idx) => (
              <div key={idx} className="border-b border-stone-100 pb-3 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="font-semibold text-stone-900">
                    {item.from ? `${STATUS_META[item.from].label} → ` : 'Bắt đầu: '}
                    <span className={STATUS_META[item.to].textClass}>{STATUS_META[item.to].label}</span>
                  </div>
                  <span className="text-xs text-stone-500 tabular-nums">{formatDateVN(item.date)}</span>
                </div>
                <p className="mt-1 text-sm text-stone-600">{item.reason || '—'}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-stone-500">Chưa có lịch sử.</p>
          )}
        </div>

        <div className="flex justify-end border-t border-stone-200 bg-stone-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  title: string;
  message: string;
  subMessage?: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ title, message, subMessage, confirmLabel, danger = true, onClose, onConfirm }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h3 className="text-base font-bold text-stone-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 text-sm text-stone-700">
          <p>{message}</p>
          {subMessage && <p className="mt-2 text-xs text-stone-500">{subMessage}</p>}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              danger
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-amber-400 text-stone-950 hover:bg-amber-500'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AccountSwitchModal: React.FC<{
  accounts: StudentAccount[];
  activeAccountId: string;
  onClose: () => void;
  onSwitch: (accountId: string) => void;
  onCreate: (
    profile: {
      fullName: string;
      studentCode: string;
      grade: StudentProfile['grade'];
      school: string;
    },
    withSample: boolean
  ) => void;
  onDelete: (accountId: string) => void;
}> = ({ accounts, activeAccountId, onClose, onSwitch, onCreate, onDelete }) => {
  const [creating, setCreating] = useState(false);
  const [fullName, setFullName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [grade, setGrade] = useState<StudentProfile['grade']>('Lớp 12');
  const [school, setSchool] = useState('');
  const [withSample, setWithSample] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Vui lòng nhập họ và tên học sinh.');
      return;
    }
    onCreate(
      {
        fullName: fullName.trim(),
        studentCode: studentCode.trim() || `HS-${String(Math.floor(100 + Math.random() * 900))}`,
        grade,
        school: school.trim() || 'Trường THPT',
      },
      withSample
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-amber-50/80 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-sm">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Thay đổi tài khoản</h3>
              <p className="text-xs text-stone-600">
                Mỗi tài khoản lưu độc lập nhật ký, lựa chọn và bảng điểm học bạ.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-2.5">
            {accounts.map((acc) => {
              const isActive = acc.id === activeAccountId;
              const p = acc.state.profile;
              const initial =
                (p.fullName || 'HS').trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase() || 'H';
              const isConfirmingDelete = confirmDeleteId === acc.id;

              return (
                <div
                  key={acc.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    isActive
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                      : 'border-stone-200 bg-white hover:border-amber-300 hover:bg-amber-50/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                          isActive
                            ? 'bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950'
                            : 'bg-stone-800 text-amber-300'
                        }`}
                      >
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-bold text-stone-900">
                            {p.fullName}
                          </span>
                          {isActive && (
                            <span className="rounded-md bg-orange-600 px-2 py-0.5 text-[11px] font-bold text-white">
                              Đang sử dụng
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-stone-600">
                          {p.grade} · {p.studentCode} · {p.school || 'Trường THPT'}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-medium text-stone-500">
                          <span>{acc.state.journals.length} nhật ký</span>
                          <span>·</span>
                          <span>{acc.state.options.length} phương án</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => onSwitch(acc.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-stone-800"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Chuyển sang
                        </button>
                      )}

                      {!isActive && accounts.length > 1 && !isConfirmingDelete && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(acc.id)}
                          aria-label={`Xóa tài khoản ${p.fullName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isConfirmingDelete && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs">
                      <span className="font-medium text-rose-800">
                        Xóa tài khoản & toàn bộ nhật ký của "{p.fullName}"?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-stone-300 bg-white px-2.5 py-1 font-semibold text-stone-700 hover:bg-stone-100"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDelete(acc.id);
                          }}
                          className="rounded-md bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                        >
                          Xác nhận xóa
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!creating ? (
            <button
              type="button"
              onClick={() => {
                setCreating(true);
                setError('');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50/50 px-4 py-3 text-sm font-bold text-orange-800 hover:bg-amber-50"
            >
              <UserPlus className="h-4 w-4" />
              Tạo tài khoản học sinh mới
            </button>
          ) : (
            <form
              onSubmit={handleCreateSubmit}
              className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/40 p-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                  <UserPlus className="h-4 w-4 text-orange-600" />
                  Thông tin tài khoản mới
                </h4>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Thu gọn
                </button>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Họ và tên <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Lê Thảo Vy"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Mã định danh
                  </label>
                  <input
                    type="text"
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="Ví dụ: HS-12A2-019"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">Khối lớp</label>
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

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Trường THPT
                  </label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="Ví dụ: Trường THPT Nguyễn Thị Minh Khai"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setWithSample(false)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    !withSample
                      ? 'border-orange-600 bg-orange-50 font-bold text-orange-950'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-amber-300'
                  }`}
                >
                  Tạo tài khoản trống
                  <span className="mt-0.5 block font-normal text-stone-500">
                    Tự nhập nhật ký & điểm từ đầu
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setWithSample(true)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    withSample
                      ? 'border-orange-600 bg-orange-50 font-bold text-orange-950'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-amber-300'
                  }`}
                >
                  Kèm dữ liệu mẫu
                  <span className="mt-0.5 block font-normal text-stone-500">
                    Có sẵn ví dụ để tham khảo nhanh
                  </span>
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-amber-600 hover:to-orange-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Tạo & Chuyển tài khoản
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="flex justify-end border-t border-stone-200 bg-stone-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
