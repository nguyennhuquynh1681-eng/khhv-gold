import React from 'react';
import { ArrowLeft, Bot } from 'lucide-react';
import { AppState } from '../types/unichoice';
import { VirtualAdvisorRoom } from '../components/VirtualAdvisorRoom';

export const VirtualAdvisorNestedPage: React.FC<{
  accountId: string;
  state: AppState;
  backLabel: string;
  onBack: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({ accountId, state, backLabel, onBack, onNotify }) => {
  return (
    <div className="space-y-5">
      {/* Thanh đầu trang con Phòng tư vấn ảo AI độc lập */}
      <div className="rounded-2xl border border-amber-400/60 bg-stone-950 p-4 text-white shadow-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-stone-900 px-3.5 py-2 text-xs font-extrabold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </button>

          <span className="rounded-lg border border-amber-400/30 bg-stone-900 px-2.5 py-1 text-xs font-bold text-amber-200">
            {state.profile.fullName} · {state.profile.grade} · Kỳ thi 2027
          </span>
        </div>

        <div className="mt-3.5 border-t border-amber-500/20 pt-3.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-400">
            <Bot className="h-4 w-4" />
            TRANG CON · PHÒNG TƯ VẤN ẢO AI ĐỘC LẬP
          </div>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
            Gặp gỡ chuyên gia tư vấn ảo
          </h2>
          <p className="mt-0.5 text-sm text-stone-300">
            Không gian trao đổi riêng với Cố vấn AI đầu ngành — tự động đọc dữ liệu hồ sơ 2027 để
            giải đáp băn khoăn và đưa ra nhận định khách quan nhất.
          </p>
        </div>
      </div>

      <VirtualAdvisorRoom accountId={accountId} state={state} onNotify={onNotify} />
    </div>
  );
};
