/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Activity,
  Settings,
  Menu,
  X,
  Compass,
  ArrowLeftRight,
  GraduationCap,
  ClipboardCheck,
  UserCheck,
  Bot,
  ChevronRight,
  Pin,
  PinOff,
} from 'lucide-react';
import {
  AcademicProfile,
  AccountStore,
  AdmissionOption,
  AppState,
  BehavioralTestResult,
  JournalEntry,
  MOET_ADMISSION_METHODS,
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
import { ProfilePage } from './pages/ProfilePage';
import { MethodsPage } from './pages/MethodsPage';
import { BehaviorPage } from './pages/BehaviorPage';
import { BehaviorTestPage } from './pages/BehaviorTestPage';
import { SettingsPage } from './pages/SettingsPage';
import { DeepAnalysisNestedPage } from './pages/DeepAnalysisNestedPage';
import { VirtualAdvisorNestedPage } from './pages/VirtualAdvisorNestedPage';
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
  { id: 'test', label: 'Test hành vi', icon: ClipboardCheck },
  { id: 'profile', label: 'Hồ sơ', icon: UserCheck },
  { id: 'methods', label: 'Phương thức & Nhật ký', icon: GraduationCap },
  { id: 'behavior', label: 'Đánh giá & Báo cáo', icon: Activity },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export default function App() {
  const [accountStore, setAccountStore] = useState<AccountStore>(() => loadAccountStore());
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [page, setPage] = useState<PageId>('test');
  const [methodsTab, setMethodsTab] = useState<'methods' | 'journal'>('methods');
  const [behaviorTab, setBehaviorTab] = useState<'assessment' | 'report'>('assessment');
  const [nestedView, setNestedView] = useState<'strategy' | 'advisor' | null>(null);
  const [advisorReturnView, setAdvisorReturnView] = useState<'main' | 'strategy'>('main');
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [sidebarEdgeOpen, setSidebarEdgeOpen] = useState(false);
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

  const [journalModal, setJournalModal] = useState<{
    open: boolean;
    entry: JournalEntry | null;
    defaultMethod?: string;
  }>({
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
    type: 'journal' | 'option' | 'status' | 'profile' | 'method' | 'test',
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
    notify('Đã lưu nhật ký và cập nhật chỉ số quá tải.');
  };

  const handleSaveOption = (option: AdmissionOption, isNew: boolean) => {
    setState((prev) => {
      const nextOptions = isNew
        ? [option, ...prev.options]
        : prev.options.map((o) => (o.id === option.id ? option : o));
      const actText = isNew
        ? `Thêm phương án: ${option.major} – ${option.university}`
        : `Cập nhật phương án: ${option.major} – ${option.university}`;
      return {
        ...prev,
        options: nextOptions,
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

  const handleToggleMethod = (code: string) => {
    const methodInfo = MOET_ADMISSION_METHODS.find((m) => m.code === code);
    setState((prev) => {
      const current = prev.interestedMethodCodes || [];
      const exists = current.includes(code);
      const next = exists ? current.filter((c) => c !== code) : [...current, code];
      const actText = exists
        ? `Bỏ quan tâm phương thức Mã ${code}${methodInfo ? ` (${methodInfo.shortName})` : ''}`
        : `Chọn quan tâm phương thức Mã ${code}${methodInfo ? ` (${methodInfo.shortName})` : ''}`;
      return {
        ...prev,
        interestedMethodCodes: next,
        activities: pushActivity(prev, 'method', actText),
      };
    });
  };

  const handleAddCustomMethod = (label: string) => {
    const cleaned = label.trim();
    if (!cleaned) return;
    const exists = (state.customAdmissionMethods || []).some(
      (m) => m.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      notify('Phương thức này đã có trong danh sách của bạn.');
      return;
    }
    setState((prev) => ({
      ...prev,
      customAdmissionMethods: [...(prev.customAdmissionMethods || []), cleaned],
      activities: pushActivity(prev, 'method', `Thêm phương thức tự nhập: "${cleaned}"`),
    }));
    notify('Đã bổ sung phương thức xét tuyển tự nhập.');
  };

  const handleRemoveCustomMethod = (label: string) => {
    setState((prev) => ({
      ...prev,
      customAdmissionMethods: (prev.customAdmissionMethods || []).filter((m) => m !== label),
      activities: pushActivity(prev, 'method', `Xóa phương thức tự nhập: "${label}"`),
    }));
    notify('Đã xóa phương thức tự nhập.');
  };

  const handleSaveTestResult = (result: BehavioralTestResult) => {
    setState((prev) => ({
      ...prev,
      testResults: [result, ...(prev.testResults || [])],
      activities: pushActivity(
        prev,
        'test',
        `Hoàn thành Test hành vi: ${result.percentage}% (${result.levelLabel})`
      ),
    }));
    notify('Đã lưu đáp án Test hành vi. Mời bạn điền Hồ sơ cá nhân.');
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
    setNestedView(null);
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
    setNestedView(null);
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
    setNestedView(null);
    if (next === 'journal') {
      setPage('methods');
      setMethodsTab('journal');
    } else if (next === 'methods') {
      setPage('methods');
      setMethodsTab('methods');
    } else if (next === 'report') {
      setPage('behavior');
      setBehaviorTab('report');
    } else if (next === 'behavior') {
      setPage('behavior');
      setBehaviorTab('assessment');
    } else {
      setPage(next);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdvisorNestedPage = (from: 'main' | 'strategy') => {
    setAdvisorReturnView(from);
    setNestedView('advisor');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentPageLabel =
    NAV_ITEMS.find((item) => item.id === page)?.label || 'Đánh giá & Báo cáo';
  const advisorBackLabel =
    advisorReturnView === 'strategy'
      ? 'Quay lại Chiến lược xét tuyển'
      : `Quay lại ${currentPageLabel}`;

  const initials =
    (state.profile.fullName || 'HS').trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase() || 'H';

  const isDesktopSidebarVisible = sidebarPinned || sidebarEdgeOpen;

  return (
    <div className="flex min-h-screen bg-[#faf7f0] text-stone-950">
      {/* Thanh trên trên điện thoại (doanh nghiệp cam vàng - than chì) */}
      <header className="no-print fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-amber-500/30 bg-stone-950/95 px-4 text-white backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-stone-950 shadow-sm">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-white">
            An Tâm Tuyển Sinh
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            aria-label="Thay đổi tài khoản"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-stone-900 px-2.5 py-1.5 text-xs font-bold text-amber-300"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-[11px] font-extrabold text-stone-950">
              {initials}
            </span>
            <ArrowLeftRight className="h-3.5 w-3.5 text-amber-400" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Mở trình đơn"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-stone-900 text-amber-300"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-stone-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Vùng cảm biến mép trái trên máy tính: đưa chuột lại gần mép để thanh công cụ tự trượt ra */}
      {!isDesktopSidebarVisible && (
        <>
          <div
            onMouseEnter={() => setSidebarEdgeOpen(true)}
            className="no-print fixed bottom-0 left-0 top-0 z-30 hidden w-5 lg:block"
            aria-hidden="true"
          />
          <button
            type="button"
            onMouseEnter={() => setSidebarEdgeOpen(true)}
            onClick={() => setSidebarEdgeOpen(true)}
            title="Đưa chuột vào mép trái để mở thanh công cụ"
            aria-label="Mở thanh công cụ"
            className="no-print fixed left-0 top-1/2 z-30 hidden -translate-y-1/2 items-center gap-1 rounded-r-xl border border-l-0 border-amber-400/80 bg-stone-950/92 px-1.5 py-3 text-amber-400 shadow-lg backdrop-blur-md transition-all hover:bg-stone-900 hover:pr-2.5 lg:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Thanh điều hướng bên trái (phong cách doanh nghiệp cam vàng - than chì, thụt ra thụt vào khi đưa chuột) */}
      <aside
        onMouseLeave={() => {
          if (!sidebarPinned) setSidebarEdgeOpen(false);
        }}
        className={`no-print fixed bottom-0 left-0 top-0 z-40 flex w-[268px] flex-col border-r border-amber-500/30 bg-stone-950/95 text-stone-100 shadow-2xl backdrop-blur-md transition-transform duration-200 ${
          isDesktopSidebarVisible ? 'lg:translate-x-0' : 'lg:-translate-x-full'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 px-4 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-stone-950 shadow-md shadow-amber-500/25">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold tracking-tight text-white">
                An Tâm Tuyển Sinh
              </h1>
              <p className="truncate text-[11px] font-semibold text-amber-400">
                Kỳ thi 2027 · Chống quá tải
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !sidebarPinned;
              setSidebarPinned(next);
              setSidebarEdgeOpen(next);
            }}
            title={
              sidebarPinned
                ? 'Bỏ ghim (tự động ẩn vào mép trái khi rời chuột)'
                : 'Ghim cố định thanh công cụ'
            }
            aria-label={sidebarPinned ? 'Bỏ ghim thanh công cụ' : 'Ghim thanh công cụ'}
            className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors lg:inline-flex ${
              sidebarPinned
                ? 'border-amber-400 bg-amber-400 text-stone-950'
                : 'border-amber-500/30 bg-stone-900 text-amber-300 hover:border-amber-400 hover:bg-stone-800'
            }`}
          >
            {sidebarPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              nestedView === 'strategy'
                ? item.id === 'behavior'
                : nestedView === 'advisor'
                ? advisorReturnView === 'strategy'
                  ? item.id === 'behavior'
                  : page === item.id
                : page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchPage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 font-extrabold text-stone-950 shadow-md shadow-amber-500/25'
                    : 'border border-transparent font-semibold text-stone-300 hover:border-amber-500/25 hover:bg-stone-900 hover:text-amber-300'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-stone-950' : 'text-amber-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-amber-500/20 bg-stone-900/80 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-sm font-extrabold text-stone-950 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-white">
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
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-stone-950 px-3 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Thay đổi tài khoản ({accountStore.accounts.length})
          </button>
        </div>
      </aside>

      {/* Lối tắt Trợ lý ảo AI gọn gàng ở góc phải màn hình */}
      {nestedView !== 'advisor' && (
        <button
          type="button"
          onClick={() => openAdvisorNestedPage(nestedView === 'strategy' ? 'strategy' : 'main')}
          className="no-print group fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-xl border border-amber-400 bg-stone-950/95 px-3 py-1.5 text-xs font-extrabold text-amber-300 shadow-[0_8px_22px_-4px_rgba(245,158,11,0.45)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-stone-900"
          title="Mở nhanh Phòng tư vấn ảo AI"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950">
            <Bot className="h-3.5 w-3.5" />
          </span>
          <span>Trợ lý AI</span>
        </button>
      )}

      {/* Vùng nội dung chính */}
      <main
        className={`print-full min-w-0 flex-1 px-4 pb-24 pt-20 transition-[margin,padding] duration-200 sm:px-6 lg:px-8 lg:pt-7 ${
          sidebarPinned ? 'lg:ml-[268px]' : 'lg:ml-0 lg:pl-10'
        }`}
      >
        <div className="mx-auto max-w-6xl">
          {nestedView === 'strategy' ? (
            <DeepAnalysisNestedPage
              accountId={activeAccount.id}
              state={state}
              onBack={() => {
                setNestedView(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onApplyRecommendedMethods={(codes) => {
                setState((prev) => ({
                  ...prev,
                  interestedMethodCodes: codes,
                  activities: pushActivity(
                    prev,
                    'method',
                    `Áp dụng phương án xét tuyển đề xuất năm 2027 (${codes.length} phương thức)`
                  ),
                }));
              }}
              onAddCustomMethod={handleAddCustomMethod}
              onRemoveCustomMethod={handleRemoveCustomMethod}
              onNotify={notify}
            />
          ) : nestedView === 'advisor' ? (
            <VirtualAdvisorNestedPage
              accountId={activeAccount.id}
              state={state}
              backLabel={advisorBackLabel}
              onBack={() => {
                setNestedView(advisorReturnView === 'strategy' ? 'strategy' : null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNotify={notify}
            />
          ) : (
            <>
              {page === 'test' && (
                <BehaviorTestPage
                  testResults={state.testResults || []}
                  onSaveResult={handleSaveTestResult}
                  onNavigate={switchPage}
                />
              )}

              {page === 'profile' && (
                <ProfilePage
                  studentProfile={state.profile}
                  academicProfile={state.academicProfile}
                  onUpdateAcademicProfile={handleUpdateAcademicProfile}
                  onCompleteProfile={() => {
                    setState((prev) => ({
                      ...prev,
                      activities: pushActivity(
                        prev,
                        'profile',
                        'Hoàn thành cập nhật Hồ sơ năng lực, chứng chỉ & định hướng'
                      ),
                    }));
                    notify('Đã lưu Hồ sơ. Chuyển sang bước Phương thức & Nhật ký.');
                    switchPage('methods');
                  }}
                  onNavigate={switchPage}
                />
              )}

              {page === 'methods' && (
                <MethodsPage
                  activeTab={methodsTab}
                  onTabChange={setMethodsTab}
                  interestedMethodCodes={state.interestedMethodCodes || []}
                  customAdmissionMethods={state.customAdmissionMethods || []}
                  onToggleMethod={handleToggleMethod}
                  onAddCustomMethod={handleAddCustomMethod}
                  onRemoveCustomMethod={handleRemoveCustomMethod}
                  journals={state.journals}
                  onCreateJournal={(defaultMethod) =>
                    setJournalModal({ open: true, entry: null, defaultMethod })
                  }
                  onEditJournal={(entry) => setJournalModal({ open: true, entry })}
                  onDeleteJournal={(entry) =>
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
                  onNavigate={switchPage}
                />
              )}

              {page === 'behavior' && (
                <BehaviorPage
                  state={state}
                  activeTab={behaviorTab}
                  onTabChange={setBehaviorTab}
                  onUpdateOptionStartDate={handleUpdateOptionStartDate}
                  onNavigate={switchPage}
                  onOpenDeepAnalysis={(tab) => {
                    if (tab === 'advisor') {
                      openAdvisorNestedPage('main');
                    } else {
                      setNestedView('strategy');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  onNotify={notify}
                />
              )}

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
                      message: 'Xóa hết nhật ký và hồ sơ để ghi mới từ đầu?',
                      subMessage: 'Hãy xuất sao lưu JSON trước nếu cần giữ lại.',
                      confirmLabel: 'Xóa toàn bộ',
                      onConfirm: () => {
                        setState((prev) => ({
                          ...createEmptyAccountState({
                            ...prev.profile,
                            journeyStartDate: todayISO(),
                          }),
                          activities: [],
                        }));
                        setConfirmState(null);
                        notify('Đã làm mới toàn bộ dữ liệu.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Các hộp thoại chức năng */}
      {journalModal.open && (
        <JournalModal
          initial={journalModal.entry}
          defaultMethod={journalModal.defaultMethod}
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
      <div className="no-print fixed bottom-16 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold shadow-lg ${
              t.isError
                ? 'border-rose-300 bg-rose-700 text-white'
                : 'border-amber-400/70 bg-stone-950 text-amber-300'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
