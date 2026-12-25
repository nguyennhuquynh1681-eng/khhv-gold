import React, { useState } from 'react';
import {
  X,
  GraduationCap,
  Users,
  ShieldCheck,
  LogIn,
  UserPlus,
  LogOut,
  CheckCircle2,
  ArrowLeftRight,
  AlertCircle,
} from 'lucide-react';
import {
  AuthUser,
  MAJOR_GROUPS,
  NetworkDataSnapshot,
  ROLE_META,
  UserRole,
  VIETNAM_PROVINCES,
  VIETNAM_REGIONS,
} from '../types/network';
import { AppState, StudentProfile } from '../types/unichoice';
import { hashDemoPassword, loginWithCredentials, registerAccount } from '../utils/networkStore';
import { createEmptyAccountState, todayISO } from '../utils/storage';
import {
  fetchUserByIdentifier,
  recordTelemetryEvent,
  upsertUserDoc,
} from '../services/firestoreSync';

const ROLE_CARDS: { role: Exclude<UserRole, 'coordinator'>; icon: React.FC<{ className?: string }> }[] = [
  { role: 'student', icon: GraduationCap },
  { role: 'advisor', icon: Users },
];

export const AuthModal: React.FC<{
  networkData: NetworkDataSnapshot;
  currentUser: AuthUser | null;
  initialMode?: 'switch' | 'login' | 'register';
  allowClose?: boolean;
  onClose: () => void;
  onAuthenticated: (
    user: AuthUser,
    nextData: NetworkDataSnapshot,
    isNew: boolean,
    remoteAppState?: AppState | null
  ) => void;
  onLogout: () => void;
}> = ({
  networkData,
  currentUser,
  initialMode = 'switch',
  allowClose = true,
  onClose,
  onAuthenticated,
  onLogout,
}) => {
  const [mode, setMode] = useState<'switch' | 'login' | 'register'>(
    currentUser ? initialMode : 'login'
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register state
  const [role, setRole] = useState<Exclude<UserRole, 'coordinator'>>('student');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [school, setSchool] = useState('');
  const [province, setProvince] = useState('Nghệ An');
  const [region, setRegion] = useState('Bắc Trung Bộ và Duyên hải miền Trung');
  const [grade, setGrade] = useState<StudentProfile['grade']>('Lớp 12');
  const [selectedMajors, setSelectedMajors] = useState<string[]>([MAJOR_GROUPS[0]]);
  // Advisor fields
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [bio, setBio] = useState('');

  const toggleMajorGroup = (grp: string) => {
    setSelectedMajors((prev) =>
      prev.includes(grp) ? prev.filter((x) => x !== grp) : [...prev, grp]
    );
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = loginId.trim().toLowerCase();
    const cleanPass = loginPass.trim();
    if (!cleanId || !cleanPass) {
      setError('Vui lòng nhập Email/tên đăng nhập và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      // Ưu tiên đọc từ Cloud Firestore để đăng nhập xuyên thiết bị
      let remoteUser = null;
      try {
        remoteUser = await fetchUserByIdentifier(cleanId);
      } catch {
        // Nếu Rules/mạng tạm lỗi, sẽ thử fallback tài khoản mẫu sẵn trong state
      }

      if (remoteUser) {
        if (remoteUser.passwordHash !== hashDemoPassword(cleanPass)) {
          setError('Thông tin đăng nhập không chính xác.');
          return;
        }
        const authUser: AuthUser = {
          id: remoteUser.id,
          identifier: remoteUser.identifier,
          passwordHash: remoteUser.passwordHash,
          role: remoteUser.role,
          fullName: remoteUser.fullName,
          school: remoteUser.school || '',
          province: remoteUser.province || '',
          region: remoteUser.region || '',
          createdAt: remoteUser.createdAt || todayISO(),
        };

        const nextUsers = networkData.users.some((u) => u.id === authUser.id)
          ? networkData.users.map((u) => (u.id === authUser.id ? authUser : u))
          : [...networkData.users, authUser];

        const nextStuProfiles =
          remoteUser.studentProfile &&
          !networkData.studentProfiles.some((s) => s.userId === authUser.id)
            ? [...networkData.studentProfiles, remoteUser.studentProfile]
            : networkData.studentProfiles;

        const nextAdvProfiles =
          remoteUser.advisorProfile &&
          !networkData.advisorProfiles.some((a) => a.userId === authUser.id)
            ? [...networkData.advisorProfiles, remoteUser.advisorProfile]
            : networkData.advisorProfiles;

        const mergedData: NetworkDataSnapshot = {
          ...networkData,
          users: nextUsers,
          studentProfiles: nextStuProfiles,
          advisorProfiles: nextAdvProfiles,
        };

        void recordTelemetryEvent({
          user: authUser,
          eventType: 'login',
          summary: `Đăng nhập tài khoản từ Firestore (${authUser.identifier})`,
          state: remoteUser.appState || null,
          grade: remoteUser.studentProfile?.grade || '',
        });

        onAuthenticated(authUser, mergedData, false, remoteUser.appState || null);
        return;
      }

      // Fallback tài khoản mẫu có sẵn (và đồng bộ lên Firestore)
      const res = loginWithCredentials(networkData, loginId, loginPass);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const stuProf = networkData.studentProfiles.find((s) => s.userId === res.user.id) || null;
      const advProf = networkData.advisorProfiles.find((a) => a.userId === res.user.id) || null;
      void upsertUserDoc({
        user: res.user,
        linkedAccountId: stuProf?.linkedAccountId,
        studentProfile: stuProf,
        advisorProfile: advProf,
      });
      void recordTelemetryEvent({
        user: res.user,
        eventType: 'login',
        summary: `Đăng nhập tài khoản (${res.user.identifier})`,
        grade: stuProf?.grade || '',
      });
      onAuthenticated(res.user, networkData, false, null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const cleanId = identifier.trim().toLowerCase();
      if (cleanId) {
        try {
          const existingRemote = await fetchUserByIdentifier(cleanId);
          if (existingRemote) {
            setError('Email hoặc tên đăng nhập này đã tồn tại trên hệ thống Cloud Firestore.');
            return;
          }
        } catch {
          // Bỏ qua lỗi kiểm tra tạm thời để registerAccount kiểm tra nội bộ
        }
      }

      const res = registerAccount(networkData, {
        role,
        fullName,
        identifier,
        password,
        school,
        province,
        region,
        grade,
        interestedMajorGroups: selectedMajors,
        university,
        major,
        graduationYear,
        bio,
        majorGroups: selectedMajors,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }

      const stuProf = res.nextData.studentProfiles.find((s) => s.userId === res.user.id) || null;
      const advProf = res.nextData.advisorProfiles.find((a) => a.userId === res.user.id) || null;
      const initialAppState =
        res.user.role === 'student' && stuProf
          ? createEmptyAccountState({
              fullName: stuProf.fullName,
              studentCode: `HS-${stuProf.linkedAccountId.slice(-3).toUpperCase()}`,
              grade: stuProf.grade,
              school: stuProf.school,
            })
          : null;

      const saveRes = await upsertUserDoc({
        user: res.user,
        linkedAccountId: stuProf?.linkedAccountId,
        studentProfile: stuProf,
        advisorProfile: advProf,
        appState: initialAppState,
      });

      if (!saveRes.ok) {
        setError(`${saveRes.error} (Tài khoản tạm lưu cục bộ cho đến khi kết nối Firestore ổn định.)`);
      }

      void recordTelemetryEvent({
        user: res.user,
        eventType: 'register',
        summary: `Đăng ký tài khoản mới (${res.user.role}) — ${res.user.school}`,
        state: initialAppState,
        grade: stuProf?.grade || '',
      });

      onAuthenticated(res.user, res.nextData, true, initialAppState);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (allowClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-2xl">
        {/* Header blueberry-blue */}
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/90 px-5 py-4 text-white">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight">
              Tài khoản & Phân quyền vai trò
            </h3>
            <p className="text-xs text-stone-300">
              Mô phỏng lưu cục bộ trên trình duyệt (LocalStorage) · 3 vai trò độc lập
            </p>
          </div>

          {allowClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại tài khoản"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Mode tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-5 py-2.5">
          <div className="inline-flex gap-1 rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setMode('switch');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                mode === 'switch'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Chuyển nhanh ({networkData.users.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                mode === 'register'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Đăng ký mới
            </button>
          </div>

          {currentUser && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'switch' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-stone-600">
                Chọn bất kỳ tài khoản mẫu nào bên dưới để kiểm thử nhanh quyền hạn của từng vai trò
                (mật khẩu mặc định của tài khoản mẫu: <strong className="text-stone-900">123456</strong>).
                Dữ liệu người dùng và học sinh được đồng bộ lên Cloud Firestore.
              </p>
              <div className="space-y-2">
                {networkData.users.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  const meta = ROLE_META[u.role];
                  const Icon =
                    u.role === 'student'
                      ? GraduationCap
                      : u.role === 'advisor'
                      ? Users
                      : ShieldCheck;
                  return (
                    <div
                      key={u.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                        isCurrent
                          ? 'border-amber-500 bg-amber-50/60'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            u.role === 'student'
                              ? 'bg-amber-100 text-orange-700'
                              : u.role === 'advisor'
                              ? 'bg-teal-100 text-teal-700'
                              : 'bg-stone-900 text-white'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-stone-900">
                              {u.fullName}
                            </span>
                            <span className="text-xs font-semibold text-orange-700">
                              · {meta.label}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-bold text-emerald-700">
                                · Đang đăng nhập
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-stone-500">
                            {[
                              u.identifier,
                              u.school,
                              u.province ? (u.region ? `${u.province} (${u.region})` : u.province) : u.region,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        </div>
                      </div>

                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => onAuthenticated(u, networkData, false)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Chuyển sang
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-800">
                  Email hoặc tên đăng nhập *
                </label>
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="VD: minhanh@demo.vn, covan.man@demo.vn, admin"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-800">Mật khẩu *</label>
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Nhập mật khẩu (tài khoản mẫu: 123456)"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('switch')}
                  className="text-xs font-bold text-orange-700 hover:underline"
                >
                  Hoặc chọn nhanh tài khoản mẫu →
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Role Cards */}
              <div>
                <label className="mb-2 block text-sm font-bold text-stone-900">
                  Bạn muốn tham gia hệ thống với vai trò nào? *
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ROLE_CARDS.map(({ role: r, icon: Icon }) => {
                    const selected = role === r;
                    const meta = ROLE_META[r];
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all ${
                          selected
                            ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                            : 'border-stone-200 bg-white hover:border-amber-300'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                              selected ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {selected && <CheckCircle2 className="h-4 w-4 text-orange-700" />}
                        </div>
                        <div className="mt-2.5 text-sm font-extrabold text-stone-900">
                          {meta.label}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                          {meta.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-stone-500">
                  Lưu ý: Tài khoản Điều phối viên (admin) là duy nhất và cố định, không thể đăng ký thêm.
                </p>
              </div>

              {/* Thông tin chung */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700">Họ và tên *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="VD: Lê Minh Khôi"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Email hoặc tên đăng nhập *
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="VD: khoi@example.vn"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">Mật khẩu *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 4 ký tự"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    {role === 'advisor' ? 'Trường THPT từng theo học *' : 'Trường THPT *'}
                  </label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="VD: Trường THPT Quỳnh Lưu 4"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Tỉnh / Thành phố *
                  </label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  >
                    {VIETNAM_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Khu vực *
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                  >
                    {VIETNAM_REGIONS.map((rg) => (
                      <option key={rg} value={rg}>
                        {rg}
                      </option>
                    ))}
                  </select>
                </div>

                {role === 'student' && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-stone-700">Lớp *</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value as StudentProfile['grade'])}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                    >
                      <option value="Lớp 10">Lớp 10</option>
                      <option value="Lớp 11">Lớp 11</option>
                      <option value="Lớp 12">Lớp 12</option>
                    </select>
                  </div>
                )}

                {role === 'advisor' && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-stone-700">
                        Trường đại học hiện tại / đã tốt nghiệp *
                      </label>
                      <input
                        type="text"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="VD: ĐH Kinh tế Quốc dân"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-stone-700">
                        Ngành học *
                      </label>
                      <input
                        type="text"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        placeholder="VD: Logistics & Quản lý chuỗi cung ứng"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-stone-700">
                        Khóa học / năm tốt nghiệp
                      </label>
                      <input
                        type="text"
                        value={graduationYear}
                        onChange={(e) => setGraduationYear(e.target.value)}
                        placeholder="VD: Khóa 2022–2026"
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-stone-700">
                        Giới thiệu kinh nghiệm bản thân
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Chia sẻ ngắn về kinh nghiệm học tập, thực tập hoặc định hướng ngành..."
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    {role === 'student'
                      ? 'Nhóm ngành quan tâm'
                      : 'Các nhóm ngành có thể tư vấn'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {MAJOR_GROUPS.map((grp) => {
                      const active = selectedMajors.includes(grp);
                      return (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => toggleMajorGroup(grp)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-amber-500 bg-orange-600 text-white'
                              : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300'
                          }`}
                        >
                          {grp}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <p className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-stone-600">
                Dữ liệu tài khoản, hồ sơ học tập và kết quả phân tích được đồng bộ lên Cloud
                Firestore để đăng nhập xuyên thiết bị. Hệ thống chỉ cho phép đăng ký tài khoản Học
                sinh hoặc Người tư vấn; tài khoản Điều phối viên (admin) là duy nhất và cố định.
              </p>

              <div className="flex justify-end gap-2 pt-1">
                {allowClose && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={onClose}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
                  >
                    Hủy
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {submitting
                    ? 'Đang tạo tài khoản...'
                    : `Tạo tài khoản ${ROLE_META[role].label}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
