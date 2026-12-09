import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { AppState } from '../types/unichoice';
import { AdmissionStrategyPanel } from '../components/AdmissionStrategyPanel';

export type DeepAnalysisTab = 'strategy' | 'advisor';

export const DeepAnalysisNestedPage: React.FC<{
  accountId: string;
  state: AppState;
  onBack: () => void;
  onApplyRecommendedMethods: (codes: string[]) => void;
  onAddCustomMethod: (label: string) => void;
  onRemoveCustomMethod: (label: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  accountId,
  state,
  onBack,
  onApplyRecommendedMethods,
  onAddCustomMethod,
  onRemoveCustomMethod,
  onNotify,
}) => {
  return (
    <div className="space-y-5">
      {/* Thanh đầu trang con Chiến lược xét tuyển độc lập */}
      <div className="rounded-2xl border border-amber-400/60 bg-stone-950 p-4 text-white shadow-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-stone-900 px-3.5 py-2 text-xs font-extrabold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Đánh giá & Báo cáo
          </button>

          <span className="rounded-lg border border-amber-400/30 bg-stone-900 px-2.5 py-1 text-xs font-bold text-amber-200">
            {state.profile.fullName} · {state.profile.grade} · Kỳ thi 2027
          </span>
        </div>

        <div className="mt-3.5 border-t border-amber-500/20 pt-3.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-400">
            <Compass className="h-4 w-4" />
            TRANG CON · CHIẾN LƯỢC XÉT TUYỂN CHUYÊN SÂU
          </div>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
            Tham khảo chiến lược xét tuyển năm 2027
          </h2>
          <p className="mt-0.5 text-sm text-stone-300">
            Đề xuất phương án theo quy chế năm 2027, lập Bản cam kết điểm số và tra cứu từng chỉ số
            trong Bản đồ nghề nghiệp.
          </p>
        </div>
      </div>

      <AdmissionStrategyPanel
        accountId={accountId}
        state={state}
        onApplyRecommendedMethods={onApplyRecommendedMethods}
        onAddCustomMethod={onAddCustomMethod}
        onRemoveCustomMethod={onRemoveCustomMethod}
        onNotify={(msg) => onNotify(msg)}
      />
    </div>
  );
};
