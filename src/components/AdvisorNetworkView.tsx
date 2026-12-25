import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileBarChart2,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  AuthUser,
  ConsultationGroup,
  MAJOR_GROUPS,
  NetworkDataSnapshot,
  NetworkStudentProfile,
  ProposalOptionChange,
  RecommendationRequest,
  VIETNAM_PROVINCES,
  VIETNAM_REGIONS,
} from '../types/network';
import { ADMISSION_COMBOS, ADMISSION_METHODS, AdmissionOption, AppState, STATUS_META } from '../types/unichoice';
import {
  answerStudentQuestion,
  assignAdvisorToStudent,
  createRecommendationRequest,
  deleteConsultationGroup,
  getVisibleStudentsForActor,
  respondToRecommendationRequest,
  saveConsultationGroup,
  submitStudentQuestion,
  toggleGroupMembership,
} from '../utils/networkStore';
import { formatDateVN, todayISO } from '../utils/storage';
import { CoordinatorProfilesPanel } from './CoordinatorProfilesPanel';
import { StudentAnalysisReportView } from './StudentAnalysisReportView';
import { TelemetryDashboardPanel } from './TelemetryDashboardPanel';

export const AdvisorNetworkView: React.FC<{
  currentUser: AuthUser;
  networkData: NetworkDataSnapshot;
  getStudentAppState: (linkedAccountId: string) => AppState | null;
  onApplyAcceptedProposal: (studentLinkedAccountId: string, req: RecommendationRequest) => void;
  onUpdateNetworkData: (next: NetworkDataSnapshot) => void;
  onOpenHandbook: (majorGroup?: string) => void;
  onBack?: () => void;
  backLabel?: string;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  currentUser,
  networkData,
  getStudentAppState,
  onApplyAcceptedProposal,
  onUpdateNetworkData,
  onOpenHandbook,
  onBack,
  backLabel = 'Quay lại',
  onNotify,
}) => {
  // Tabs per role
  const [studentTab, setStudentTab] = useState<'groups' | 'questions' | 'proposals' | 'history'>('groups');
  const [advisorTab, setAdvisorTab] = useState<'students' | 'questions' | 'proposals'>('students');
  const [advisorAnalysisStudent, setAdvisorAnalysisStudent] = useState<NetworkStudentProfile | null>(null);
  const [coordTab, setCoordTab] = useState<'telemetry' | 'analysis' | 'students' | 'groups' | 'assignments' | 'proposals'>('telemetry');

  // Student question modal/form
  const [askGroupId, setAskGroupId] = useState<string>('');
  const [askTitle, setAskTitle] = useState('');
  const [askContent, setAskContent] = useState('');
  const [showAskModal, setShowAskModal] = useState(false);
  const [studentResponseNote, setStudentResponseNote] = useState<Record<string, string>>({});

  // Advisor selected student & answer state
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Advisor proposal modal
  const [proposalStudent, setProposalStudent] = useState<NetworkStudentProfile | null>(null);
  const [draftProposedOptions, setDraftProposedOptions] = useState<AdmissionOption[]>([]);
  const [proposalReason, setProposalReason] = useState('');
  const [proposalNote, setProposalNote] = useState('');
  const [proposalChanges, setProposalChanges] = useState<ProposalOptionChange[]>([]);
  const [newOptUni, setNewOptUni] = useState('');
  const [newOptMajor, setNewOptMajor] = useState('');
  const [newOptCombo, setNewOptCombo] = useState(ADMISSION_COMBOS[0].code);

  // Coordinator filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterSchool, setFilterSchool] = useState('all');
  const [filterProvince, setFilterProvince] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterMajor, setFilterMajor] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'connected' | 'unconnected'>('all');

  // Coordinator group form
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | undefined>(undefined);
  const [grpName, setGrpName] = useState('');
  const [grpMajor, setGrpMajor] = useState(MAJOR_GROUPS[0]);
  const [grpDesc, setGrpDesc] = useState('');
  const [grpSchool, setGrpSchool] = useState(currentUser.school);
  const [grpProvince, setGrpProvince] = useState(currentUser.province);
  const [grpRegion, setGrpRegion] = useState(currentUser.region);
  const [grpStatus, setGrpStatus] = useState<'open' | 'closed'>('open');

  // Coordinator assignment form
  const [assignAdvisorId, setAssignAdvisorId] = useState('');
  const [assignStudentId, setAssignStudentId] = useState('');
  const [assignGroupId, setAssignGroupId] = useState('');

  const scopedStudents = useMemo(
    () => getVisibleStudentsForActor(networkData, currentUser),
    [networkData, currentUser]
  );
  const scopedStudentIds = useMemo(
    () => new Set(scopedStudents.map((s) => s.userId)),
    [scopedStudents]
  );

  const visibleQuestions = useMemo(() => {
    if (currentUser.role === 'coordinator') return networkData.questions;
    if (currentUser.role === 'advisor') {
      return networkData.questions.filter((q) => scopedStudentIds.has(q.studentId));
    }
    return networkData.questions.filter((q) => q.studentId === currentUser.id);
  }, [networkData.questions, currentUser, scopedStudentIds]);

  const myStudentProposals = useMemo(
    () => networkData.recommendationRequests.filter((r) => r.studentId === currentUser.id),
    [networkData.recommendationRequests, currentUser.id]
  );
  const myAdvisorProposals = useMemo(
    () => networkData.recommendationRequests.filter((r) => r.advisorId === currentUser.id),
    [networkData.recommendationRequests, currentUser.id]
  );
  const myDecisionHistory = useMemo(
    () => networkData.decisionHistory.filter((d) => d.studentId === currentUser.id),
    [networkData.decisionHistory, currentUser.id]
  );

  const advisorUsers = useMemo(
    () => networkData.users.filter((u) => u.role === 'advisor'),
    [networkData.users]
  );

  // Handlers
  const handleToggleJoinGroup = (groupId: string) => {
    const res = toggleGroupMembership(networkData, currentUser, groupId);
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    onNotify(res.joined ? 'Đã tham gia nhóm tư vấn.' : 'Đã rời khỏi nhóm tư vấn.');
  };

  const handleOpenAsk = (groupId: string) => {
    setAskGroupId(groupId);
    setAskTitle('');
    setAskContent('');
    setShowAskModal(true);
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitStudentQuestion(networkData, currentUser, {
      groupId: askGroupId || networkData.consultationGroups[0]?.id || '',
      title: askTitle,
      content: askContent,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setShowAskModal(false);
    setStudentTab('questions');
    onNotify('Đã gửi câu hỏi tới cố vấn của nhóm.');
  };

  const handleRespondProposal = (req: RecommendationRequest, decision: 'accepted' | 'rejected') => {
    const res = respondToRecommendationRequest(
      networkData,
      currentUser,
      req.id,
      decision,
      studentResponseNote[req.id]
    );
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    if (decision === 'accepted') {
      const stu = networkData.studentProfiles.find((s) => s.userId === currentUser.id);
      if (stu) {
        onApplyAcceptedProposal(stu.linkedAccountId, res.request);
      }
      onNotify('Đã chấp nhận đề xuất và cập nhật danh sách nguyện vọng chính thức.');
    } else {
      onNotify('Đã từ chối đề xuất. Danh sách nguyện vọng của bạn được giữ nguyên.');
    }
  };

  const handleReplyQuestion = (questionId: string) => {
    const text = replyDrafts[questionId] || '';
    const res = answerStudentQuestion(networkData, currentUser, questionId, text);
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setReplyDrafts((prev) => ({ ...prev, [questionId]: '' }));
    onNotify('Đã gửi câu trả lời cho học sinh.');
  };

  const openProposalBuilder = (student: NetworkStudentProfile) => {
    const appState = getStudentAppState(student.linkedAccountId);
    const currentOpts = appState?.options ? appState.options.map((o) => ({ ...o })) : [];
    setProposalStudent(student);
    setDraftProposedOptions(currentOpts);
    setProposalChanges([]);
    setProposalReason('');
    setProposalNote('');
    setNewOptUni('');
    setNewOptMajor('');
  };

  const moveProposedOption = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draftProposedOptions.length) return;
    const next = [...draftProposedOptions];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setDraftProposedOptions(next);
    setProposalChanges((prev) => [
      ...prev,
      { type: 'reorder', summary: `Di chuyển "${item.major}" từ vị trí ${idx + 1} → ${target + 1}` },
    ]);
  };

  const removeProposedOption = (idx: number) => {
    const item = draftProposedOptions[idx];
    setDraftProposedOptions((prev) => prev.filter((_, i) => i !== idx));
    setProposalChanges((prev) => [
      ...prev,
      { type: 'remove', summary: `Đề xuất bỏ "${item.major} (${item.university})"` },
    ]);
  };

  const addProposedOption = () => {
    if (!newOptUni.trim() || !newOptMajor.trim()) return;
    const today = todayISO();
    const added: AdmissionOption = {
      id: `opt-prop-${Date.now()}`,
      university: newOptUni.trim(),
      major: newOptMajor.trim(),
      method: ADMISSION_METHODS[0],
      combo: newOptCombo,
      benchmarkScore: 25.0,
      strengthTags: [],
      reason: 'Đề xuất bổ sung từ cố vấn',
      pros: '',
      cons: '',
      interest: 4,
      fit: 4,
      status: 'considering',
      startDate: today,
      decidedDate: '',
      scores: {
        interest: 4,
        fit: 4,
        finance: 3,
        location: 3,
        quality: 3,
        career: 3,
        competition: 3,
        custom: 3,
      },
      compareNote: '',
      statusHistory: [
        { date: today, from: '', to: 'considering', reason: `Được cố vấn ${currentUser.fullName} đề xuất.` },
      ],
    };
    setDraftProposedOptions((prev) => [...prev, added]);
    setProposalChanges((prev) => [
      ...prev,
      { type: 'add', summary: `Đề xuất thêm "${added.major} (${added.university})"` },
    ]);
    setNewOptUni('');
    setNewOptMajor('');
  };

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalStudent) return;
    const beforeState = getStudentAppState(proposalStudent.linkedAccountId);
    const res = createRecommendationRequest(networkData, currentUser, {
      studentId: proposalStudent.userId,
      beforeOptions: beforeState?.options || [],
      proposedOptions: draftProposedOptions,
      changes: proposalChanges.length
        ? proposalChanges
        : [{ type: 'update', summary: 'Đề xuất xem xét lại thứ tự ưu tiên' }],
      reason: proposalReason,
      advisorNote: proposalNote,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setProposalStudent(null);
    setAdvisorTab('proposals');
    onNotify(`Đã gửi đề xuất điều chỉnh nguyện vọng tới ${proposalStudent.fullName}.`);
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveConsultationGroup(networkData, currentUser, {
      id: editingGroupId,
      name: grpName,
      majorGroup: grpMajor,
      description: grpDesc,
      school: grpSchool,
      province: grpProvince,
      region: grpRegion,
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: grpStatus,
      faqs: editingGroupId
        ? networkData.consultationGroups.find((g) => g.id === editingGroupId)?.faqs || []
        : [],
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setShowGroupForm(false);
    setEditingGroupId(undefined);
    setGrpName('');
    setGrpDesc('');
    onNotify(editingGroupId ? 'Đã cập nhật nhóm tư vấn.' : 'Đã tạo nhóm tư vấn mới.');
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = assignAdvisorToStudent(networkData, currentUser, {
      advisorId: assignAdvisorId,
      studentId: assignStudentId,
      groupId: assignGroupId,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    onNotify('Đã phân công cố vấn thành công.');
  };

  const openEditGroup = (g: ConsultationGroup) => {
    setEditingGroupId(g.id);
    setGrpName(g.name);
    setGrpMajor(g.majorGroup);
    setGrpDesc(g.description);
    setGrpSchool(g.school);
    setGrpProvince(g.province);
    setGrpRegion(g.region);
    setGrpStatus(g.status);
    setShowGroupForm(true);
  };

  // Coordinator derived stats
  const uniqueSchools = Array.from(
    new Set(networkData.studentProfiles.map((s) => s.school))
  );
  const connectedStudentIds = new Set(networkData.advisorAssignments.map((a) => a.studentId));
  const filteredCoordStudents = networkData.studentProfiles.filter((s) => {
    const q = filterSearch.trim().toLowerCase();
    if (q && ![s.fullName, s.school, s.province, s.region].some((f) => f.toLowerCase().includes(q)))
      return false;
    if (filterSchool !== 'all' && s.school !== filterSchool) return false;
    if (filterProvince !== 'all' && s.province !== filterProvince) return false;
    if (filterRegion !== 'all' && s.region !== filterRegion) return false;
    if (filterMajor !== 'all' && !s.interestedMajorGroups.includes(filterMajor)) return false;
    const isConnected = connectedStudentIds.has(s.userId);
    if (filterStatus === 'connected' && !isConnected) return false;
    if (filterStatus === 'unconnected' && isConnected) return false;
    return true;
  });

  const selectedStudentProfile = selectedStudentId
    ? scopedStudents.find((s) => s.userId === selectedStudentId) || null
    : null;
  const selectedStudentAppState = selectedStudentProfile
    ? getStudentAppState(selectedStudentProfile.linkedAccountId)
    : null;

  return (
    <div className="space-y-5">
      {/* Header Blueberry-Blue */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/90 p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </button>
          ) : (
            <span className="text-xs font-semibold text-stone-300">
              {currentUser.school} · {currentUser.region}
            </span>
          )}

          <button
            type="button"
            onClick={() => onOpenHandbook()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-stone-900 shadow-xs hover:bg-amber-50"
          >
            <BookOpen className="h-4 w-4" />
            Mở Sổ tay hỏi – đáp
          </button>
        </div>

        <div className="mt-4">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Mạng lưới cố vấn – Kết nối người trong cuộc
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-stone-300">
            {currentUser.role === 'student' &&
              'Tham gia nhóm tư vấn theo ngành, gửi câu hỏi cho cố vấn và duyệt đề xuất điều chỉnh nguyện vọng.'}
            {currentUser.role === 'advisor' &&
              `Bảng điều khiển dành riêng cho Cố vấn · Phạm vi truy cập: ${currentUser.school} (${currentUser.region}).`}
            {currentUser.role === 'coordinator' &&
              'Bảng điều phối tổng thể mạng lưới cố vấn, phân công học sinh (10–15 HS / 1–2 cố vấn mỗi nhóm).'}
          </p>
        </div>
      </div>

      {/* ================== STUDENT VIEW ================== */}
      {currentUser.role === 'student' && (
        <div className="space-y-4">
          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
            {(
              [
                ['groups', `Nhóm tư vấn (${networkData.consultationGroups.filter((g) => g.status === 'open').length})`],
                ['questions', `Câu hỏi đã gửi (${visibleQuestions.length})`],
                ['proposals', `Đề xuất cố vấn (${myStudentProposals.filter((p) => p.status === 'pending').length} mới)`],
                ['history', `Lịch sử thay đổi (${myDecisionHistory.length})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStudentTab(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  studentTab === k
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {studentTab === 'groups' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {networkData.consultationGroups.map((group) => {
                const members = networkData.groupMembers.filter((m) => m.groupId === group.id);
                const studentCount = members.filter((m) => m.roleInGroup === 'student').length;
                const advMembers = members
                  .filter((m) => m.roleInGroup === 'advisor')
                  .map((m) => networkData.advisorProfiles.find((a) => a.userId === m.userId))
                  .filter(Boolean);
                const isJoined = members.some((m) => m.userId === currentUser.id);

                return (
                  <article
                    key={group.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 ${
                      isJoined ? 'border-amber-400 bg-amber-50/30' : 'border-stone-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                        <span className="font-bold text-orange-700">{group.majorGroup}</span>
                        <span className="tabular-nums">
                          {studentCount}/{group.targetStudentsMax} học sinh · {advMembers.length} cố vấn
                          {group.status === 'closed' ? ' · Đã đóng' : ''}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-extrabold text-stone-900">
                        {group.name}
                      </h3>
                      <p className="mt-1 text-sm text-stone-600">{group.description}</p>

                      {advMembers.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-stone-100 pt-3">
                          <div className="text-[11px] font-bold text-stone-500">
                            Cố vấn phụ trách nhóm
                          </div>
                          {advMembers.map(
                            (adv) =>
                              adv && (
                                <div key={adv.userId} className="text-xs text-stone-700">
                                  <strong className="text-stone-900">{adv.fullName}</strong> ·{' '}
                                  {adv.university} · {adv.graduationYear}
                                  <p className="mt-0.5 text-stone-500">{adv.bio}</p>
                                </div>
                              )
                          )}
                        </div>
                      )}

                      {group.faqs.length > 0 && (
                        <div className="mt-3 border-t border-stone-100 pt-3">
                          <div className="text-[11px] font-bold text-stone-500">
                            Câu hỏi thường gặp
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-stone-600">
                            {group.faqs.map((faq) => (
                              <li key={faq}>{faq}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleJoinGroup(group.id)}
                        disabled={group.status === 'closed' && !isJoined}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors disabled:opacity-50 ${
                          isJoined
                            ? 'border border-amber-300 bg-white text-orange-700 hover:bg-amber-50'
                            : 'bg-orange-600 text-white hover:bg-orange-700'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {isJoined ? 'Đang tham gia (Rời nhóm)' : 'Tham gia nhóm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAsk(group.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-orange-700" />
                        Gửi câu hỏi
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenHandbook(group.majorGroup)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Xem chia sẻ
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {studentTab === 'questions' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleOpenAsk(networkData.consultationGroups[0]?.id || '')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                >
                  <Plus className="h-4 w-4" />
                  Đặt câu hỏi mới
                </button>
              </div>
              {visibleQuestions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-sm text-stone-500">
                  Bạn chưa gửi câu hỏi nào cho cố vấn.
                </div>
              ) : (
                visibleQuestions.map((q) => (
                  <div key={q.id} className="rounded-2xl border border-stone-200 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-orange-700">{q.majorGroup}</span>
                      <span
                        className={`font-bold ${
                          q.status === 'answered' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {q.status === 'answered' ? 'Đã trả lời' : 'Chờ cố vấn phản hồi'} ·{' '}
                        {formatDateVN(q.createdAt)}
                      </span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-stone-900">{q.title}</h4>
                    <p className="mt-1 text-sm text-stone-600">{q.content}</p>
                    {q.answer && (
                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-sm text-stone-800">
                        <div className="text-xs font-bold text-stone-900">
                          Phản hồi từ {q.answeredByName} · {formatDateVN(q.answeredAt)}
                        </div>
                        <p className="mt-1">{q.answer}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {studentTab === 'proposals' && (
            <div className="space-y-4">
              {myStudentProposals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-sm text-stone-500">
                  Chưa có đề xuất điều chỉnh nguyện vọng nào từ cố vấn.
                </div>
              ) : (
                myStudentProposals.map((req) => (
                  <div
                    key={req.id}
                    className={`rounded-2xl border p-5 ${
                      req.status === 'pending'
                        ? 'border-amber-400 bg-amber-50/30'
                        : 'border-stone-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-extrabold text-stone-900">
                        Cố vấn {req.advisorName} đã gửi cho bạn một đề xuất điều chỉnh nguyện vọng.
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          req.status === 'accepted'
                            ? 'text-emerald-700'
                            : req.status === 'rejected'
                            ? 'text-rose-700'
                            : 'text-orange-700'
                        }`}
                      >
                        {req.status === 'accepted'
                          ? 'Đã chấp nhận'
                          : req.status === 'rejected'
                          ? 'Đã từ chối'
                          : 'Đang chờ bạn xác nhận'}{' '}
                        · {formatDateVN(req.createdAt)}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs">
                        <div className="mb-2 font-bold text-stone-500">
                          Nguyện vọng trước điều chỉnh
                        </div>
                        <ol className="list-decimal space-y-1 pl-4 text-stone-700">
                          {req.beforeOptions.length ? (
                            req.beforeOptions.map((o) => (
                              <li key={o.id}>
                                <strong>{o.major}</strong> – {o.university}
                              </li>
                            ))
                          ) : (
                            <li>Danh sách trống</li>
                          )}
                        </ol>
                      </div>
                      <div className="rounded-xl border border-amber-200 bg-white p-3.5 text-xs">
                        <div className="mb-2 font-bold text-orange-700">
                          Nguyện vọng được đề xuất
                        </div>
                        <ol className="list-decimal space-y-1 pl-4 text-stone-900">
                          {req.proposedOptions.length ? (
                            req.proposedOptions.map((o) => (
                              <li key={o.id}>
                                <strong>{o.major}</strong> – {o.university}
                              </li>
                            ))
                          ) : (
                            <li>Danh sách trống</li>
                          )}
                        </ol>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-stone-700">
                      <div>
                        <strong className="text-stone-900">Lý do điều chỉnh: </strong>
                        {req.reason}
                      </div>
                      {req.advisorNote && (
                        <div>
                          <strong className="text-stone-900">Nhận xét của cố vấn: </strong>
                          {req.advisorNote}
                        </div>
                      )}
                    </div>

                    {req.status === 'pending' && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-3">
                        <input
                          type="text"
                          value={studentResponseNote[req.id] || ''}
                          onChange={(e) =>
                            setStudentResponseNote((prev) => ({
                              ...prev,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Ghi chú phản hồi (không bắt buộc)..."
                          className="min-w-[200px] flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRespondProposal(req, 'accepted')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Chấp nhận đề xuất
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespondProposal(req, 'rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Từ chối đề xuất
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {studentTab === 'history' && (
            <div className="space-y-3">
              {myDecisionHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center text-sm text-stone-500">
                  Chưa có lịch sử điều chỉnh quyết định từ cố vấn hoặc sổ tay.
                </div>
              ) : (
                myDecisionHistory.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                      <span className="font-bold text-orange-700">
                        {item.source === 'advisor_proposal'
                          ? 'Đề xuất cố vấn'
                          : item.source === 'handbook_reflection'
                          ? 'Sổ tay hỏi – đáp'
                          : 'Tự điều chỉnh'}
                      </span>
                      <span className="tabular-nums">{formatDateVN(item.date)}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-stone-900">{item.title}</div>
                    <p className="mt-0.5 text-xs text-stone-600">{item.detail}</p>
                    {item.beforeSummary && (
                      <div className="mt-2 text-xs text-stone-500">
                        <div>Trước: {item.beforeSummary}</div>
                        <div>Sau: {item.afterSummary}</div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* ================== ADVISOR DASHBOARD ================== */}
      {currentUser.role === 'advisor' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-xs text-stone-500">Học sinh trong phạm vi</div>
              <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
                {scopedStudents.length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-xs text-stone-500">Nhóm ngành phụ trách</div>
              <div className="mt-1 text-2xl font-extrabold text-orange-700 tabular-nums">
                {
                  networkData.groupMembers.filter(
                    (m) => m.userId === currentUser.id && m.roleInGroup === 'advisor'
                  ).length
                }
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-xs text-stone-500">Câu hỏi chưa trả lời</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
                {visibleQuestions.filter((q) => q.status === 'open').length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-xs text-stone-500">Đề xuất chờ xác nhận</div>
              <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
                {myAdvisorProposals.filter((p) => p.status === 'pending').length}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-xs text-stone-900">
            <strong>Giới hạn phân quyền tự động:</strong> Bạn chỉ xem được học sinh thuộc{' '}
            <strong>{currentUser.school}</strong> ({currentUser.region}). Không thể xem học sinh
            ngoài phạm vi, không thể sửa điểm số/hồ sơ và không thể tự ý đổi nguyện vọng chính thức.
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
            {(
              [
                ['students', `Danh sách học sinh (${scopedStudents.length})`],
                ['questions', `Câu hỏi cần trả lời (${visibleQuestions.length})`],
                ['proposals', `Đề xuất đã gửi (${myAdvisorProposals.length})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAdvisorTab(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                  advisorTab === k ? 'bg-orange-600 text-white shadow-xs' : 'text-stone-600'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {advisorTab === 'students' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-5">
                {scopedStudents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center text-sm text-stone-500">
                    Chưa có học sinh nào thuộc {currentUser.school} ({currentUser.region}).
                  </div>
                ) : (
                  scopedStudents.map((stu) => {
                    const active = selectedStudentId === stu.userId;
                    return (
                      <button
                        key={stu.userId}
                        type="button"
                        onClick={() => setSelectedStudentId(stu.userId)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-amber-500 bg-amber-50/60'
                            : 'border-stone-200 bg-white hover:border-amber-300'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold text-stone-900">{stu.fullName}</div>
                          <div className="text-xs text-stone-500">
                            {stu.grade} · {stu.school}
                          </div>
                          <div className="mt-1 text-[11px] font-semibold text-orange-700">
                            {stu.interestedMajorGroups.join(' · ') || 'Chưa chọn nhóm ngành'}
                          </div>
                        </div>
                        <Users className="h-4 w-4 shrink-0 text-orange-700" />
                      </button>
                    );
                  })
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-7">
                {!selectedStudentProfile ? (
                  <div className="py-12 text-center text-sm text-stone-500">
                    Chọn một học sinh bên trái để xem hồ sơ chia sẻ, nguyện vọng hiện tại và tạo đề
                    xuất tư vấn.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3">
                      <div>
                        <h4 className="text-lg font-extrabold text-stone-900">
                          {selectedStudentProfile.fullName}
                        </h4>
                        <p className="text-xs text-stone-500">
                          {selectedStudentProfile.grade} · {selectedStudentProfile.school} ·{' '}
                          {selectedStudentProfile.region}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAdvisorAnalysisStudent(selectedStudentProfile)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-bold text-stone-900 hover:bg-amber-100"
                        >
                          <FileBarChart2 className="h-4 w-4 text-orange-600" />
                          Xem hồ sơ phân tích
                        </button>
                        <button
                          type="button"
                          onClick={() => openProposalBuilder(selectedStudentProfile)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                        >
                          <ClipboardList className="h-4 w-4" />
                          Tạo đề xuất điều chỉnh nguyện vọng
                        </button>
                      </div>
                    </div>

                    {advisorAnalysisStudent &&
                      advisorAnalysisStudent.userId === selectedStudentProfile.userId && (
                        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 p-4 backdrop-blur-xs">
                          <div className="mx-auto max-w-6xl">
                            <StudentAnalysisReportView
                              currentUser={currentUser}
                              studentProfile={advisorAnalysisStudent}
                              studentEmail={
                                networkData.users.find((u) => u.id === advisorAnalysisStudent.userId)
                                  ?.identifier
                              }
                              appState={getStudentAppState(advisorAnalysisStudent.linkedAccountId)}
                              networkData={networkData}
                              defaultAnonymous={false}
                              onBack={() => setAdvisorAnalysisStudent(null)}
                              backLabel="Đóng hồ sơ phân tích"
                              onNotify={onNotify}
                            />
                          </div>
                        </div>
                      )}

                    {selectedStudentAppState && (
                      <>
                        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                          <div className="rounded-xl bg-stone-50 p-3">
                            <div className="text-stone-500">GPA (10/11/12)</div>
                            <div className="mt-0.5 font-bold text-stone-900 tabular-nums">
                              {[
                                selectedStudentAppState.academicProfile.gpaByGrade.grade10 ?? '—',
                                selectedStudentAppState.academicProfile.gpaByGrade.grade11 ?? '—',
                                selectedStudentAppState.academicProfile.gpaByGrade.grade12 ?? '—',
                              ].join(' / ')}
                            </div>
                          </div>
                          <div className="rounded-xl bg-stone-50 p-3">
                            <div className="text-stone-500">Chứng chỉ</div>
                            <div className="mt-0.5 font-bold text-stone-900">
                              {selectedStudentAppState.academicProfile.certificates.ielts
                                ? `IELTS ${selectedStudentAppState.academicProfile.certificates.ielts}`
                                : 'Chưa có'}
                            </div>
                          </div>
                          <div className="rounded-xl bg-stone-50 p-3">
                            <div className="text-stone-500">Nhóm ngành quan tâm</div>
                            <div className="mt-0.5 font-bold text-orange-700">
                              {selectedStudentProfile.interestedMajorGroups.length} nhóm
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="mb-2 text-xs font-bold text-stone-700">
                            Danh sách nguyện vọng hiện tại (chỉ xem – không được tự sửa)
                          </div>
                          {selectedStudentAppState.options.length === 0 ? (
                            <p className="text-xs text-stone-500">Chưa có nguyện vọng nào.</p>
                          ) : (
                            <div className="divide-y divide-stone-100 rounded-xl border border-stone-200">
                              {selectedStudentAppState.options.map((o, idx) => (
                                <div
                                  key={o.id}
                                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                                >
                                  <div>
                                    <strong className="text-stone-900">
                                      {idx + 1}. {o.major}
                                    </strong>{' '}
                                    – <span className="text-stone-600">{o.university}</span>
                                  </div>
                                  <span className={`font-bold ${STATUS_META[o.status].textClass}`}>
                                    {STATUS_META[o.status].label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    <div>
                      <div className="mb-2 text-xs font-bold text-stone-700">
                        Câu hỏi & lịch sử tư vấn của học sinh này
                      </div>
                      {networkData.questions.filter(
                        (q) => q.studentId === selectedStudentProfile.userId
                      ).length === 0 ? (
                        <p className="text-xs text-stone-500">Chưa có câu hỏi nào.</p>
                      ) : (
                        networkData.questions
                          .filter((q) => q.studentId === selectedStudentProfile.userId)
                          .map((q) => (
                            <div key={q.id} className="mb-2 rounded-xl bg-stone-50 p-3 text-xs">
                              <div className="font-bold text-stone-900">{q.title}</div>
                              <p className="mt-0.5 text-stone-600">{q.content}</p>
                              {q.answer && (
                                <p className="mt-1.5 font-medium text-stone-900">
                                  Đã trả lời: {q.answer}
                                </p>
                              )}
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {advisorTab === 'questions' && (
            <div className="space-y-3">
              {visibleQuestions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
                  Không có câu hỏi nào trong phạm vi phụ trách.
                </div>
              ) : (
                visibleQuestions.map((q) => (
                  <div key={q.id} className="rounded-2xl border border-stone-200 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                      <span>
                        <strong className="text-stone-900">{q.studentName}</strong> · {q.majorGroup}
                      </span>
                      <span
                        className={`font-bold ${
                          q.status === 'answered' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {q.status === 'answered' ? 'Đã trả lời' : 'Chưa trả lời'}
                      </span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-stone-900">{q.title}</h4>
                    <p className="mt-1 text-sm text-stone-600">{q.content}</p>

                    {q.answer ? (
                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs text-stone-800">
                        <strong>Phản hồi của {q.answeredByName}:</strong> {q.answer}
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={replyDrafts[q.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Nhập câu trả lời và chia sẻ kinh nghiệm thực tế..."
                          className="min-w-[240px] flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleReplyQuestion(q.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Gửi trả lời
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {advisorTab === 'proposals' && (
            <div className="space-y-3">
              {myAdvisorProposals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
                  Bạn chưa gửi đề xuất điều chỉnh nguyện vọng nào.
                </div>
              ) : (
                myAdvisorProposals.map((req) => (
                  <div key={req.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-stone-900">
                        Gửi tới: {req.studentName} · {formatDateVN(req.createdAt)}
                      </span>
                      <span
                        className={`font-bold ${
                          req.status === 'accepted'
                            ? 'text-emerald-700'
                            : req.status === 'rejected'
                            ? 'text-rose-700'
                            : 'text-orange-700'
                        }`}
                      >
                        {req.status === 'accepted'
                          ? 'Học sinh đã chấp nhận'
                          : req.status === 'rejected'
                          ? 'Học sinh đã từ chối'
                          : 'Đang chờ học sinh xác nhận'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">Lý do: {req.reason}</p>
                    <ul className="mt-1.5 list-disc pl-4 text-xs text-stone-700">
                      {req.changes.map((c, idx) => (
                        <li key={idx}>{c.summary}</li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* ================== COORDINATOR DASHBOARD ================== */}
      {currentUser.role === 'coordinator' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">Tổng học sinh</div>
              <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
                {networkData.studentProfiles.length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">Tổng cố vấn</div>
              <div className="mt-1 text-2xl font-extrabold text-orange-700 tabular-nums">
                {advisorUsers.length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">Nhóm tư vấn</div>
              <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
                {networkData.consultationGroups.length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">HS chưa kết nối</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
                {
                  networkData.studentProfiles.filter((s) => !connectedStudentIds.has(s.userId))
                    .length
                }
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">Câu hỏi chưa đáp</div>
              <div className="mt-1 text-2xl font-extrabold text-rose-600 tabular-nums">
                {networkData.questions.filter((q) => q.status === 'open').length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-[11px] text-stone-500">Đề xuất chờ duyệt</div>
              <div className="mt-1 text-2xl font-extrabold text-orange-700 tabular-nums">
                {networkData.recommendationRequests.filter((r) => r.status === 'pending').length}
              </div>
            </div>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
            {(
              [
                ['telemetry', 'Theo dõi Telemetry (Cloud)'],
                ['analysis', 'Hồ sơ phân tích học sinh'],
                ['students', 'Danh sách học sinh'],
                ['groups', 'Nhóm tư vấn'],
                ['assignments', 'Phân công cố vấn'],
                ['proposals', `Đề xuất (${networkData.recommendationRequests.length})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCoordTab(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                  coordTab === k ? 'bg-orange-600 text-white shadow-xs' : 'text-stone-600'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {coordTab === 'telemetry' && <TelemetryDashboardPanel />}

          {coordTab === 'analysis' && (
            <CoordinatorProfilesPanel
              currentUser={currentUser}
              networkData={networkData}
              getStudentAppState={getStudentAppState}
              onUpdateNetworkData={onUpdateNetworkData}
              onNotify={onNotify}
            />
          )}

          {coordTab === 'students' && (
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    placeholder="Tìm học sinh, trường, khu vực..."
                    className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-xs focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <select
                  value={filterSchool}
                  onChange={(e) => setFilterSchool(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="all">Tất cả trường</option>
                  {uniqueSchools.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={filterProvince}
                  onChange={(e) => setFilterProvince(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="all">Tất cả tỉnh/TP</option>
                  {VIETNAM_PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="all">Tất cả khu vực</option>
                  {VIETNAM_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  value={filterMajor}
                  onChange={(e) => setFilterMajor(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="all">Tất cả nhóm ngành</option>
                  {MAJOR_GROUPS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                  className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="connected">Đã kết nối cố vấn</option>
                  <option value="unconnected">Chưa kết nối cố vấn</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 font-bold text-stone-600">
                      <th className="px-4 py-3">Học sinh</th>
                      <th className="px-4 py-3">Trường THPT & Khu vực</th>
                      <th className="px-4 py-3">Nhóm ngành quan tâm</th>
                      <th className="px-4 py-3">Trạng thái tư vấn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredCoordStudents.map((s) => {
                      const asgs = networkData.advisorAssignments.filter(
                        (a) => a.studentId === s.userId
                      );
                      return (
                        <tr key={s.userId} className="hover:bg-amber-50/30">
                          <td className="px-4 py-3">
                            <div className="font-bold text-stone-900">{s.fullName}</div>
                            <div className="text-stone-500">{s.grade}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div>{s.school}</div>
                            <div className="text-stone-500">
                              {s.province} · {s.region}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-stone-700">
                            {s.interestedMajorGroups.join(', ') || 'Chưa chọn'}
                          </td>
                          <td className="px-4 py-3">
                            {asgs.length > 0 ? (
                              <span className="font-bold text-emerald-700">
                                Đã kết nối ({asgs.length} phân công)
                              </span>
                            ) : (
                              <span className="font-bold text-amber-700">Chưa kết nối cố vấn</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {coordTab === 'groups' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setEditingGroupId(undefined);
                    setGrpName('');
                    setGrpDesc('');
                    setGrpMajor(MAJOR_GROUPS[0]);
                    setGrpStatus('open');
                    setShowGroupForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                >
                  <Plus className="h-4 w-4" />
                  Tạo nhóm tư vấn mới
                </button>
              </div>

              {showGroupForm && (
                <form
                  onSubmit={handleSaveGroup}
                  className="space-y-3 rounded-2xl border border-amber-200 bg-white p-5"
                >
                  <h4 className="text-sm font-bold text-stone-900">
                    {editingGroupId ? 'Chỉnh sửa nhóm tư vấn' : 'Tạo nhóm tư vấn (10–15 HS / 1–2 cố vấn)'}
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={grpName}
                      onChange={(e) => setGrpName(e.target.value)}
                      placeholder="Tên nhóm tư vấn *"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <select
                      value={grpMajor}
                      onChange={(e) => setGrpMajor(e.target.value)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      {MAJOR_GROUPS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={grpSchool}
                      onChange={(e) => setGrpSchool(e.target.value)}
                      placeholder="Trường THPT"
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <select
                      value={grpStatus}
                      onChange={(e) => setGrpStatus(e.target.value as 'open' | 'closed')}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="open">Đang mở</option>
                      <option value="closed">Đã đóng</option>
                    </select>
                    <textarea
                      rows={2}
                      value={grpDesc}
                      onChange={(e) => setGrpDesc(e.target.value)}
                      placeholder="Mô tả nội dung tư vấn..."
                      className="rounded-xl border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowGroupForm(false)}
                      className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-bold text-stone-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      Lưu nhóm
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {networkData.consultationGroups.map((g) => {
                  const members = networkData.groupMembers.filter((m) => m.groupId === g.id);
                  const stuCnt = members.filter((m) => m.roleInGroup === 'student').length;
                  const advCnt = members.filter((m) => m.roleInGroup === 'advisor').length;
                  return (
                    <div
                      key={g.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span className="font-bold text-orange-700">{g.majorGroup}</span>
                          <span
                            className={`font-bold ${
                              g.status === 'open' ? 'text-emerald-700' : 'text-stone-500'
                            }`}
                          >
                            {g.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                          </span>
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-stone-900">{g.name}</h4>
                        <p className="mt-0.5 text-xs text-stone-600 tabular-nums">
                          {stuCnt}/{g.targetStudentsMax} học sinh · {advCnt}/{g.targetAdvisorsMax}{' '}
                          cố vấn · {g.school}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 border-t border-stone-100 pt-2.5">
                        <button
                          type="button"
                          onClick={() => openEditGroup(g)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Sửa / Đóng
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteConsultationGroup(networkData, currentUser, g.id);
                            if (res.ok) {
                              onUpdateNetworkData(res.nextData);
                              onNotify('Đã xóa nhóm tư vấn.');
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {coordTab === 'assignments' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAssignSubmit}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-200 bg-white p-5 sm:grid-cols-4"
              >
                <select
                  value={assignAdvisorId}
                  onChange={(e) => setAssignAdvisorId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Chọn cố vấn *</option>
                  {advisorUsers.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.fullName} ({a.school})
                    </option>
                  ))}
                </select>
                <select
                  value={assignStudentId}
                  onChange={(e) => setAssignStudentId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Chọn học sinh *</option>
                  {networkData.studentProfiles.map((s) => (
                    <option key={s.userId} value={s.userId}>
                      {s.fullName} ({s.school})
                    </option>
                  ))}
                </select>
                <select
                  value={assignGroupId}
                  onChange={(e) => setAssignGroupId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Chọn nhóm tư vấn *</option>
                  {networkData.consultationGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Phân công
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 font-bold text-stone-600">
                      <th className="px-4 py-3">Cố vấn</th>
                      <th className="px-4 py-3">Học sinh</th>
                      <th className="px-4 py-3">Nhóm ngành</th>
                      <th className="px-4 py-3">Phạm vi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {networkData.advisorAssignments.map((a) => {
                      const adv = networkData.users.find((u) => u.id === a.advisorId);
                      const stu = networkData.studentProfiles.find((s) => s.userId === a.studentId);
                      return (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-bold text-stone-900">{adv?.fullName}</td>
                          <td className="px-4 py-3">{stu?.fullName}</td>
                          <td className="px-4 py-3 text-orange-700">{a.majorGroup}</td>
                          <td className="px-4 py-3 text-stone-500">
                            {a.school} · {a.region}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {coordTab === 'proposals' && (
            <div className="space-y-3">
              {networkData.recommendationRequests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
                  Chưa có đề xuất điều chỉnh nguyện vọng nào trong hệ thống.
                </div>
              ) : (
                networkData.recommendationRequests.map((req) => (
                  <div key={req.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-stone-900">
                        {req.advisorName} → {req.studentName}
                      </span>
                      <span
                        className={`font-bold ${
                          req.status === 'accepted'
                            ? 'text-emerald-700'
                            : req.status === 'rejected'
                            ? 'text-rose-700'
                            : 'text-orange-700'
                        }`}
                      >
                        {req.status === 'accepted'
                          ? 'Đã chấp nhận'
                          : req.status === 'rejected'
                          ? 'Đã từ chối'
                          : 'Chờ học sinh xác nhận'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">{req.reason}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal gửi câu hỏi của Học sinh */}
      {showAskModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
          onClick={() => setShowAskModal(false)}
        >
          <form
            onSubmit={handleSendQuestion}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h4 className="text-base font-bold text-stone-900">Gửi câu hỏi cho cố vấn</h4>
              <button type="button" onClick={() => setShowAskModal(false)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Nhóm tư vấn</label>
              <select
                value={askGroupId}
                onChange={(e) => setAskGroupId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {networkData.consultationGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Tiêu đề câu hỏi *</label>
              <input
                type="text"
                value={askTitle}
                onChange={(e) => setAskTitle(e.target.value)}
                placeholder="VD: Băn khoăn về học phí và cơ hội thực tập năm 3"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Nội dung chi tiết *</label>
              <textarea
                rows={4}
                value={askContent}
                onChange={(e) => setAskContent(e.target.value)}
                placeholder="Mô tả điều bạn đang phân vân..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAskModal(false)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                Gửi câu hỏi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal tạo đề xuất điều chỉnh nguyện vọng (Advisor) */}
      {proposalStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={() => setProposalStudent(null)}
        >
          <form
            onSubmit={handleSubmitProposal}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-amber-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-stone-100 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-stone-900">
                  Đề xuất điều chỉnh nguyện vọng cho {proposalStudent.fullName}
                </h4>
                <p className="text-xs text-stone-500">
                  Đề xuất sẽ được lưu thành bản riêng. Chỉ cập nhật chính thức khi học sinh bấm Chấp
                  nhận.
                </p>
              </div>
              <button type="button" onClick={() => setProposalStudent(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-700">
                Danh sách nguyện vọng đề xuất (sắp xếp / xóa)
              </div>
              {draftProposedOptions.map((o, idx) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
                >
                  <div>
                    <strong className="text-stone-900">
                      {idx + 1}. {o.major}
                    </strong>{' '}
                    – {o.university} ({o.combo})
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveProposedOption(idx, -1)}
                      className="rounded border border-stone-300 bg-white p-1 hover:bg-amber-50"
                      title="Đưa lên"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProposedOption(idx, 1)}
                      className="rounded border border-stone-300 bg-white p-1 hover:bg-amber-50"
                      title="Đưa xuống"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProposedOption(idx)}
                      className="rounded border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                      title="Đề xuất bỏ"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Thêm nguyện vọng đề xuất */}
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-3 sm:grid-cols-4">
              <input
                type="text"
                value={newOptMajor}
                onChange={(e) => setNewOptMajor(e.target.value)}
                placeholder="Ngành đề xuất thêm"
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newOptUni}
                onChange={(e) => setNewOptUni(e.target.value)}
                placeholder="Trường đại học"
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <select
                value={newOptCombo}
                onChange={(e) => setNewOptCombo(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs"
              >
                {ADMISSION_COMBOS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addProposedOption}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm vào đề xuất
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Lý do điều chỉnh *
              </label>
              <textarea
                rows={2}
                value={proposalReason}
                onChange={(e) => setProposalReason(e.target.value)}
                placeholder="Nêu rõ căn cứ năng lực, mức độ an toàn hoặc sự phù hợp sở thích..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Nhận xét chuyên môn của cố vấn
              </label>
              <textarea
                rows={2}
                value={proposalNote}
                onChange={(e) => setProposalNote(e.target.value)}
                placeholder="Lời khuyên thêm giúp học sinh tự tin hơn..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProposalStudent(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                Gửi đề xuất tới học sinh
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
