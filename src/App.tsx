/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Bell,
  Users,
  BookOpen,
  ShieldCheck,
  LogOut,
  CheckCheck,
  Sparkles,
  FileBarChart2,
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
  AuthUser,
  NetworkDataSnapshot,
  NetworkStudentProfile,
  ROLE_META,
  RecommendationRequest,
} from './types/network';
import {
  createDefaultData,
  createEmptyAccountState,
  loadAccountStore,
  normalizeAppState,
  nowTimestamp,
  saveAccountStore,
  todayISO,
} from './utils/storage';
import {
  getSavedSessionUserId,
  getVisibleHandbookEntries,
  loadNetworkData,
  markAllNotificationsRead,
  resetNetworkDemoData,
  setSavedSessionUserId,
} from './utils/networkStore';
import { ProfilePage } from './pages/ProfilePage';
import { MethodsPage } from './pages/MethodsPage';
import { BehaviorPage } from './pages/BehaviorPage';
import { BehaviorTestPage } from './pages/BehaviorTestPage';
import { SettingsPage } from './pages/SettingsPage';
import { DeepAnalysisNestedPage } from './pages/DeepAnalysisNestedPage';
import { VirtualAdvisorNestedPage } from './pages/VirtualAdvisorNestedPage';
import { AuthModal } from './components/AuthModal';
import { AdvisorNetworkView } from './components/AdvisorNetworkView';
import { HandbookView } from './components/HandbookView';
import { StudentAnalysisReportView } from './components/StudentAnalysisReportView';
import {
  ConfirmModal,
  JournalModal,
  OptionHistoryModal,
  OptionModal,
  StatusChangeModal,
} from './components/Modals';
import {
  fetchAllUserDocs,
  recordTelemetryEvent,
  syncStudentStateToFirestore,
  TelemetryEventType,
} from './services/firestoreSync';

type StudentNavItem = {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string }>;
};

type StaffNavKey = 'network' | 'handbook' | 'settings';

const STUDENT_NAV_ITEMS: StudentNavItem[] = [
  { id: 'test', label: 'Test hành vi', icon: ClipboardCheck },
  { id: 'profile', label: 'Hồ sơ', icon: UserCheck },
  { id: 'methods', label: 'Phương thức & Nhật ký', icon: GraduationCap },
  { id: 'behavior', label: 'Đánh giá & Báo cáo', icon: Activity },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

const ADVISOR_NAV_ITEMS: { id: StaffNavKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'network', label: 'Bảng cố vấn', icon: Users },
  { id: 'handbook', label: 'Sổ tay người trong cuộc', icon: BookOpen },
  { id: 'settings', label: 'Cài đặt tài khoản', icon: Settings },
];

const COORDINATOR_NAV_ITEMS: { id: StaffNavKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'network', label: 'Điều phối mạng lưới', icon: ShieldCheck },
  { id: 'handbook', label: 'Kiểm duyệt & Sổ tay', icon: BookOpen },
  { id: 'settings', label: 'Cài đặt tài khoản', icon: Settings },
];

export default function App() {
  const [accountStore, setAccountStore] = useState<AccountStore>(() => loadAccountStore());
  const [networkData, setNetworkData] = useState<NetworkDataSnapshot>(() => loadNetworkData());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    const data = loadNetworkData();
    const saved = getSavedSessionUserId();
    if (saved === '__LOGGED_OUT__') return null;
    if (saved && data.users.some((u) => u.id === saved)) return saved;
    return data.users.find((u) => u.id === 'user-student-1')?.id || data.users[0]?.id || null;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'switch' | 'login' | 'register'>('switch');
  const [notifOpen, setNotifOpen] = useState(false);

  const [page, setPage] = useState<PageId>('test');
  const [staffPage, setStaffPage] = useState<StaffNavKey>('network');
  const [methodsTab, setMethodsTab] = useState<'methods' | 'journal'>('methods');
  const [behaviorTab, setBehaviorTab] = useState<'assessment' | 'report'>('assessment');
  const [nestedView, setNestedView] = useState<
    'strategy' | 'advisor' | 'network' | 'handbook' | 'analysis' | null
  >(null);
  const [advisorReturnView, setAdvisorReturnView] = useState<'main' | 'strategy'>('main');
  const [handbookMajorFilter, setHandbookMajorFilter] = useState<string>('all');
  const [handbookEntryId, setHandbookEntryId] = useState<string | null>(null);

  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [sidebarEdgeOpen, setSidebarEdgeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentUser: AuthUser | null = useMemo(
    () => (currentUserId ? networkData.users.find((u) => u.id === currentUserId) || null : null),
    [networkData.users, currentUserId]
  );

  const ensureStudentAccountInStore = (stu: NetworkStudentProfile) => {
    setAccountStore((prev) => {
      if (prev.accounts.some((a) => a.id === stu.linkedAccountId)) {
        if (currentUser?.role === 'student' && prev.activeAccountId !== stu.linkedAccountId) {
          return { ...prev, activeAccountId: stu.linkedAccountId };
        }
        return prev;
      }
      const createdState = createEmptyAccountState({
        fullName: stu.fullName,
        studentCode: `HS-${stu.linkedAccountId.slice(-3).toUpperCase()}`,
        grade: stu.grade,
        school: stu.school,
      });
      const nextAccounts = [
        ...prev.accounts,
        { id: stu.linkedAccountId, createdAt: todayISO(), state: createdState },
      ];
      return {
        activeAccountId: currentUser?.role === 'student' ? stu.linkedAccountId : prev.activeAccountId,
        accounts: nextAccounts,
      };
    });
  };

  // Khi học sinh đăng nhập, đồng bộ activeAccountId với linkedAccountId của học sinh đó
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') return;
    const stuProfile = networkData.studentProfiles.find((s) => s.userId === currentUser.id);
    if (!stuProfile) return;
    ensureStudentAccountInStore(stuProfile);
  }, [currentUser?.id, currentUser?.role, networkData.studentProfiles]);

  const activeStudentLinkedAccountId = useMemo(() => {
    if (currentUser?.role === 'student') {
      return (
        networkData.studentProfiles.find((s) => s.userId === currentUser.id)?.linkedAccountId ||
        accountStore.activeAccountId
      );
    }
    return accountStore.activeAccountId;
  }, [currentUser, networkData.studentProfiles, accountStore.activeAccountId]);

  const activeAccount =
    accountStore.accounts.find((a) => a.id === activeStudentLinkedAccountId) ||
    accountStore.accounts.find((a) => a.id === accountStore.activeAccountId) ||
    accountStore.accounts[0];
  const state = activeAccount.state;

  const setState = (updater: AppState | ((prev: AppState) => AppState)) => {
    setAccountStore((prevStore) => {
      const targetId = activeAccount.id;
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
  const academicSyncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveAccountStore(accountStore);
  }, [accountStore]);

  useEffect(() => {
    return () => {
      if (academicSyncTimerRef.current !== null) {
        window.clearTimeout(academicSyncTimerRef.current);
      }
    };
  }, []);

  // Tải đồng bộ người dùng và dữ liệu học sinh từ Cloud Firestore khi khởi động
  useEffect(() => {
    let cancelled = false;
    fetchAllUserDocs()
      .then((remoteDocs) => {
        if (cancelled || remoteDocs.length === 0) return;

        setNetworkData((prev) => {
          const userMap = new Map(prev.users.map((u) => [u.id, u]));
          const stuMap = new Map(prev.studentProfiles.map((s) => [s.userId, s]));
          const advMap = new Map(prev.advisorProfiles.map((a) => [a.userId, a]));

          for (const docItem of remoteDocs) {
            userMap.set(docItem.id, {
              id: docItem.id,
              identifier: docItem.identifier,
              passwordHash: docItem.passwordHash,
              role: docItem.role,
              fullName: docItem.fullName,
              school: docItem.school,
              province: docItem.province,
              region: docItem.region,
              createdAt: docItem.createdAt,
            });
            if (docItem.studentProfile) {
              stuMap.set(docItem.id, docItem.studentProfile);
            }
            if (docItem.advisorProfile) {
              advMap.set(docItem.id, docItem.advisorProfile);
            }
          }

          return {
            ...prev,
            users: Array.from(userMap.values()),
            studentProfiles: Array.from(stuMap.values()),
            advisorProfiles: Array.from(advMap.values()),
          };
        });

        setAccountStore((prev) => {
          const accMap = new Map(prev.accounts.map((a) => [a.id, a]));
          let changed = false;
          for (const docItem of remoteDocs) {
            if (docItem.role !== 'student' || !docItem.appState) continue;
            const linkedId =
              docItem.linkedAccountId || docItem.studentProfile?.linkedAccountId || '';
            if (!linkedId) continue;
            accMap.set(linkedId, {
              id: linkedId,
              createdAt: docItem.createdAt || todayISO(),
              state: normalizeAppState(docItem.appState),
            });
            changed = true;
          }
          if (!changed) return prev;
          return { ...prev, accounts: Array.from(accMap.values()) };
        });
      })
      .catch(() => {
        // Giữ nguyên dữ liệu cục bộ nếu chưa cấu hình Rules hoặc mất mạng
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistStudentToCloud = (
    nextState: AppState,
    event?: { type: TelemetryEventType; summary: string },
    targetUser?: AuthUser | null,
    explicitLinkedId?: string
  ) => {
    const u = targetUser ?? currentUser;
    if (!u || u.role !== 'student') return;
    const stuProf = networkData.studentProfiles.find((s) => s.userId === u.id) || null;
    const linkedId = explicitLinkedId || stuProf?.linkedAccountId || activeAccount.id;
    void syncStudentStateToFirestore({
      user: u,
      linkedAccountId: linkedId,
      studentProfile: stuProf,
      appState: nextState,
    });
    if (event) {
      void recordTelemetryEvent({
        user: u,
        eventType: event.type,
        summary: event.summary,
        state: nextState,
        grade: stuProf?.grade || nextState.profile.grade,
      });
    }
  };

  const notify = (text: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const pushActivity = (
    prev: AppState,
    type: 'journal' | 'option' | 'status' | 'profile' | 'method' | 'test',
    text: string
  ) => [
    { id: `act-${Date.now()}-${Math.random()}`, time: nowTimestamp(), type, text },
    ...prev.activities.slice(0, 49),
  ];

  // Thông báo của user hiện tại
  const userNotifications = useMemo(
    () =>
      currentUser
        ? networkData.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [networkData.notifications, currentUser?.id]
  );
  const unreadNotifCount = userNotifications.filter((n) => !n.read).length;

  // Đề xuất chờ phản hồi cho học sinh
  const pendingProposals = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student') return [];
    return networkData.recommendationRequests.filter(
      (r) => r.studentId === currentUser.id && r.status === 'pending'
    );
  }, [networkData.recommendationRequests, currentUser]);

  // Gợi ý Sổ tay liên quan đến ngành/phương thức học sinh đang quan tâm
  const relatedHandbookEntries = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student') return [];
    const published = getVisibleHandbookEntries(networkData, currentUser);
    const stuProfile = networkData.studentProfiles.find((s) => s.userId === currentUser.id);
    const interests = (stuProfile?.interestedMajorGroups || []).map((x) => x.toLowerCase());
    const optionKeywords = (state.options || []).map((o) => o.major.toLowerCase());

    const scored = published
      .map((entry) => {
        const grpLower = entry.majorGroup.toLowerCase();
        let score = 0;
        if (interests.some((i) => grpLower.includes(i) || i.includes(grpLower))) score += 3;
        if (optionKeywords.some((k) => k && (grpLower.includes(k) || entry.question.toLowerCase().includes(k)))) {
          score += 2;
        }
        return { entry, score };
      })
      .sort((a, b) => b.score - a.score);

    const matched = scored.filter((x) => x.score > 0).map((x) => x.entry);
    return matched.length > 0 ? matched.slice(0, 3) : published.slice(0, 3);
  }, [networkData, currentUser, state.options]);

  const handleSaveJournal = (entry: JournalEntry) => {
    const exists = state.journals.some((j) => j.id === entry.id);
    const nextJournals = exists
      ? state.journals.map((j) => (j.id === entry.id ? entry : j))
      : [...state.journals, entry];
    const actText = exists
      ? `Chỉnh sửa nhật ký: "${entry.title}"`
      : `Tạo nhật ký mới: "${entry.title}" (Tự tin ${entry.confidence}/5, Phân vân ${entry.confusion}/5)`;
    const nextState: AppState = {
      ...state,
      journals: nextJournals,
      activities: pushActivity(state, 'journal', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'journal_saved', summary: actText });
    setJournalModal({ open: false, entry: null });
    notify('Đã lưu nhật ký và cập nhật chỉ số quá tải.');
  };

  const handleSaveOption = (option: AdmissionOption, isNew: boolean) => {
    const nextOptions = isNew
      ? [option, ...state.options]
      : state.options.map((o) => (o.id === option.id ? option : o));
    const actText = isNew
      ? `Thêm phương án: ${option.major} – ${option.university}`
      : `Cập nhật phương án: ${option.major} – ${option.university}`;
    const nextState: AppState = {
      ...state,
      options: nextOptions,
      activities: pushActivity(state, 'option', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'option_saved', summary: actText });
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
    const nextOptions = state.options.map((o) => {
      if (o.id !== option.id) return o;
      return {
        ...o,
        status: toStatus,
        decidedDate: toStatus === 'decided' ? date : fromStatus === 'decided' ? '' : o.decidedDate,
        statusHistory: [...(o.statusHistory || []), { date, from: fromStatus, to: toStatus, reason }],
      };
    });
    const actText = `Đổi "${option.major}": ${STATUS_META[fromStatus].label} → ${STATUS_META[toStatus].label}`;
    const nextState: AppState = {
      ...state,
      options: nextOptions,
      activities: pushActivity(state, 'status', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'option_status_changed', summary: actText });
    setStatusModalOption(null);
    notify('Đã ghi nhận thay đổi trạng thái.');
  };

  const handleToggleMethod = (code: string) => {
    const methodInfo = MOET_ADMISSION_METHODS.find((m) => m.code === code);
    const current = state.interestedMethodCodes || [];
    const exists = current.includes(code);
    const next = exists ? current.filter((c) => c !== code) : [...current, code];
    const actText = exists
      ? `Bỏ quan tâm phương thức Mã ${code}${methodInfo ? ` (${methodInfo.shortName})` : ''}`
      : `Chọn quan tâm phương thức Mã ${code}${methodInfo ? ` (${methodInfo.shortName})` : ''}`;
    const nextState: AppState = {
      ...state,
      interestedMethodCodes: next,
      activities: pushActivity(state, 'method', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'ptxt_changed', summary: actText });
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
    const actText = `Thêm phương thức tự nhập: "${cleaned}"`;
    const nextState: AppState = {
      ...state,
      customAdmissionMethods: [...(state.customAdmissionMethods || []), cleaned],
      activities: pushActivity(state, 'method', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'ptxt_changed', summary: actText });
    notify('Đã bổ sung phương thức xét tuyển tự nhập.');
  };

  const handleRemoveCustomMethod = (label: string) => {
    const actText = `Xóa phương thức tự nhập: "${label}"`;
    const nextState: AppState = {
      ...state,
      customAdmissionMethods: (state.customAdmissionMethods || []).filter((m) => m !== label),
      activities: pushActivity(state, 'method', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'ptxt_changed', summary: actText });
    notify('Đã xóa phương thức tự nhập.');
  };

  const handleSaveTestResult = (result: BehavioralTestResult) => {
    const actText = `Hoàn thành Test hành vi: ${result.percentage}% (${result.levelLabel})`;
    const nextState: AppState = {
      ...state,
      testResults: [result, ...(state.testResults || [])],
      activities: pushActivity(state, 'test', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'behavior_test', summary: actText });
    notify('Đã lưu đáp án Test hành vi. Mời bạn điền Hồ sơ cá nhân.');
  };

  const handleUpdateOptionStartDate = (optionId: string, startDate: string) => {
    const nextState: AppState = {
      ...state,
      options: state.options.map((o) => (o.id === optionId ? { ...o, startDate } : o)),
    };
    setState(nextState);
    persistStudentToCloud(nextState, {
      type: 'option_saved',
      summary: 'Cập nhật ngày bắt đầu theo dõi phương án',
    });
    notify('Đã cập nhật ngày bắt đầu.');
  };

  const handleSaveProfile = (profile: StudentProfile) => {
    const actText = 'Cập nhật hồ sơ học sinh';
    const nextState: AppState = {
      ...state,
      profile,
      activities: pushActivity(state, 'profile', actText),
    };
    setState(nextState);
    persistStudentToCloud(nextState, { type: 'profile_saved', summary: actText });
    notify('Đã lưu hồ sơ.');
  };

  const handleUpdateAcademicProfile = (academicProfile: AcademicProfile) => {
    const nextState: AppState = {
      ...state,
      academicProfile,
    };
    setState(nextState);
    if (academicSyncTimerRef.current !== null) {
      window.clearTimeout(academicSyncTimerRef.current);
    }
    academicSyncTimerRef.current = window.setTimeout(() => {
      persistStudentToCloud(nextState, {
        type: 'profile_saved',
        summary: 'Tự động lưu cập nhật Hồ sơ năng lực / điểm số',
      });
    }, 1200);
  };

  const handleApplyAcceptedProposal = (
    studentLinkedAccountId: string,
    req: RecommendationRequest
  ) => {
    const targetAcc = accountStore.accounts.find((a) => a.id === studentLinkedAccountId);
    const actText = `Chấp nhận đề xuất điều chỉnh nguyện vọng từ cố vấn ${req.advisorName} (${req.proposedOptions.length} nguyện vọng)`;
    if (targetAcc) {
      const nextStudentState: AppState = {
        ...targetAcc.state,
        options: req.proposedOptions.map((o) => ({ ...o })),
        activities: pushActivity(targetAcc.state, 'option', actText),
      };
      persistStudentToCloud(
        nextStudentState,
        { type: 'proposal_accepted', summary: actText },
        currentUser,
        studentLinkedAccountId
      );
    }
    setAccountStore((prevStore) => ({
      ...prevStore,
      accounts: prevStore.accounts.map((acc) => {
        if (acc.id !== studentLinkedAccountId) return acc;
        return {
          ...acc,
          state: {
            ...acc.state,
            options: req.proposedOptions.map((o) => ({ ...o })),
            activities: pushActivity(acc.state, 'option', actText),
          },
        };
      }),
    }));
  };

  const getStudentAppState = (linkedAccountId: string): AppState | null => {
    const found = accountStore.accounts.find((a) => a.id === linkedAccountId);
    return found ? found.state : null;
  };

  const handleAuthenticated = (
    user: AuthUser,
    nextData: NetworkDataSnapshot,
    isNew: boolean,
    remoteAppState?: AppState | null
  ) => {
    setNetworkData(nextData);
    setCurrentUserId(user.id);
    setSavedSessionUserId(user.id);

    if (user.role === 'student') {
      const stu = nextData.studentProfiles.find((s) => s.userId === user.id);
      if (stu) {
        const normalizedRemote = remoteAppState ? normalizeAppState(remoteAppState) : null;
        setAccountStore((prev) => {
          const exists = prev.accounts.some((a) => a.id === stu.linkedAccountId);
          if (exists) {
            return {
              activeAccountId: stu.linkedAccountId,
              accounts: normalizedRemote
                ? prev.accounts.map((a) =>
                    a.id === stu.linkedAccountId ? { ...a, state: normalizedRemote } : a
                  )
                : prev.accounts,
            };
          }
          return {
            activeAccountId: stu.linkedAccountId,
            accounts: [
              ...prev.accounts,
              {
                id: stu.linkedAccountId,
                createdAt: todayISO(),
                state:
                  normalizedRemote ||
                  createEmptyAccountState({
                    fullName: stu.fullName,
                    studentCode: `HS-${stu.linkedAccountId.slice(-3).toUpperCase()}`,
                    grade: stu.grade,
                    school: stu.school,
                  }),
              },
            ],
          };
        });
      }
      setPage('test');
      setNestedView(null);
    } else {
      setStaffPage('network');
      setNestedView(null);
    }

    setAuthModalOpen(false);
    setMobileMenuOpen(false);
    setNotifOpen(false);
    notify(
      isNew
        ? `Đã tạo tài khoản ${ROLE_META[user.role].label}: "${user.fullName}".`
        : `Đã đăng nhập với vai trò ${ROLE_META[user.role].label}: "${user.fullName}".`
    );
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setSavedSessionUserId('__LOGGED_OUT__');
    setAuthInitialMode('login');
    setAuthModalOpen(true);
    setNestedView(null);
    setNotifOpen(false);
    setMobileMenuOpen(false);
    notify('Đã đăng xuất khỏi tài khoản.');
  };

  const handleResetNetworkDemo = () => {
    setConfirmState({
      title: 'Đặt lại dữ liệu mẫu mạng lưới & Sổ tay',
      message: 'Khôi phục toàn bộ tài khoản mẫu, nhóm tư vấn và 15 câu hỏi Sổ tay minh họa?',
      subMessage: 'Thao tác này không xóa dữ liệu học bạ riêng của tài khoản học sinh hiện tại.',
      confirmLabel: 'Đặt lại ngay',
      danger: false,
      onConfirm: () => {
        const fresh = resetNetworkDemoData();
        setNetworkData(fresh);
        setConfirmState(null);
        notify('Đã đặt lại dữ liệu mẫu mạng lưới cố vấn & Sổ tay.');
      },
    });
  };

  const openHandbookView = (majorGroup?: string, entryId?: string) => {
    setHandbookMajorFilter(majorGroup || 'all');
    setHandbookEntryId(entryId || null);
    if (currentUser?.role === 'student') {
      setNestedView('handbook');
    } else {
      setStaffPage('handbook');
      setNestedView(null);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNetworkView = () => {
    if (currentUser?.role === 'student') {
      setNestedView('network');
    } else {
      setStaffPage('network');
      setNestedView(null);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    STUDENT_NAV_ITEMS.find((item) => item.id === page)?.label || 'Đánh giá & Báo cáo';
  const advisorBackLabel =
    advisorReturnView === 'strategy'
      ? 'Quay lại Chiến lược xét tuyển'
      : `Quay lại ${currentPageLabel}`;

  const displayName = currentUser?.fullName || state.profile.fullName || 'Người dùng';
  const initials = displayName.trim().split(/\s+/).slice(-1)[0]?.charAt(0).toUpperCase() || 'U';
  const isDesktopSidebarVisible = sidebarPinned || sidebarEdgeOpen;
  const isStudent = currentUser?.role === 'student';

  return (
    <div className="flex min-h-screen bg-[#faf7f0] text-stone-950">
      {/* Thanh trên trên điện thoại (blueberry-blue) */}
      <header className="no-print fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-amber-500/30 bg-stone-950/95 px-4 text-white backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-sm">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-white">
            An Tâm Tuyển Sinh
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setAuthInitialMode('switch');
              setAuthModalOpen(true);
            }}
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

      {/* Vùng cảm biến mép trái trên máy tính */}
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

      {/* Thanh điều hướng bên trái (blueberry-blue, phân quyền theo vai trò, thụt ra thụt vào) */}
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
                Smart UniChoice · 2027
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
          {isStudent ? (
            STUDENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                nestedView === 'strategy' ||
                nestedView === 'network' ||
                nestedView === 'handbook' ||
                nestedView === 'analysis'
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
            })
          ) : (
            (currentUser?.role === 'advisor' ? ADVISOR_NAV_ITEMS : COORDINATOR_NAV_ITEMS).map(
              (item) => {
                const Icon = item.icon;
                const active = staffPage === item.id && !nestedView;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setStaffPage(item.id);
                      setNestedView(null);
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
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
              }
            )
          )}
        </nav>

        <div className="border-t border-amber-500/20 bg-stone-900/80 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-sm font-extrabold text-stone-950 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-white">{displayName}</div>
              <div className="truncate text-xs text-amber-400">
                {currentUser ? ROLE_META[currentUser.role].label : 'Chưa đăng nhập'}
                {currentUser?.school ? ` · ${currentUser.school}` : ''}
              </div>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthInitialMode('switch');
                setAuthModalOpen(true);
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-stone-950 px-2.5 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Đổi TK ({networkData.users.length})
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="flex items-center justify-center rounded-xl border border-rose-400/40 bg-rose-950/60 px-2.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Lối tắt Trợ lý ảo AI gọn gàng ở góc phải màn hình (chỉ cho học sinh) */}
      {isStudent && nestedView !== 'advisor' && (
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
        className={`print-full min-w-0 flex-1 px-4 pb-24 pt-20 transition-[margin,padding] duration-200 sm:px-6 lg:px-8 lg:pt-6 ${
          sidebarPinned ? 'lg:ml-[268px]' : 'lg:ml-0 lg:pl-10'
        }`}
      >
        <div className="mx-auto max-w-6xl space-y-4">
          {/* Thanh ngữ cảnh nhỏ gọn phía trên (không thêm mục mới vào thanh điều hướng chính) */}
          {currentUser && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-white px-4 py-2.5 shadow-xs">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-600">
                <span className="font-extrabold text-stone-900">
                  {ROLE_META[currentUser.role].label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-bold text-stone-900">{currentUser.fullName}</span>
                {[currentUser.school, currentUser.region].filter(Boolean).length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {[currentUser.school, currentUser.region].filter(Boolean).join(' · ')}
                    </span>
                  </>
                )}
              </div>

              <div className="relative flex flex-wrap items-center gap-2">
                {isStudent && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setNestedView('analysis');
                        setMobileMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        nestedView === 'analysis'
                          ? 'bg-orange-600 text-white'
                          : 'border border-amber-400 bg-amber-100/80 text-stone-900 hover:bg-amber-200'
                      }`}
                    >
                      <FileBarChart2 className="h-3.5 w-3.5" />
                      Hồ sơ phân tích của tôi
                    </button>
                    <button
                      type="button"
                      onClick={openNetworkView}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        nestedView === 'network'
                          ? 'bg-orange-600 text-white'
                          : 'border border-amber-200 bg-amber-50/70 text-stone-900 hover:bg-amber-100'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      Mạng lưới cố vấn
                    </button>
                    <button
                      type="button"
                      onClick={() => openHandbookView('all')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        nestedView === 'handbook'
                          ? 'bg-orange-600 text-white'
                          : 'border border-amber-200 bg-amber-50/70 text-stone-900 hover:bg-amber-100'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Sổ tay hỏi – đáp
                    </button>
                  </>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    aria-label="Thông báo"
                    className="relative inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-50"
                  >
                    <Bell className="h-3.5 w-3.5 text-orange-700" />
                    <span className="tabular-nums">{unreadNotifCount}</span>
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 top-10 z-50 w-80 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xl">
                      <div className="flex items-center justify-between border-b border-stone-100 bg-amber-50/70 px-3.5 py-2.5">
                        <span className="text-xs font-extrabold text-stone-900">
                          Thông báo ({userNotifications.length})
                        </span>
                        {unreadNotifCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setNetworkData((prev) => markAllNotificationsRead(prev, currentUser.id));
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-700 hover:underline"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            Đánh dấu đã đọc
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {userNotifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-stone-500">
                            Chưa có thông báo mới.
                          </div>
                        ) : (
                          userNotifications.slice(0, 10).map((n) => (
                            <div
                              key={n.id}
                              className={`border-b border-stone-100 px-3.5 py-2.5 text-xs last:border-b-0 ${
                                n.read ? 'bg-white text-stone-600' : 'bg-amber-50/50 text-stone-900'
                              }`}
                            >
                              <div className="font-bold text-stone-900">{n.title}</div>
                              <p className="mt-0.5 leading-relaxed">{n.message}</p>
                              <div className="mt-1 text-[10px] text-stone-400 tabular-nums">
                                {n.createdAt}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAuthInitialMode('switch');
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-50"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-orange-700" />
                  Tài khoản
                </button>
              </div>
            </div>
          )}

          {/* Banner đề xuất chờ phản hồi dành riêng cho học sinh */}
          {isStudent && pendingProposals.length > 0 && nestedView !== 'network' && (
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-3 text-sm text-stone-900 shadow-xs">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
                <div>
                  <div className="font-extrabold">
                    Cố vấn {pendingProposals[0].advisorName} đã gửi cho bạn một đề xuất điều chỉnh nguyện vọng.
                  </div>
                  <div className="mt-0.5 text-xs text-stone-700">
                    Nguyện vọng chính thức của bạn chỉ thay đổi khi bạn bấm “Chấp nhận đề xuất”.
                    {pendingProposals.length > 1
                      ? ` (Hiện có ${pendingProposals.length} đề xuất chờ phản hồi.)`
                      : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={openNetworkView}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-stone-900"
              >
                Xem & phản hồi ngay
              </button>
            </div>
          )}

          {/* Nội dung chính theo vai trò */}
          {!currentUser ? (
            <div className="rounded-2xl border border-amber-200 bg-white px-6 py-16 text-center">
              <h2 className="text-xl font-extrabold text-stone-900">An Tâm Tuyển Sinh – Smart UniChoice</h2>
              <p className="mt-2 text-sm text-stone-600">
                Vui lòng đăng nhập hoặc đăng ký tài khoản để sử dụng hệ thống theo đúng vai trò.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAuthInitialMode('login');
                  setAuthModalOpen(true);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-stone-900"
              >
                Mở đăng nhập / đăng ký
              </button>
            </div>
          ) : !isStudent ? (
            // Giao diện dành cho Người tư vấn & Điều phối viên
            staffPage === 'network' ? (
              <AdvisorNetworkView
                currentUser={currentUser}
                networkData={networkData}
                getStudentAppState={getStudentAppState}
                onApplyAcceptedProposal={handleApplyAcceptedProposal}
                onUpdateNetworkData={setNetworkData}
                onOpenHandbook={(grp) => openHandbookView(grp)}
                onNotify={notify}
              />
            ) : staffPage === 'handbook' ? (
              <HandbookView
                currentUser={currentUser}
                networkData={networkData}
                initialEntryId={handbookEntryId}
                initialMajorFilter={handbookMajorFilter}
                onUpdateNetworkData={setNetworkData}
                onNotify={notify}
              />
            ) : (
              <SettingsPage
                state={state}
                currentUser={currentUser}
                accountCount={networkData.users.length}
                onOpenAccountSwitch={() => {
                  setAuthInitialMode('switch');
                  setAuthModalOpen(true);
                }}
                onSaveProfile={handleSaveProfile}
                onImportState={(imported) => setState(normalizeAppState(imported))}
                onRequestResetSample={() => {}}
                onRequestClearAll={() => {}}
                onResetNetworkDemo={handleResetNetworkDemo}
                onNotify={notify}
              />
            )
          ) : nestedView === 'strategy' ? (
            <DeepAnalysisNestedPage
              accountId={activeAccount.id}
              state={state}
              onBack={() => {
                setNestedView(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onApplyRecommendedMethods={(codes) => {
                const actText = `Áp dụng phương án xét tuyển đề xuất năm 2027 (${codes.length} phương thức)`;
                const nextState: AppState = {
                  ...state,
                  interestedMethodCodes: codes,
                  activities: pushActivity(state, 'method', actText),
                };
                setState(nextState);
                persistStudentToCloud(nextState, { type: 'ptxt_changed', summary: actText });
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
          ) : nestedView === 'network' ? (
            <AdvisorNetworkView
              currentUser={currentUser}
              networkData={networkData}
              getStudentAppState={getStudentAppState}
              onApplyAcceptedProposal={handleApplyAcceptedProposal}
              onUpdateNetworkData={setNetworkData}
              onOpenHandbook={(grp) => openHandbookView(grp)}
              onBack={() => {
                setNestedView(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              backLabel={`Quay lại ${currentPageLabel}`}
              onNotify={notify}
            />
          ) : nestedView === 'analysis' ? (
            (() => {
              const myStuProfile: NetworkStudentProfile =
                networkData.studentProfiles.find((s) => s.userId === currentUser.id) || {
                  userId: currentUser.id,
                  linkedAccountId: activeAccount.id,
                  fullName: currentUser.fullName,
                  school: currentUser.school,
                  province: currentUser.province,
                  grade: state.profile.grade,
                  region: currentUser.region,
                  interestedMajorGroups: [],
                  updatedAt: todayISO(),
                };
              return (
                <StudentAnalysisReportView
                  currentUser={currentUser}
                  studentProfile={myStuProfile}
                  studentEmail={currentUser.identifier}
                  appState={state}
                  networkData={networkData}
                  defaultAnonymous={state.profile.anonymizeInReport}
                  onBack={() => {
                    setNestedView(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  backLabel={`Quay lại ${currentPageLabel}`}
                  onNotify={notify}
                />
              );
            })()
          ) : nestedView === 'handbook' ? (
            <HandbookView
              currentUser={currentUser}
              networkData={networkData}
              studentOptions={state.options}
              initialEntryId={handbookEntryId}
              initialMajorFilter={handbookMajorFilter}
              onUpdateNetworkData={setNetworkData}
              onSaveJournalReflection={handleSaveJournal}
              onBack={() => {
                setNestedView(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              backLabel={`Quay lại ${currentPageLabel}`}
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
                    const actText = 'Hoàn thành cập nhật Hồ sơ năng lực, chứng chỉ & định hướng';
                    const nextState: AppState = {
                      ...state,
                      activities: pushActivity(state, 'profile', actText),
                    };
                    setState(nextState);
                    if (academicSyncTimerRef.current !== null) {
                      window.clearTimeout(academicSyncTimerRef.current);
                      academicSyncTimerRef.current = null;
                    }
                    persistStudentToCloud(nextState, { type: 'profile_saved', summary: actText });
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
                  relatedHandbookEntries={relatedHandbookEntries}
                  onOpenHandbook={openHandbookView}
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
                        const actText = `Xóa nhật ký: "${entry.title}"`;
                        const nextState: AppState = {
                          ...state,
                          journals: state.journals.filter((j) => j.id !== entry.id),
                          activities: pushActivity(state, 'journal', actText),
                        };
                        setState(nextState);
                        persistStudentToCloud(nextState, {
                          type: 'journal_deleted',
                          summary: actText,
                        });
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
                    } else if (tab === 'network') {
                      openNetworkView();
                    } else if (tab === 'handbook') {
                      openHandbookView('all');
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
                  currentUser={currentUser}
                  accountCount={networkData.users.length}
                  onOpenAccountSwitch={() => {
                    setAuthInitialMode('switch');
                    setAuthModalOpen(true);
                  }}
                  onSaveProfile={handleSaveProfile}
                  onImportState={(imported) => {
                    const nextState = normalizeAppState(imported);
                    setState(nextState);
                    persistStudentToCloud(nextState, {
                      type: 'profile_saved',
                      summary: 'Nhập sao lưu dữ liệu hồ sơ JSON',
                    });
                  }}
                  onRequestResetSample={() =>
                    setConfirmState({
                      title: 'Khôi phục dữ liệu mẫu',
                      message: 'Thay thế dữ liệu hiện tại bằng bộ dữ liệu mẫu?',
                      confirmLabel: 'Khôi phục',
                      danger: false,
                      onConfirm: () => {
                        const nextState = createDefaultData();
                        setState(nextState);
                        persistStudentToCloud(nextState);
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
                        const nextState: AppState = {
                          ...createEmptyAccountState({
                            ...state.profile,
                            journeyStartDate: todayISO(),
                          }),
                          activities: [],
                        };
                        setState(nextState);
                        persistStudentToCloud(nextState);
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

      {(authModalOpen || !currentUser) && (
        <AuthModal
          networkData={networkData}
          currentUser={currentUser}
          initialMode={authInitialMode}
          allowClose={Boolean(currentUser)}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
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
