import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  GraduationCap,
  Plus,
  Search,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AuthUser,
  ConfidenceRecord,
  HANDBOOK_TOPICS,
  HandbookEntry,
  MAJOR_GROUPS,
  NetworkDataSnapshot,
} from '../types/network';
import { AdmissionOption, JournalEntry } from '../types/unichoice';
import {
  deleteHandbookEntry,
  getVisibleHandbookEntries,
  moderateHandbookEntry,
  recordConfidenceReflection,
  submitHandbookEntry,
  toggleHandbookFavorite,
} from '../utils/networkStore';
import { formatDateVN, todayISO } from '../utils/storage';

const STATUS_LABELS: Record<HandbookEntry['status'], { label: string; className: string }> = {
  published: { label: 'Đã xuất bản', className: 'text-emerald-700' },
  pending: { label: 'Chờ duyệt', className: 'text-amber-700' },
  rejected: { label: 'Cần chỉnh sửa', className: 'text-rose-700' },
};

export const HandbookView: React.FC<{
  currentUser: AuthUser;
  networkData: NetworkDataSnapshot;
  studentOptions?: AdmissionOption[];
  initialEntryId?: string | null;
  initialMajorFilter?: string;
  onUpdateNetworkData: (next: NetworkDataSnapshot) => void;
  onSaveJournalReflection?: (entry: JournalEntry) => void;
  onBack?: () => void;
  backLabel?: string;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({
  currentUser,
  networkData,
  studentOptions = [],
  initialEntryId = null,
  initialMajorFilter = 'all',
  onUpdateNetworkData,
  onSaveJournalReflection,
  onBack,
  backLabel = 'Quay lại',
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [majorFilter, setMajorFilter] = useState(initialMajorFilter);
  const [topicFilter, setTopicFilter] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'pending' | 'rejected'>('all');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(initialEntryId);

  // Form đóng góp nội dung (Advisor / Coordinator)
  const [showContribute, setShowContribute] = useState(false);
  const [formMajor, setFormMajor] = useState(MAJOR_GROUPS[0]);
  const [formTopic, setFormTopic] = useState(HANDBOOK_TOPICS[0]);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formAuthor, setFormAuthor] = useState(currentUser.fullName);
  const [formUniversity, setFormUniversity] = useState('');
  const [formMajorDetail, setFormMajorDetail] = useState('');
  const [formYear, setFormYear] = useState('');
  const [formImage, setFormImage] = useState('');
  const [publishDirectly, setPublishDirectly] = useState(currentUser.role === 'coordinator');

  // Form chỉnh sửa kiểm duyệt (Coordinator)
  const [editingEntry, setEditingEntry] = useState<HandbookEntry | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [editReviewNote, setEditReviewNote] = useState('');

  // Form đánh giá lại mức độ tự tin (Student)
  const [reflectingEntry, setReflectingEntry] = useState<HandbookEntry | null>(null);
  const [beforeScore, setBeforeScore] = useState(3);
  const [afterScore, setAfterScore] = useState(4);
  const [optionName, setOptionName] = useState('');
  const [learnedNote, setLearnedNote] = useState('');
  const [hesitationNote, setHesitationNote] = useState('');
  const [continueChoice, setContinueChoice] = useState('Tiếp tục cân nhắc');
  const [adjustWishChoice, setAdjustWishChoice] = useState('Giữ nguyên thứ tự hiện tại');

  const visibleEntries = useMemo(
    () => getVisibleHandbookEntries(networkData, currentUser),
    [networkData, currentUser]
  );

  const favoriteIds = useMemo(
    () =>
      new Set(
        networkData.handbookFavorites
          .filter((f) => f.userId === currentUser.id)
          .map((f) => f.entryId)
      ),
    [networkData.handbookFavorites, currentUser.id]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleEntries.filter((e) => {
      if (majorFilter !== 'all' && e.majorGroup !== majorFilter) return false;
      if (topicFilter !== 'all' && e.topic !== topicFilter) return false;
      if (onlyFavorites && !favoriteIds.has(e.id)) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (
        q &&
        ![e.question, e.answer, e.majorGroup, e.topic, e.university, e.major, e.authorName].some((f) =>
          (f || '').toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [visibleEntries, search, majorFilter, topicFilter, onlyFavorites, statusFilter, favoriteIds]);

  const activeEntry = selectedEntryId
    ? visibleEntries.find((e) => e.id === selectedEntryId) || null
    : null;

  const relatedEntries = activeEntry
    ? visibleEntries
        .filter((e) => e.id !== activeEntry.id && e.majorGroup === activeEntry.majorGroup)
        .slice(0, 3)
    : [];

  const canContribute = currentUser.role === 'advisor' || currentUser.role === 'coordinator';
  const canModerate = currentUser.role === 'coordinator';

  const handleToggleFav = (entryId: string) => {
    const res = toggleHandbookFavorite(networkData, currentUser, entryId);
    onUpdateNetworkData(res.nextData);
    onNotify(res.saved ? 'Đã lưu bài viết vào mục yêu thích.' : 'Đã bỏ lưu bài viết.');
  };

  const handleContributeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitHandbookEntry(networkData, currentUser, {
      majorGroup: formMajor,
      topic: formTopic,
      question: formQuestion,
      answer: formAnswer,
      authorName: formAuthor,
      university: formUniversity,
      major: formMajorDetail,
      cohortOrYear: formYear,
      imageUrl: formImage,
      publishDirectly,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setFormQuestion('');
    setFormAnswer('');
    setFormUniversity('');
    setFormMajorDetail('');
    setFormYear('');
    setFormImage('');
    setShowContribute(false);
    onNotify(
      res.entry.status === 'published'
        ? 'Đã xuất bản bài hỏi – đáp mới lên Sổ tay.'
        : 'Đã gửi bài viết sang trạng thái "Chờ duyệt" để Điều phối viên kiểm duyệt.'
    );
  };

  const handleModerate = (entry: HandbookEntry, action: 'publish' | 'reject') => {
    const res = moderateHandbookEntry(networkData, currentUser, entry.id, action, {
      reviewNote: editReviewNote,
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setEditReviewNote('');
    onNotify(
      action === 'publish'
        ? 'Đã phê duyệt và xuất bản bài viết lên Sổ tay.'
        : 'Đã từ chối bài viết và gửi thông báo phản hồi.'
    );
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    const res = moderateHandbookEntry(networkData, currentUser, editingEntry.id, 'edit', {
      question: editQuestion.trim() || editingEntry.question,
      answer: editAnswer.trim() || editingEntry.answer,
      reviewNote: editReviewNote.trim(),
    });
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    setEditingEntry(null);
    onNotify('Đã cập nhật nội dung bài hỏi – đáp.');
  };

  const handleDelete = (entryId: string) => {
    const res = deleteHandbookEntry(networkData, currentUser, entryId);
    if (!res.ok) {
      onNotify(res.error, true);
      return;
    }
    onUpdateNetworkData(res.nextData);
    if (selectedEntryId === entryId) setSelectedEntryId(null);
    onNotify('Đã xóa bài viết khỏi Sổ tay.');
  };

  const handleOpenReflection = (entry: HandbookEntry) => {
    setReflectingEntry(entry);
    setBeforeScore(3);
    setAfterScore(4);
    setOptionName(
      studentOptions.find((o) =>
        o.major.toLowerCase().includes(entry.majorGroup.split(' ')[0].toLowerCase())
      )?.major || entry.majorGroup
    );
    setLearnedNote('');
    setHesitationNote('');
    setContinueChoice('Tiếp tục cân nhắc');
    setAdjustWishChoice('Giữ nguyên thứ tự hiện tại');
  };

  const handleSubmitReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectingEntry) return;
    const res = recordConfidenceReflection(networkData, currentUser, {
      entryId: reflectingEntry.id,
      entryQuestion: reflectingEntry.question,
      majorGroup: reflectingEntry.majorGroup,
      optionName: optionName.trim() || reflectingEntry.majorGroup,
      beforeScore,
      afterScore,
      learnedNote: learnedNote.trim(),
      hesitationNote: hesitationNote.trim(),
      continueChoice,
      adjustWishChoice,
    });
    onUpdateNetworkData(res.nextData);

    // Đồng bộ trực tiếp sang Nhật ký quyết định hiện có
    if (onSaveJournalReflection) {
      onSaveJournalReflection({
        id: `jrn-hb-${Date.now()}`,
        date: todayISO(),
        title: `Tự đánh giá sau khi đọc Sổ tay: ${reflectingEntry.majorGroup}`,
        optionName: optionName.trim() || reflectingEntry.majorGroup,
        method: 'Tham khảo trải nghiệm thực tế',
        interestReason: learnedNote.trim() || `Đọc bài: "${reflectingEntry.question}"`,
        hesitationFactors: hesitationNote.trim(),
        decisionReason: `${continueChoice} · ${adjustWishChoice}`,
        changeFactors: `Mức tự tin thay đổi từ ${beforeScore}/5 lên ${afterScore}/5`,
        confidence: afterScore,
        confusion: Math.max(1, 6 - afterScore),
        durationMinutes: 15,
        notes: `Ghi nhận từ Sổ tay hỏi – đáp người trong cuộc.`,
      });
    }

    setReflectingEntry(null);
    onNotify('Đã lưu đánh giá lại mức độ tự tin vào Nhật ký quyết định.');
  };

  const myConfidenceRecords: ConfidenceRecord[] = networkData.confidenceRecords.filter(
    (r) => r.studentId === currentUser.id
  );

  const pendingCount = networkData.handbookEntries.filter((e) => e.status === 'pending').length;

  return (
    <div className="space-y-5">
      {/* Header thư viện tri thức số blueberry-blue */}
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
              Thư viện tri thức số · Real Experience Handbook
            </span>
          )}

          {canContribute && (
            <button
              type="button"
              onClick={() => setShowContribute((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-stone-900 shadow-xs hover:bg-amber-50"
            >
              <Plus className="h-4 w-4" />
              {showContribute ? 'Đóng biểu mẫu' : 'Đóng góp bài hỏi – đáp'}
            </button>
          )}
        </div>

        <div className="mt-4">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Sổ tay hỏi – đáp người trong cuộc
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-stone-300">
            Tổng hợp câu hỏi và góc nhìn thực tế về ngành học, chương trình đào tạo, yêu cầu ngoại
            ngữ, chi phí và cơ hội nghề nghiệp giúp học sinh THPT giảm bớt mông lung trước khi chốt
            nguyện vọng.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-stone-300 tabular-nums">
            <span>{visibleEntries.filter((e) => e.status === 'published').length} bài đã xuất bản</span>
            <span>·</span>
            <span>{MAJOR_GROUPS.length - 1} nhóm ngành trọng điểm</span>
            {canModerate && (
              <>
                <span>·</span>
                <span className="font-bold text-amber-200">{pendingCount} bài chờ kiểm duyệt</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Form đóng góp bài viết */}
      {canContribute && showContribute && (
        <form
          onSubmit={handleContributeSubmit}
          className="space-y-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="text-base font-bold text-stone-900">
              {currentUser.role === 'coordinator'
                ? 'Tạo bài hỏi – đáp mới'
                : 'Đóng góp bài hỏi – đáp (sẽ gửi ở trạng thái Chờ duyệt)'}
            </h3>
            <button
              type="button"
              onClick={() => setShowContribute(false)}
              className="text-stone-400 hover:text-stone-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Nhóm ngành *</label>
              <select
                value={formMajor}
                onChange={(e) => setFormMajor(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {MAJOR_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Chủ đề *</label>
              <select
                value={formTopic}
                onChange={(e) => setFormTopic(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              >
                {HANDBOOK_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-stone-700">Câu hỏi *</label>
              <input
                type="text"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="VD: Năm nhất ngành Logistics học những môn nào nặng nhất?"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Câu trả lời chi tiết *
              </label>
              <textarea
                rows={4}
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                placeholder="Chia sẻ rõ ràng, thực tế và khách quan để học sinh dễ hình dung..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Người chia sẻ</label>
              <input
                type="text"
                value={formAuthor}
                onChange={(e) => setFormAuthor(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Trường đại học</label>
              <input
                type="text"
                value={formUniversity}
                onChange={(e) => setFormUniversity(e.target.value)}
                placeholder="VD: ĐH Ngoại thương"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Ngành học</label>
              <input
                type="text"
                value={formMajorDetail}
                onChange={(e) => setFormMajorDetail(e.target.value)}
                placeholder="VD: Kinh tế quốc tế"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Khóa học / năm tốt nghiệp
              </label>
              <input
                type="text"
                value={formYear}
                onChange={(e) => setFormYear(e.target.value)}
                placeholder="VD: Khóa 2022–2026"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Đường dẫn ảnh minh họa (tùy chọn)
              </label>
              <input
                type="url"
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                placeholder="https://... (có thể bỏ trống)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
            {currentUser.role === 'coordinator' ? (
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
                <input
                  type="checkbox"
                  checked={publishDirectly}
                  onChange={(e) => setPublishDirectly(e.target.checked)}
                  className="h-4 w-4 accent-orange-600"
                />
                Xuất bản ngay lên Sổ tay
              </label>
            ) : (
              <span className="text-xs text-stone-500">
                Bài viết sẽ ở trạng thái “Chờ duyệt” cho tới khi Điều phối viên phê duyệt.
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-700"
            >
              <Send className="h-3.5 w-3.5" />
              Gửi bài viết
            </button>
          </div>
        </form>
      )}

      {/* Thanh tìm kiếm & bộ lọc */}
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm câu hỏi, ngành học, chủ đề, trường đại học..."
              className="w-full rounded-xl border border-stone-300 bg-stone-50/50 py-2 pl-9 pr-3 text-sm text-stone-900 focus:border-orange-600 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={majorFilter}
            onChange={(e) => setMajorFilter(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-orange-600 focus:outline-none"
          >
            <option value="all">Tất cả nhóm ngành</option>
            {MAJOR_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-orange-600 focus:outline-none"
          >
            <option value="all">Tất cả 8 chủ đề</option>
            {HANDBOOK_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
              onlyFavorites
                ? 'border-amber-500 bg-orange-600 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-amber-50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Đã lưu ({favoriteIds.size})
          </button>
        </div>

        {(canModerate || currentUser.role === 'advisor') && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-2.5">
            {(
              [
                ['all', 'Tất cả trạng thái'],
                ['published', 'Đã xuất bản'],
                ['pending', `Chờ duyệt (${visibleEntries.filter((e) => e.status === 'pending').length})`],
                ['rejected', 'Cần chỉnh sửa'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatusFilter(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  statusFilter === k
                    ? 'bg-orange-600 text-white'
                    : 'bg-stone-100 text-stone-600 hover:text-stone-900'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lưới thẻ câu hỏi */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-stone-300" />
          <p className="mt-2 text-sm font-semibold text-stone-700">
            Không tìm thấy bài hỏi – đáp phù hợp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((entry) => {
            const isFav = favoriteIds.has(entry.id);
            const stMeta = STATUS_LABELS[entry.status];
            return (
              <article
                key={entry.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-amber-300"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-orange-700">{entry.majorGroup}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.topic}</span>
                    </div>
                    <span className={`font-bold ${stMeta.className}`}>
                      {entry.isIllustrativeSample ? 'Nội dung minh họa · ' : ''}
                      {stMeta.label}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedEntryId(entry.id)}
                    className="mt-2 cursor-pointer text-base font-bold leading-snug text-stone-900 hover:text-orange-700"
                  >
                    {entry.question}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-stone-600">
                    {entry.answer}
                  </p>
                </div>

                <div className="space-y-3 border-t border-stone-100 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[11px] font-extrabold text-stone-900">
                        {entry.authorName.trim().charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-semibold text-stone-800">{entry.authorName}</div>
                        <div>
                          {entry.university} · {entry.cohortOrYear}
                        </div>
                      </div>
                    </div>
                    <span className="tabular-nums">{formatDateVN(entry.createdAt)}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedEntryId(entry.id)}
                        className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-orange-700 hover:bg-amber-100"
                      >
                        Đọc chi tiết
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFav(entry.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          isFav
                            ? 'border-amber-300 bg-amber-50 text-orange-700'
                            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {isFav ? 'Đã lưu' : 'Lưu'}
                      </button>
                      {currentUser.role === 'student' && entry.status === 'published' && (
                        <button
                          type="button"
                          onClick={() => handleOpenReflection(entry)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-amber-300 hover:text-orange-700"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          Đánh giá lại tự tin
                        </button>
                      )}
                    </div>

                    {canModerate && (
                      <div className="flex items-center gap-1.5">
                        {entry.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(entry, 'publish')}
                            title="Phê duyệt & xuất bản"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Duyệt
                          </button>
                        )}
                        {entry.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleModerate(entry, 'reject')}
                            title="Từ chối bài viết"
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Từ chối
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEntry(entry);
                            setEditQuestion(entry.question);
                            setEditAnswer(entry.answer);
                            setEditReviewNote(entry.reviewNote || '');
                          }}
                          title="Chỉnh sửa"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          title="Xóa bài"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lịch sử đánh giá lại mức độ tự tin của học sinh */}
      {currentUser.role === 'student' && myConfidenceRecords.length > 0 && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-sm font-bold text-stone-900">
            Lịch sử đánh giá lại mức độ tự tin sau khi đọc Sổ tay ({myConfidenceRecords.length})
          </h3>
          <div className="mt-3 divide-y divide-stone-100 text-xs">
            {myConfidenceRecords.slice(0, 5).map((rec) => (
              <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-bold text-stone-900">{rec.majorGroup}</span>
                  <span className="mx-1.5 text-stone-400">·</span>
                  <span className="text-stone-600">{rec.continueChoice}</span>
                  {rec.learnedNote && (
                    <p className="mt-0.5 text-stone-500">Đã hiểu thêm: {rec.learnedNote}</p>
                  )}
                </div>
                <div className="font-bold text-orange-700 tabular-nums">
                  {rec.beforeScore}/5 → {rec.afterScore}/5 · {formatDateVN(rec.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal chi tiết bài viết */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedEntryId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-amber-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 bg-stone-900 px-6 py-4 text-white">
              <div>
                <div className="text-xs font-semibold text-amber-200">
                  {activeEntry.majorGroup} · {activeEntry.topic}
                  {activeEntry.isIllustrativeSample ? ' · Nội dung minh họa' : ''}
                </div>
                <h4 className="mt-1 text-lg font-extrabold leading-snug">{activeEntry.question}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntryId(null)}
                aria-label="Đóng chi tiết"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {activeEntry.imageUrl && (
                <img
                  src={activeEntry.imageUrl}
                  alt={activeEntry.question}
                  referrerPolicy="no-referrer"
                  className="max-h-64 w-full rounded-xl object-cover"
                />
              )}

              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-sm leading-relaxed text-stone-800 whitespace-pre-wrap">
                {activeEntry.answer}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-y border-stone-100 py-3 text-xs text-stone-600">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-orange-700" />
                  <span>
                    <strong className="text-stone-900">{activeEntry.authorName}</strong> ·{' '}
                    {activeEntry.university} · {activeEntry.major} · {activeEntry.cohortOrYear}
                  </span>
                </div>
                <span className="tabular-nums">
                  Đăng tải: {formatDateVN(activeEntry.publishedAt || activeEntry.createdAt)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleFav(activeEntry.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-amber-50"
                >
                  <Bookmark className="h-3.5 w-3.5 text-orange-700" />
                  {favoriteIds.has(activeEntry.id) ? 'Bỏ lưu bài viết' : 'Lưu bài viết yêu thích'}
                </button>
                {currentUser.role === 'student' && activeEntry.status === 'published' && (
                  <button
                    type="button"
                    onClick={() => {
                      const entry = activeEntry;
                      setSelectedEntryId(null);
                      handleOpenReflection(entry);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    Đánh giá lại mức độ tự tin
                  </button>
                )}
              </div>

              {relatedEntries.length > 0 && (
                <div className="pt-2">
                  <div className="mb-2 text-xs font-bold text-stone-500">
                    Câu hỏi liên quan cùng nhóm ngành
                  </div>
                  <div className="space-y-2">
                    {relatedEntries.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedEntryId(rel.id)}
                        className="block w-full rounded-xl border border-stone-200 p-3 text-left text-xs font-semibold text-stone-800 hover:border-amber-300 hover:text-orange-700"
                      >
                        {rel.question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal chỉnh sửa kiểm duyệt (Coordinator) */}
      {editingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
          onClick={() => setEditingEntry(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h4 className="text-base font-bold text-stone-900">Chỉnh sửa nội dung kiểm duyệt</h4>
              <button type="button" onClick={() => setEditingEntry(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Câu hỏi</label>
              <input
                type="text"
                value={editQuestion}
                onChange={(e) => setEditQuestion(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Câu trả lời</label>
              <textarea
                rows={4}
                value={editAnswer}
                onChange={(e) => setEditAnswer(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">Ghi chú kiểm duyệt</label>
              <input
                type="text"
                value={editReviewNote}
                onChange={(e) => setEditReviewNote(e.target.value)}
                placeholder="Nhận xét biên tập (nếu có)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
              >
                Lưu chỉnh sửa
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal đánh giá lại mức độ tự tin (Student) */}
      {reflectingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
          onClick={() => setReflectingEntry(null)}
        >
          <form
            onSubmit={handleSubmitReflection}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-amber-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-stone-900">
                  Đánh giá lại mức độ tự tin với lựa chọn của bạn
                </h4>
                <p className="mt-0.5 text-xs text-stone-500">
                  Liên kết trực tiếp với Nhật ký quyết định cá nhân ({reflectingEntry.majorGroup})
                </p>
              </div>
              <button type="button" onClick={() => setReflectingEntry(null)}>
                <X className="h-4 w-4 text-stone-500" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Ngành / nguyện vọng liên quan
              </label>
              <input
                type="text"
                value={optionName}
                onChange={(e) => setOptionName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700">
                  Trước khi tìm hiểu (1–5)
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setBeforeScore(n)}
                      className={`rounded-lg border py-2 text-xs font-bold tabular-nums ${
                        beforeScore === n
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700">
                  Sau khi đọc sổ tay / tư vấn (1–5)
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setAfterScore(n)}
                      className={`rounded-lg border py-2 text-xs font-bold tabular-nums ${
                        afterScore === n
                          ? 'border-amber-500 bg-orange-600 text-white'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Tôi đã hiểu thêm điều gì về ngành học?
              </label>
              <textarea
                rows={2}
                value={learnedNote}
                onChange={(e) => setLearnedNote(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Điều gì khiến tôi còn băn khoăn?
              </label>
              <textarea
                rows={2}
                value={hesitationNote}
                onChange={(e) => setHesitationNote(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Tôi có muốn tiếp tục lựa chọn ngành này không?
                </label>
                <select
                  value={continueChoice}
                  onChange={(e) => setContinueChoice(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold focus:border-orange-600 focus:outline-none"
                >
                  <option>Chắc chắn tiếp tục</option>
                  <option>Tiếp tục cân nhắc</option>
                  <option>Cân nhắc chuyển hướng khác</option>
                  <option>Tạm loại khỏi danh sách</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Tôi có muốn điều chỉnh nguyện vọng không?
                </label>
                <select
                  value={adjustWishChoice}
                  onChange={(e) => setAdjustWishChoice(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold focus:border-orange-600 focus:outline-none"
                >
                  <option>Giữ nguyên thứ tự hiện tại</option>
                  <option>Nâng mức ưu tiên</option>
                  <option>Hạ mức ưu tiên</option>
                  <option>Cần trao đổi thêm với cố vấn</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReflectingEntry(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Lưu vào Nhật ký quyết định
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
