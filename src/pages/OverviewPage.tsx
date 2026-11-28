import React, { useState } from 'react';
import {
  Plus,
  ArrowRight,
  Clock,
  Layers,
  Star,
  Archive,
  RefreshCw,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { AppState, PageId, SCALE_LABELS } from '../types/unichoice';
import { computeAnalytics, evaluateOptionRecommendations, formatDateVN } from '../utils/storage';
import { ConfidenceConfusionChart } from '../components/Charts';

const JOURNEY_ILLUSTRATION_URL = '/src/assets/images/hanh_trinh_vang_cam_1795872872495.jpg';

export const OverviewPage: React.FC<{
  state: AppState;
  onNewJournal: () => void;
  onNewOption: () => void;
  onNavigate: (page: PageId) => void;
}> = ({ state, onNewJournal, onNewOption, onNavigate }) => {
  const a = computeAnalytics(state);
  const topRec = evaluateOptionRecommendations(state)[0] || null;
  const [imgError, setImgError] = useState(false);

  const confText = a.currentConfidence
    ? `${a.currentConfidence}/5 · ${SCALE_LABELS[a.currentConfidence]}`
    : 'Chưa có';
  const conuText = a.currentConfusion
    ? `${a.currentConfusion}/5 · ${SCALE_LABELS[a.currentConfusion]}`
    : 'Chưa có';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">Tổng quan</h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Theo dõi nhanh hành trình lựa chọn ngành & trường đại học.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewJournal}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/25 transition-transform hover:-translate-y-0.5 hover:from-orange-700 hover:to-amber-600"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Tạo nhật ký mới
        </button>
      </div>

      {/* Thẻ chào mừng nổi bật kèm minh họa vàng-cam */}
      <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-white to-orange-50/70 shadow-sm lg:grid-cols-[1fr_230px]">
        <div className="flex flex-col justify-between gap-4 p-5">
          <div>
            <div className="text-xs font-bold text-orange-700">
              {state.profile.grade} · {state.profile.school} · Từ {formatDateVN(a.earliestDate)}
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-stone-900">
              Chào {state.profile.fullName} — Hành trình{' '}
              <span className="text-orange-600 tabular-nums">{a.journeyDays} ngày</span>
            </h3>
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-sm text-stone-800 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <BookOpen className="h-4 w-4 text-orange-600" />
                <strong className="font-bold text-stone-950">{a.sortedJournals.length}</strong> nhật ký
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-amber-600" />
                <strong className="font-bold text-stone-950">{a.totalThinkingMinutes}</strong> phút suy ngẫm
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Layers className="h-4 w-4 text-stone-800" />
                <strong className="font-bold text-stone-950">{state.options.length}</strong> phương án
              </span>
            </div>
            {topRec && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-white/90 px-3 py-2 text-xs">
                <Sparkles className="h-4 w-4 shrink-0 text-orange-600" />
                <span className="text-stone-700">
                  Gợi ý phù hợp nhất:{' '}
                  <strong className="text-stone-950">
                    {topRec.option.major} ({topRec.option.combo} · {topRec.comboScore}/30)
                  </strong>{' '}
                  — Độ khớp <strong className="text-orange-700">{topRec.totalMatchScore}/100</strong>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onNewOption}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-stone-950 shadow-sm transition-colors hover:bg-amber-500"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              Thêm lựa chọn
            </button>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-300 bg-white px-4 py-2 text-xs font-bold text-orange-800 transition-colors hover:bg-orange-50"
            >
              Học bạ & Gợi ý
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="hidden items-center justify-center border-l border-amber-200 bg-white p-2.5 lg:flex">
          {!imgError ? (
            <img
              src={JOURNEY_ILLUSTRATION_URL}
              alt="Minh họa hành trình định hướng đại học"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-36 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-36 w-full items-center justify-center rounded-xl bg-amber-100 text-xs font-bold text-amber-900">
              Smart UniChoice
            </div>
          )}
        </div>
      </div>

      {/* 4 chỉ số chính nổi bật */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-white to-orange-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Đang cân nhắc</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-orange-700 tabular-nums">
            {a.consideringCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-stone-600">Gồm cả ưu tiên</div>
        </div>

        <div className="rounded-2xl border border-amber-400 bg-gradient-to-br from-white to-amber-50/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Đang ưu tiên</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-stone-950 shadow-sm">
              <Star className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-amber-700 tabular-nums">
            {a.priorityCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-stone-600">
            {a.decidedCount > 0 ? `Đã chốt: ${a.decidedCount}` : 'Lựa chọn trọng tâm'}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-300 bg-gradient-to-br from-white to-stone-100/80 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Đã loại bỏ</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-800 text-amber-300 shadow-sm">
              <Archive className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-stone-900 tabular-nums">
            {a.eliminatedCount}
          </div>
          <div className="mt-0.5 text-xs font-medium text-stone-600">Vẫn lưu lịch sử</div>
        </div>

        <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-white to-amber-50/60 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Đổi quyết định</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
              <RefreshCw className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-orange-700 tabular-nums">
            {a.totalStatusChanges}
          </div>
          <div className="mt-0.5 text-xs font-medium text-stone-600 tabular-nums">
            Quay lại: {a.returnedFromEliminated} lần
          </div>
        </div>
      </div>

      {/* 3 chỉ số tâm lý & thời gian */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="rounded-2xl border border-teal-300 bg-gradient-to-br from-white to-teal-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Tự tin hiện tại
            </span>
            <span className="font-semibold text-teal-800 tabular-nums">TB: {a.avgConfidence}/5</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-teal-800 tabular-nums">{confText}</div>
        </div>

        <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-white to-orange-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-orange-600" />
              Phân vân hiện tại
            </span>
            <span className="font-semibold text-orange-800 tabular-nums">TB: {a.avgConfusion}/5</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-orange-700 tabular-nums">{conuText}</div>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-white to-amber-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-700" />
              Thời gian đã dành
            </span>
            <span className="font-semibold text-amber-900 tabular-nums">{a.totalThinkingMinutes} phút ghi</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-stone-900 tabular-nums">{a.journeyDays} ngày</div>
        </div>
      </div>

      {/* Biểu đồ & Hoạt động gần đây */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-stone-900">Biểu đồ tự tin & phân vân</h3>
            <span className="text-xs font-medium text-stone-500">Di chuột lên điểm để xem</span>
          </div>
          <ConfidenceConfusionChart journals={a.sortedJournals} height={240} />
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900">Hoạt động gần đây</h3>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="text-xs font-bold text-orange-700 hover:underline"
            >
              Tất cả
            </button>
          </div>

          {state.activities.length ? (
            <div className="divide-y divide-stone-100">
              {state.activities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-sm font-medium leading-snug text-stone-800">{act.text}</div>
                  <div className="mt-0.5 text-xs text-stone-500 tabular-nums">{formatDateVN(act.time)}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-stone-500">Chưa có hoạt động nào.</p>
          )}
        </div>
      </div>
    </div>
  );
};
