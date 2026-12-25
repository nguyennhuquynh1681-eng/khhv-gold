import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Search,
  Users,
} from 'lucide-react';
import {
  FirestoreUserRecord,
  TelemetryEventType,
  TelemetryRecord,
  subscribeTelemetryEvents,
  subscribeUsersCollection,
} from '../services/firestoreSync';
import { OverloadLevel } from '../types/unichoice';

const EVENT_LABELS: Record<TelemetryEventType, string> = {
  register: 'Đăng ký tài khoản',
  login: 'Đăng nhập',
  behavior_test: 'Test hành vi',
  profile_saved: 'Lưu hồ sơ',
  ptxt_changed: 'Chọn / đổi PTXT',
  journal_saved: 'Ghi nhật ký',
  journal_deleted: 'Xóa nhật ký',
  option_saved: 'Lưu phương án',
  option_status_changed: 'Đổi trạng thái NV',
  proposal_accepted: 'Chấp nhận đề xuất',
};

const OVERLOAD_BADGE: Record<OverloadLevel, { label: string; cls: string }> = {
  stable: { label: 'Ổn định', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  watch: { label: 'Cần theo dõi', cls: 'bg-amber-50 text-amber-800 border-amber-300' },
  moderate: { label: 'Quá tải vừa', cls: 'bg-orange-100 text-orange-800 border-orange-300' },
  high: { label: 'Quá tải cao', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
};

function formatTimeVN(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const TelemetryDashboardPanel: React.FC = () => {
  const [users, setUsers] = useState<FirestoreUserRecord[]>([]);
  const [events, setEvents] = useState<TelemetryRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState<'all' | TelemetryEventType>('all');
  const [onlyOverloaded, setOnlyOverloaded] = useState(false);

  useEffect(() => {
    setLoading(true);
    let usersLoaded = false;
    let eventsLoaded = false;
    const done = () => {
      if (usersLoaded && eventsLoaded) setLoading(false);
    };

    const unsubUsers = subscribeUsersCollection(
      (list) => {
        setUsers(list);
        setErrorMsg(null);
        usersLoaded = true;
        done();
      },
      (msg) => {
        setErrorMsg(msg);
        usersLoaded = true;
        done();
      }
    );

    const unsubEvents = subscribeTelemetryEvents(
      (list) => {
        setEvents(list);
        eventsLoaded = true;
        done();
      },
      (msg) => {
        setErrorMsg(msg);
        eventsLoaded = true;
        done();
      }
    );

    return () => {
      unsubUsers();
      unsubEvents();
    };
  }, []);

  // Tổng hợp trạng thái mới nhất theo từng học sinh từ users + telemetry
  const studentRows = useMemo(() => {
    const latestByUser = new Map<string, TelemetryRecord>();
    for (const ev of events) {
      if (!latestByUser.has(ev.userId)) {
        latestByUser.set(ev.userId, ev);
      }
    }

    const rowMap = new Map<
      string,
      {
        userId: string;
        fullName: string;
        identifier: string;
        school: string;
        grade: string;
        overloadScore: number | null;
        overloadLevel: OverloadLevel | null;
        isOverloaded: boolean;
        methodsCount: number;
        journalsCount: number;
        optionsCount: number;
        lastSummary: string;
        lastTimeISO: string;
      }
    >();

    for (const u of users) {
      if (u.role !== 'student') continue;
      const latest = latestByUser.get(u.id);
      const ovScore = latest?.overloadScore ?? u.overloadScore ?? null;
      const ovLevel = latest?.overloadLevel ?? u.overloadLevel ?? null;
      rowMap.set(u.id, {
        userId: u.id,
        fullName: u.fullName,
        identifier: u.identifier,
        school: u.school || '—',
        grade: u.studentProfile?.grade || u.appState?.profile?.grade || latest?.grade || '—',
        overloadScore: ovScore,
        overloadLevel: ovLevel,
        isOverloaded: Boolean(
          latest?.isOverloaded ?? u.isOverloaded ?? (ovLevel === 'moderate' || ovLevel === 'high')
        ),
        methodsCount:
          latest?.methodsCount ??
          ((u.appState?.interestedMethodCodes?.length || 0) +
            (u.appState?.customAdmissionMethods?.length || 0)),
        journalsCount: latest?.journalsCount ?? (u.appState?.journals?.length || 0),
        optionsCount:
          latest?.optionsCount ??
          (u.appState?.options?.filter((o) => o.status !== 'eliminated').length || 0),
        lastSummary: latest?.summary || 'Đã đồng bộ tài khoản',
        lastTimeISO: latest?.createdAtISO || u.updatedAtISO || '',
      });
    }

    for (const ev of events) {
      if (ev.role !== 'student' || rowMap.has(ev.userId)) continue;
      rowMap.set(ev.userId, {
        userId: ev.userId,
        fullName: ev.fullName,
        identifier: ev.identifier,
        school: ev.school || '—',
        grade: ev.grade || '—',
        overloadScore: ev.overloadScore,
        overloadLevel: ev.overloadLevel,
        isOverloaded: ev.isOverloaded,
        methodsCount: ev.methodsCount,
        journalsCount: ev.journalsCount,
        optionsCount: ev.optionsCount,
        lastSummary: ev.summary,
        lastTimeISO: ev.createdAtISO,
      });
    }

    const q = search.trim().toLowerCase();
    return Array.from(rowMap.values())
      .filter((r) => {
        if (onlyOverloaded && !r.isOverloaded) return false;
        if (!q) return true;
        return (
          r.fullName.toLowerCase().includes(q) ||
          r.identifier.toLowerCase().includes(q) ||
          r.school.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.overloadScore ?? -1) - (a.overloadScore ?? -1));
  }, [users, events, search, onlyOverloaded]);

  const overloadedCount = useMemo(
    () => studentRows.filter((r) => r.isOverloaded).length,
    [studentRows]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (eventFilter !== 'all' && ev.eventType !== eventFilter) return false;
      if (onlyOverloaded && !ev.isOverloaded) return false;
      if (!q) return true;
      return (
        ev.fullName.toLowerCase().includes(q) ||
        ev.identifier.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [events, eventFilter, onlyOverloaded, search]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/90 p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Database className="h-3.5 w-3.5" />
              Cloud Firestore · Đồng bộ thời gian thực
            </div>
            <h3 className="mt-1 text-xl font-extrabold">
              Theo dõi người dùng & học sinh quá tải (Telemetry)
            </h3>
            <p className="mt-0.5 text-xs text-stone-300">
              Đọc trực tiếp từ collection <code className="text-amber-300">users</code> và{' '}
              <code className="text-amber-300">telemetry</code> trên dự án{' '}
              <strong className="text-white">an-tam-tuyen-sinh</strong>.
            </p>
          </div>
          {loading && (
            <span className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200">
              Đang tải dữ liệu...
            </span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Users className="h-4 w-4 text-orange-700" />
            Tổng tài khoản Firestore
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-stone-900 tabular-nums">
            {users.length}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
            Học sinh theo dõi
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-stone-900 tabular-nums">
            {studentRows.length}
          </div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            Học sinh quá tải
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-rose-700 tabular-nums">
            {overloadedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Activity className="h-4 w-4 text-amber-600" />
            Tổng sự kiện ghi nhận
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-orange-700 tabular-nums">
            {events.length}
          </div>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email, trường hoặc nội dung sự kiện..."
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-orange-600 focus:outline-none"
          />
        </div>
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value as 'all' | TelemetryEventType)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">Tất cả sự kiện</option>
          {Object.entries(EVENT_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOnlyOverloaded((v) => !v)}
          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
            onlyOverloaded
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-amber-300 bg-amber-50 text-stone-900 hover:bg-amber-100'
          }`}
        >
          {onlyOverloaded ? 'Đang lọc: Chỉ HS quá tải' : 'Lọc học sinh quá tải'}
        </button>
      </div>

      {/* Bảng học sinh */}
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
          <h4 className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
            <ClipboardCheck className="h-4 w-4 text-orange-700" />
            Danh sách học sinh đồng bộ từ Cloud Firestore ({studentRows.length})
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-stone-200 bg-amber-50/50 text-stone-600">
              <tr>
                <th className="px-4 py-2.5 font-bold">Học sinh</th>
                <th className="px-4 py-2.5 font-bold">Trường / Lớp</th>
                <th className="px-4 py-2.5 font-bold">Chỉ số quá tải</th>
                <th className="px-4 py-2.5 font-bold">PTXT / NV / Nhật ký</th>
                <th className="px-4 py-2.5 font-bold">Hoạt động gần nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {studentRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                    Chưa có dữ liệu học sinh phù hợp trên Firestore.
                  </td>
                </tr>
              ) : (
                studentRows.map((row) => {
                  const badge = row.overloadLevel ? OVERLOAD_BADGE[row.overloadLevel] : null;
                  return (
                    <tr key={row.userId} className="hover:bg-amber-50/30">
                      <td className="px-4 py-3">
                        <div className="font-bold text-stone-900">{row.fullName}</div>
                        <div className="text-[11px] text-stone-500">{row.identifier}</div>
                      </td>
                      <td className="px-4 py-3 text-stone-700">
                        <div>{row.school}</div>
                        <div className="text-[11px] text-stone-500">{row.grade}</div>
                      </td>
                      <td className="px-4 py-3">
                        {row.overloadScore !== null && badge ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-extrabold text-stone-900 tabular-nums">
                              {row.overloadScore}/100
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        ) : (
                          <span className="text-stone-400">Chưa đánh giá</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-700 tabular-nums">
                        {row.methodsCount} PT · {row.optionsCount} NV · {row.journalsCount} NK
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[260px] truncate font-medium text-stone-800">
                          {row.lastSummary}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {formatTimeVN(row.lastTimeISO)}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Nhật ký telemetry */}
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
          <h4 className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
            <Activity className="h-4 w-4 text-orange-700" />
            Nhật ký Telemetry mới nhất ({filteredEvents.length})
          </h4>
        </div>
        <div className="max-h-[420px] divide-y divide-stone-100 overflow-y-auto">
          {filteredEvents.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-stone-500">
              Chưa có sự kiện nào được ghi nhận trên collection <code>telemetry</code>.
            </div>
          ) : (
            filteredEvents.map((ev) => {
              const badge = ev.overloadLevel ? OVERLOAD_BADGE[ev.overloadLevel] : null;
              return (
                <div
                  key={ev.id || `${ev.userId}-${ev.createdAtISO}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs hover:bg-amber-50/30"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {EVENT_LABELS[ev.eventType] || ev.eventType}
                      </span>
                      <span className="font-bold text-stone-900">{ev.fullName}</span>
                      <span className="text-stone-500">({ev.identifier})</span>
                      {ev.overloadScore !== null && badge && (
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                        >
                          {ev.overloadScore}đ · {badge.label}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-stone-700">{ev.summary}</div>
                  </div>
                  <div className="shrink-0 text-[11px] font-medium text-stone-500 tabular-nums">
                    {formatTimeVN(ev.createdAtISO)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
