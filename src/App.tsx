/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ListChecks,
  BarChart3,
  Activity,
  FileText,
  Settings,
  Menu,
  X,
  Compass,
  ArrowLeftRight,
} from 'lucide-react';
import {
  AcademicProfile,
  AccountStore,
  AdmissionOption,
  AppState,
  CriteriaKey,
  JournalEntry,
  OptionStatus,
  PageId,
  STATUS_META,
  StudentProfile,
} from './types/unichoice';
import {
  createDefaultData,
  createEmptyAccountState,
  loadAccountStore,
  normalizeAppState,
  nowTimestamp,
  saveAccountStore,
  todayISO,
} from './utils/storage';
import { OverviewPage } from './pages/OverviewPage';
import { JournalPage } from './pages/JournalPage';
import { OptionsPage } from './pages/OptionsPage';
import { ComparePage } from './pages/ComparePage';
import { BehaviorPage } from './pages/BehaviorPage';
import { ReportPage } from './pages/ReportPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  AccountSwitchModal,
  ConfirmModal,
  JournalModal,
  OptionHistoryModal,
  OptionModal,
  StatusChangeModal,
} from './components/Modals';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'journal', label: 'Nhật ký quyết định', icon: BookOpen },
  { id: 'options', label: 'Danh sách lựa chọn', icon: ListChecks },
  { id: 'compare', label: 'Phân tích ưu – nhược điểm', icon: BarChart3 },
  { id: 'behavior', label: 'Theo dõi hành vi', icon: Activity },
  { id: 'report', label: 'Báo cáo nghiên cứu', icon: FileText },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export default function App() {
  const [accountStore, setAccountStore] = useState<AccountStore>(() => loadAccountStore());
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [page, setPage] = useState<PageId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeAccount =
    accountStore.accounts.find((a) => a.id === accountStore.activeAccountId) ||
    accountStore.accounts[0];
  const state = activeAccount.state;

  const setState = (updater: AppState | ((prev: AppState) => AppState)) => {
    setAccountStore((prevStore) => {
      const targetId = prevStore.activeAccountId;
      return {
        ...prevStore,
        accounts: prevStore.accounts.map((acc) => {
          if (acc.id !== targetId) return acc;
          const nextState =
            typeof updater === 'function'
              ? (updater as (prev: AppState) => AppState)(acc.state)
              : updater;
          return { ...acc, state: nextState };
        }),
      };
    });
  };

  const [journalModal, setJournalModal] = useState<{ open: boolean; entry: JournalEntry | null }>({
    open: false,
    entry: null,
  });
  const [optionModal, setOptionModal] = useState<{ open: boolean; option: AdmissionOption | null }>({
    open: false,
    option: null,
  });
  const [statusModalOption, setStatusModalOption] = useState<AdmissionOption | null>(null);
  const [historyModalOption, setHistoryModalOption] = useState<AdmissionOption | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    subMessage?: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  const [toasts, setToasts] = useState<{ id: number; text: string; isError?: boolean }[]>([]);

  useEffect(() => {
    saveAccountStore(accountStore);
  }, [accountStore]);

  const notify = (text: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const pushActivity = (
    prev: AppState,
    type: 'journal' | 'option' | 'status' | 'profile',
    text: string
  ) => [
    { id: `act-${Date.now()}-${Math.random()}`, time: nowTimestamp(), type, text },
    ...prev.activities.slice(0, 49),
  ];

  const handleSaveJournal = (entry: JournalEntry) => {
    setState((prev) => {
      const exists = prev.journals.some((j) => j.id === entry.id);
      const nextJournals = exists
        ? prev.journals.map((j) => (j.id === entry.id ? entry : j))
        : [...prev.journals, entry];
      const actText = exists
        ? `Chỉnh sửa nhật ký: "${entry.title}"`
        : `Tạo nhật ký mới: "${entry.title}" (Tự tin ${entry.confidence}/5, Phân vân ${entry.confusion}/5)`;
      return {
        ...prev,
        journals: nextJournals,
        activities: pushActivity(prev, 'journal', actText),
      };
    });
    setJournalModal({ open: false, entry: null });
    notify('Đã lưu nhật ký và cập nhật biểu đồ.');
  };

  const handleSaveOption = (option: AdmissionOption, isNew: boolean) => {
    setState((prev) => {
      const nextOptions = isNew
        ? [option, ...prev.options]
        : prev.options.map((o) => (o.id === option.id ? option : o));
      const nextCompareIds =
        isNew && prev.selectedCompareIds.length < 3
          ? [...prev.selectedCompareIds, option.id]
          : prev.selectedCompareIds;
      const actText = isNew
        ? `Thêm phương án: ${option.major} – ${option.university}`
        : `Cập nhật phương án: ${option.major} – ${option.university}`;
      return {
        ...prev,
        options: nextOptions,
        selectedCompareIds: nextCompareIds,
        activities: pushActivity(prev, 'option', actText),
      };
    });
    setOptionModal({ open: false, option: null });
    notify(isNew ? 'Đã thêm phương án mới.' : 'Đã cập nhật phương án.');
  };

  const handleConfirmStatusChange = (
    option: AdmissionOption,
    toStatus: OptionStatus,
    date: string,
    reason: string
  ) => {
    const fromStatus = option.status;
    setState((prev) => {
      const nextOptions = prev.options.map((o) => {
        if (o.id !== option.id) return o;
        return {
          ...o,
          status: toStatus,
          decidedDate: toStatus === 'decided' ? date : fromStatus === 'decided' ? '' : o.decidedDate,
          statusHistory: [...(o.statusHistory || []), { date, from: fromStatus, to: toStatus, reason }],
        };
      });
      return {
        ...prev,
        options: nextOptions,
        activities: pushActivity(
          prev,
          'status',
          `Đổi "${option.major}": ${STATUS_META[fromStatus].label} → ${STATUS_META[toStatus].label}`
        ),
      };
    });
    setStatusModalOption(null);
    notify('Đã ghi nhận thay đổi trạng thái.');
  };

  const handleToggleCompareOption = (id: string) => {
    setState((prev) => {
      const exists = prev.selectedCompareIds.includes(id);
      return {
        ...prev,
        selectedCompareIds: exists
          ? prev.selectedCompareIds.filter((x) => x !== id)
          : [...prev.selectedCompareIds, id],
      };
    });
  };

  const handleUpdateWeight = (key: CriteriaKey, weight: number) => {
    setState((prev) => ({
      ...prev,
      criteriaConfig: {
        ...prev.criteriaConfig,
        weights: { ...prev.criteriaConfig.weights, [key]: weight },
      },
    }));
  };

  const handleUpdateCustomLabel = (label: string) => {
    setState((prev) => ({
      ...prev,
      criteriaConfig: {
        ...prev.criteriaConfig,
        customLabel: label,
      },
    }));
  };

  const handleUpdateOptionScore = (optionId: string, key: CriteriaKey, score: number) => {
    setState((prev) => ({
      ...prev,
      options: prev.options.map((o) => {
        if (o.id !== optionId) return o;
        return {
          ...o,
          interest: key === 'interest' ? score : o.interest,
          fit: key === 'fit' ? score : o.fit,
          scores: { ...o.scores, [key]: score },
        };
      }),
    }));
  };

  const handleUpdateOptionText = (
    optionId: string,
    field: 'pros' | 'cons' | 'compareNote',
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      options: prev.options.map((o) => (o.id === optionId ? { ...o, [field]: value } : o)),
    }));
  };

  const handleUpdateOptionStartDate = (optionId: string, startDate: string) => {
    setState((prev) => ({
      ...prev,
      options: prev.options.map((o) => (o.id === optionId ? { ...o, startDate } : o)),
    }));
    notify('Đã cập nhật ngày bắt đầu.');
  };

  const handleSaveProfile = (profile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile,
      activities: pushActivity(prev, 'profile', 'Cập nhật hồ sơ học sinh'),
    }));
    notify('Đã lưu hồ sơ.');
  };

  const handleUpdateAcademicProfile = (academicProfile: AcademicProfile) => {
    setState((prev) => ({
      ...prev,
      academicProfile,
    }));
  };

  const handleSwitchAccount = (accountId: string) => {
    const target = accountStore.accounts.find((a) => a.id === accountId);
    if (!target) return;
    setAccountStore((prev) => ({ ...prev, activeAccountId: accountId }));
    setAccountModalOpen(false);
    setMobileMenuOpen(false);
    notify(`Đã chuyển sang tài khoản "${target.state.profile.fullName}".`);
  };

  const handleCreateAccount = (
    profile: {
      fullName: string;
      studentCode: string;
      grade: StudentProfile['grade'];
      school: string;
    },
    withSample: boolean
  ) => {
    const baseState = withSample
      ? {
          ...createDefaultData(),
          profile: {
            fullName: profile.fullName,
            studentCode: profile.studentCode,
            grade: profile.grade,
            school: profile.school,
            journeyStartDate: todayISO(),
            anonymizeInReport: false,
          },
        }
      : createEmptyAccountState(profile);

    const newAcc = {
      id: `acc-${Date.now()}`,
      createdAt: todayISO(),
      state: baseState,
    };

    setAccountStore((prev) => ({
      activeAccountId: newAcc.id,
      accounts: [...prev.accounts, newAcc],
    }));
    setAccountModalOpen(false);
    setMobileMenuOpen(false);
    notify(`Đã tạo và chuyển sang tài khoản "${profile.fullName}".`);
  };

  const handleDeleteAccount = (accountId: string) => {
    setAccountStore((prev) => {
      if (prev.accounts.length <= 1 || accountId === prev.activeAccountId) return prev;
      return {
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== accountId),
      };
    });
    notify('Đã xóa tài khoản khỏi thiết bị.');
  };

  const switchPage = (next: PageId) => {
    setPage(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const initials =
    (state.profile.fullName || 'HS').trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase() || 'H';

  return (
    <div className="flex min-h-screen bg-[#fffbf2] text-stone-900">
      {/* Thanh trên trên điện thoại */}
      <header className="no-print fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-stone-800 bg-stone-900 px-4 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">Smart UniChoice</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            aria-label="Thay đổi tài khoản"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-stone-800 px-2.5 py-1.5 text-xs font-bold text-amber-300"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-[11px] text-white">
              {initials}
            </span>
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Mở trình đơn"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-amber-300"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-stone-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Thanh điều hướng bên trái (tương phản cao với nền than ấm + điểm nhấn vàng cam) */}
      <aside
        className={`no-print fixed bottom-0 left-0 top-0 z-40 flex w-[268px] flex-col border-r border-stone-800 bg-stone-900 text-stone-100 transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-stone-800 px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-white">
              Smart UniChoice
            </h1>
            <p className="truncate text-xs text-amber-300/90">Nhật ký ra quyết định</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchPage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 to-orange-400 font-extrabold text-stone-950 shadow-md shadow-amber-500/20'
                    : 'font-medium text-stone-300 hover:bg-stone-800 hover:text-amber-300'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-stone-950' : 'text-amber-400/80'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-stone-800 bg-stone-950/60 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">
                {state.profile.fullName}
              </div>
              <div className="truncate text-xs text-stone-400 tabular-nums">
                {state.profile.grade} · {state.profile.studentCode}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-stone-800/90 px-3 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Thay đổi tài khoản ({accountStore.accounts.length})
          </button>
        </div>
      </aside>

      {/* Vùng nội dung chính */}
      <main className="print-full min-w-0 flex-1 px-4 pb-12 pt-20 sm:px-6 lg:ml-[268px] lg:px-8 lg:pt-7">
        <div className="mx-auto max-w-6xl">
          {page === 'overview' && (
            <OverviewPage
              state={state}
              onNewJournal={() => setJournalModal({ open: true, entry: null })}
              onNewOption={() => setOptionModal({ open: true, option: null })}
              onNavigate={switchPage}
            />
          )}

          {page === 'journal' && (
            <JournalPage
              journals={state.journals}
              onCreate={() => setJournalModal({ open: true, entry: null })}
              onEdit={(entry) => setJournalModal({ open: true, entry })}
              onDelete={(entry) =>
                setConfirmState({
                  title: 'Xóa nhật ký',
                  message: `Bạn có chắc muốn xóa "${entry.title}"?`,
                  subMessage: 'Biểu đồ theo dõi sẽ được cập nhật lại.',
                  confirmLabel: 'Xóa',
                  onConfirm: () => {
                    setState((prev) => ({
                      ...prev,
                      journals: prev.journals.filter((j) => j.id !== entry.id),
                      activities: pushActivity(prev, 'journal', `Xóa nhật ký: "${entry.title}"`),
                    }));
                    setConfirmState(null);
                    notify('Đã xóa nhật ký.');
                  },
                })
              }
            />
          )}

          {page === 'options' && (
            <OptionsPage
              options={state.options}
              onCreate={() => setOptionModal({ open: true, option: null })}
              onEdit={(option) => setOptionModal({ open: true, option })}
              onChangeStatus={(option) => setStatusModalOption(option)}
              onViewHistory={(option) => setHistoryModalOption(option)}
              onDelete={(option) =>
                setConfirmState({
                  title: 'Xóa phương án',
                  message: `Xóa hoàn toàn "${option.major} – ${option.university}"?`,
                  subMessage: 'Gợi ý: Dùng "Đổi trạng thái → Đã loại bỏ" để giữ lại lịch sử.',
                  confirmLabel: 'Xóa hẳn',
                  onConfirm: () => {
                    setState((prev) => ({
                      ...prev,
                      options: prev.options.filter((o) => o.id !== option.id),
                      selectedCompareIds: prev.selectedCompareIds.filter((id) => id !== option.id),
                      activities: pushActivity(
                        prev,
                        'option',
                        `Xóa phương án "${option.major} – ${option.university}"`
                      ),
                    }));
                    setConfirmState(null);
                    notify('Đã xóa phương án.');
                  },
                })
              }
            />
          )}

          {page === 'compare' && (
            <ComparePage
              state={state}
              onUpdateAcademicProfile={handleUpdateAcademicProfile}
              onQuickStatusOption={(option, status, reason) =>
                handleConfirmStatusChange(option, status, todayISO(), reason)
              }
              onToggleCompareOption={handleToggleCompareOption}
              onUpdateWeight={handleUpdateWeight}
              onUpdateCustomLabel={handleUpdateCustomLabel}
              onUpdateOptionScore={handleUpdateOptionScore}
              onUpdateOptionText={handleUpdateOptionText}
            />
          )}

          {page === 'behavior' && (
            <BehaviorPage
              state={state}
              onUpdateOptionStartDate={handleUpdateOptionStartDate}
            />
          )}

          {page === 'report' && <ReportPage state={state} onNotify={(msg) => notify(msg)} />}

          {page === 'settings' && (
            <SettingsPage
              state={state}
              accountCount={accountStore.accounts.length}
              onOpenAccountSwitch={() => setAccountModalOpen(true)}
              onSaveProfile={handleSaveProfile}
              onImportState={(imported) => setState(normalizeAppState(imported))}
              onRequestResetSample={() =>
                setConfirmState({
                  title: 'Khôi phục dữ liệu mẫu',
                  message: 'Thay thế dữ liệu hiện tại bằng bộ dữ liệu mẫu?',
                  confirmLabel: 'Khôi phục',
                  danger: false,
                  onConfirm: () => {
                    setState(createDefaultData());
                    setConfirmState(null);
                    notify('Đã khôi phục dữ liệu mẫu.');
                  },
                })
              }
              onRequestClearAll={() =>
                setConfirmState({
                  title: 'Xóa toàn bộ dữ liệu',
                  message: 'Xóa hết nhật ký và phương án để ghi mới từ đầu?',
                  subMessage: 'Hãy xuất sao lưu JSON trước nếu cần giữ lại.',
                  confirmLabel: 'Xóa toàn bộ',
                  onConfirm: () => {
                    setState((prev) => ({
                      profile: { ...prev.profile, journeyStartDate: todayISO() },
                      academicProfile: {
                        scores: {
                          toan: 0,
                          van: 0,
                          anh: 0,
                          ly: 0,
                          hoa: 0,
                          sinh: 0,
                          su: 0,
                          dia: 0,
                          tin: 0,
                        },
                        desiredCombos: [],
                        strengths: [],
                        customStrength: '',
                      },
                      criteriaConfig: createDefaultData().criteriaConfig,
                      options: [],
                      journals: [],
                      activities: [],
                      selectedCompareIds: [],
                    }));
                    setConfirmState(null);
                    notify('Đã làm mới toàn bộ dữ liệu.');
                  },
                })
              }
              onNotify={notify}
            />
          )}
        </div>
      </main>

      {/* Các hộp thoại chức năng */}
      {journalModal.open && (
        <JournalModal
          initial={journalModal.entry}
          options={state.options}
          onClose={() => setJournalModal({ open: false, entry: null })}
          onSave={handleSaveJournal}
        />
      )}

      {optionModal.open && (
        <OptionModal
          initial={optionModal.option}
          onClose={() => setOptionModal({ open: false, option: null })}
          onSave={handleSaveOption}
        />
      )}

      {statusModalOption && (
        <StatusChangeModal
          option={statusModalOption}
          onClose={() => setStatusModalOption(null)}
          onConfirm={(toStatus, date, reason) =>
            handleConfirmStatusChange(statusModalOption, toStatus, date, reason)
          }
        />
      )}

      {historyModalOption && (
        <OptionHistoryModal
          option={historyModalOption}
          onClose={() => setHistoryModalOption(null)}
        />
      )}

      {confirmState && (
        <ConfirmModal
          title={confirmState.title}
          message={confirmState.message}
          subMessage={confirmState.subMessage}
          confirmLabel={confirmState.confirmLabel}
          danger={confirmState.danger}
          onClose={() => setConfirmState(null)}
          onConfirm={confirmState.onConfirm}
        />
      )}

      {accountModalOpen && (
        <AccountSwitchModal
          accounts={accountStore.accounts}
          activeAccountId={accountStore.activeAccountId}
          onClose={() => setAccountModalOpen(false)}
          onSwitch={handleSwitchAccount}
          onCreate={handleCreateAccount}
          onDelete={handleDeleteAccount}
        />
      )}

      {/* Thông báo nổi */}
      <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold shadow-lg ${
              t.isError
                ? 'border-rose-300 bg-rose-700 text-white'
                : 'border-amber-400/50 bg-stone-900 text-amber-300'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
