import React from 'react';
import {
  Award,
  BookOpenCheck,
  Briefcase,
  Compass,
  GraduationCap,
  Heart,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  AcademicProfile,
  FAVORITE_SUBJECT_CHIPS,
  HOBBY_SUGGESTIONS,
  OTHER_LANGUAGE_SUGGESTIONS,
  PageId,
  STRENGTH_OPTIONS,
  StudentProfile,
  TRENDING_CAREER_FIELDS,
} from '../types/unichoice';

export const ProfilePage: React.FC<{
  studentProfile: StudentProfile;
  academicProfile: AcademicProfile;
  onUpdateAcademicProfile: (ap: AcademicProfile) => void;
  onCompleteProfile: () => void;
  onNavigate: (page: PageId) => void;
}> = ({
  studentProfile,
  academicProfile,
  onUpdateAcademicProfile,
  onCompleteProfile,
}) => {
  const ap = academicProfile;

  const parseNullableScore = (raw: string, maxVal: number, decimals = 2): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = parseFloat(trimmed);
    if (Number.isNaN(parsed)) return null;
    const clamped = Math.min(maxVal, Math.max(0, parsed));
    return Number(clamped.toFixed(decimals));
  };

  const updateGpa = (key: keyof AcademicProfile['gpaByGrade'], raw: string) => {
    onUpdateAcademicProfile({
      ...ap,
      gpaByGrade: {
        ...ap.gpaByGrade,
        [key]: parseNullableScore(raw, 10, 1),
      },
    });
  };

  const updateMock = (key: 'attempt1' | 'attempt2' | 'attempt3' | 'attempt4', raw: string) => {
    onUpdateAcademicProfile({
      ...ap,
      mockExams: {
        ...ap.mockExams,
        [key]: parseNullableScore(raw, 30, 2),
      },
    });
  };

  const updateCompetency = (key: 'hsa' | 'tsa', raw: string) => {
    const maxVal = key === 'hsa' ? 150 : 100;
    onUpdateAcademicProfile({
      ...ap,
      competencyScores: {
        ...ap.competencyScores,
        [key]: parseNullableScore(raw, maxVal, 1),
      },
    });
  };

  const updateCert = (key: keyof AcademicProfile['certificates'], val: string) => {
    onUpdateAcademicProfile({
      ...ap,
      certificates: {
        ...ap.certificates,
        [key]: val,
      },
    });
  };

  const toggleItem = (
    field: 'favoriteSubjects' | 'strengths' | 'careerFields',
    value: string
  ) => {
    const list = ap[field] || [];
    const exists = list.includes(value);
    onUpdateAcademicProfile({
      ...ap,
      [field]: exists ? list.filter((item) => item !== value) : [...list, value],
    });
  };

  const appendSuggestionToText = (current: string, suggestion: string) => {
    const parts = current
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.some((p) => p.toLowerCase() === suggestion.toLowerCase())) {
      return parts.filter((p) => p.toLowerCase() !== suggestion.toLowerCase()).join(', ');
    }
    return [...parts, suggestion].join(', ');
  };

  const gpaValues = [ap.gpaByGrade.grade10, ap.gpaByGrade.grade11, ap.gpaByGrade.grade12].filter(
    (v): v is number => v !== null && v > 0
  );
  const avgGpa = gpaValues.length
    ? (gpaValues.reduce((sum, v) => sum + v, 0) / gpaValues.length).toFixed(2)
    : null;

  const mockValues = [
    ap.mockExams.attempt1,
    ap.mockExams.attempt2,
    ap.mockExams.attempt3,
    ap.mockExams.attempt4,
  ].filter((v): v is number => v !== null && v > 0);
  const bestMock = mockValues.length ? Math.max(...mockValues).toFixed(2) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteProfile();
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/50 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 p-5 text-stone-950 shadow-md">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-900/80">
            Mục 2 · Năng lực, chứng chỉ & định hướng
          </div>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-stone-950">Hồ sơ</h2>
          <p className="mt-0.5 text-sm font-medium text-stone-900">
            Cập nhật năng lực, chứng chỉ và định hướng của {studentProfile.fullName} ({studentProfile.grade}), sau đó chuyển sang chọn phương thức & viết nhật ký.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-950 px-4 py-2.5 text-xs font-extrabold text-amber-300 shadow-sm hover:bg-stone-900"
        >
          Lưu & Sang Phương thức & Nhật ký
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 1. Năng lực */}
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <BookOpenCheck className="h-4 w-4 text-orange-600" />
            1. Năng lực học tập & Điểm thi
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-stone-600 tabular-nums">
            {avgGpa && (
              <span>
                GPA TB: <strong className="text-orange-700">{avgGpa}/10</strong>
              </span>
            )}
            {bestMock && (
              <span>
                Thi thử cao nhất: <strong className="text-teal-800">{bestMock}/30</strong>
              </span>
            )}
          </div>
        </div>

        {/* GPA từng năm 10, 11, 12 */}
        <div>
          <div className="mb-2 text-xs font-bold text-stone-700">
            Điểm GPA từng năm học (Thang 10)
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                ['grade10', 'GPA Lớp 10'],
                ['grade11', 'GPA Lớp 11'],
                ['grade12', 'GPA Lớp 12'],
              ] as [keyof AcademicProfile['gpaByGrade'], string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex flex-col rounded-xl border border-stone-200 bg-amber-50/35 p-3 focus-within:border-orange-500 focus-within:bg-white"
              >
                <span className="text-xs font-bold text-stone-700">{label}</span>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  placeholder="VD: 8.5"
                  value={ap.gpaByGrade[key] ?? ''}
                  onChange={(e) => updateGpa(key, e.target.value)}
                  className="mt-1 w-full bg-transparent text-base font-extrabold text-stone-900 tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Điểm thi thử THPT Quốc gia lần 1, 2, 3, 4 */}
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-stone-700">
              Điểm thi thử Tốt nghiệp THPT Quốc gia (4 lần, Thang 30)
            </span>
            <input
              type="text"
              value={ap.mockExams.blockNote}
              onChange={(e) =>
                onUpdateAcademicProfile({
                  ...ap,
                  mockExams: { ...ap.mockExams, blockNote: e.target.value },
                })
              }
              placeholder="Ghi chú tổ hợp (VD: Khối A01 / D01)"
              className="w-full rounded-lg border border-stone-200 px-3 py-1.5 text-xs focus:border-orange-600 focus:outline-none sm:w-64"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ['attempt1', 'Thi thử Lần 1'],
                ['attempt2', 'Thi thử Lần 2'],
                ['attempt3', 'Thi thử Lần 3'],
                ['attempt4', 'Thi thử Lần 4'],
              ] as ['attempt1' | 'attempt2' | 'attempt3' | 'attempt4', string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex flex-col rounded-xl border border-stone-200 bg-stone-50/70 p-3 focus-within:border-orange-500 focus-within:bg-white"
              >
                <span className="text-xs font-bold text-stone-700">{label}</span>
                <input
                  type="number"
                  step="0.05"
                  min={0}
                  max={30}
                  placeholder="Chưa thi"
                  value={ap.mockExams[key] ?? ''}
                  onChange={(e) => updateMock(key, e.target.value)}
                  className="mt-1 w-full bg-transparent text-base font-extrabold text-orange-700 tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Điểm đánh giá năng lực HSA / TSA */}
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-2 text-xs font-bold text-stone-700">
            Điểm kỳ thi Đánh giá năng lực / Đánh giá tư duy (Nếu có)
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col rounded-xl border border-stone-200 bg-amber-50/35 p-3 focus-within:border-orange-500 focus-within:bg-white">
              <span className="text-xs font-bold text-stone-700">
                Điểm HSA – ĐHQG Hà Nội (Thang 150)
              </span>
              <input
                type="number"
                step="0.5"
                min={0}
                max={150}
                placeholder="VD: 102 (bỏ trống nếu chưa thi)"
                value={ap.competencyScores.hsa ?? ''}
                onChange={(e) => updateCompetency('hsa', e.target.value)}
                className="mt-1 w-full bg-transparent text-base font-extrabold text-stone-900 tabular-nums focus:outline-none"
              />
            </label>

            <label className="flex flex-col rounded-xl border border-stone-200 bg-amber-50/35 p-3 focus-within:border-orange-500 focus-within:bg-white">
              <span className="text-xs font-bold text-stone-700">
                Điểm TSA – ĐGTD Bách khoa Hà Nội (Thang 100)
              </span>
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                placeholder="VD: 68.5 (bỏ trống nếu chưa thi)"
                value={ap.competencyScores.tsa ?? ''}
                onChange={(e) => updateCompetency('tsa', e.target.value)}
                className="mt-1 w-full bg-transparent text-base font-extrabold text-stone-900 tabular-nums focus:outline-none"
              />
            </label>
          </div>
        </div>
      </section>

      {/* 2. Chứng chỉ & Thành tích */}
      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="border-b border-stone-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Award className="h-4 w-4 text-orange-600" />
            2. Chứng chỉ & Thành tích
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-700">
              Chứng chỉ IELTS
            </label>
            <input
              type="text"
              value={ap.certificates.ielts}
              onChange={(e) => updateCert('ielts', e.target.value)}
              placeholder="VD: 6.5, 7.5 hoặc Đang ôn"
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-700">
              Chứng chỉ SAT (hoặc chuẩn hóa quốc tế)
            </label>
            <input
              type="text"
              value={ap.certificates.sat}
              onChange={(e) => updateCert('sat', e.target.value)}
              placeholder="VD: 1420/1600 (bỏ trống nếu chưa có)"
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-stone-700">
            Các ngoại ngữ khác (Hàn, Nhật, Trung, Pháp, Đức...)
          </label>
          <input
            type="text"
            value={ap.certificates.otherLanguages}
            onChange={(e) => updateCert('otherLanguages', e.target.value)}
            placeholder="Tự nhập chứng chỉ hoặc trình độ (VD: HSK 4, TOPIK 3, JLPT N3...)"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {OTHER_LANGUAGE_SUGGESTIONS.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() =>
                  updateCert(
                    'otherLanguages',
                    appendSuggestionToText(ap.certificates.otherLanguages, lang)
                  )
                }
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:border-amber-400 hover:bg-amber-50"
              >
                + {lang}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-stone-700">
            Giải thưởng học tập & Thành tích liên quan (tự nhập)
          </label>
          <textarea
            rows={2}
            value={ap.certificates.awards}
            onChange={(e) => updateCert('awards', e.target.value)}
            placeholder="Nhập các giải HSG cấp Tỉnh/Thành phố/Quốc gia, cuộc thi KHKT, học bổng, hoạt động ngoại khóa..."
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>
      </section>

      {/* 3. Sở thích, Môn yêu thích, Thế mạnh & Lĩnh vực ngành nghề quan tâm */}
      <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="border-b border-stone-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Compass className="h-4 w-4 text-orange-600" />
            3. Sở thích, Môn yêu thích, Thế mạnh & Ngành nghề quan tâm
          </h3>
        </div>

        {/* Các môn yêu thích */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-800">
            <GraduationCap className="h-3.5 w-3.5 text-amber-600" />
            Các môn học yêu thích
          </div>
          <div className="flex flex-wrap gap-2">
            {FAVORITE_SUBJECT_CHIPS.map((subj) => {
              const active = ap.favoriteSubjects.includes(subj);
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => toggleItem('favoriteSubjects', subj)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={ap.customFavoriteSubject}
            onChange={(e) =>
              onUpdateAcademicProfile({ ...ap, customFavoriteSubject: e.target.value })
            }
            placeholder="Tự nhập môn hoặc chủ đề yêu thích khác..."
            className="mt-2.5 w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
          />
        </div>

        {/* Thế mạnh cá nhân */}
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-800">
            <Sparkles className="h-3.5 w-3.5 text-orange-600" />
            Thế mạnh của bản thân
          </div>
          <div className="flex flex-wrap gap-2">
            {STRENGTH_OPTIONS.map((tag) => {
              const active = ap.strengths.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleItem('strengths', tag)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-amber-500 bg-amber-400 font-bold text-stone-950 shadow-sm'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-amber-50'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={ap.customStrength}
            onChange={(e) => onUpdateAcademicProfile({ ...ap, customStrength: e.target.value })}
            placeholder="Tự nhập thế mạnh riêng (VD: Thuyết trình, Quản lý dự án, Thiết kế video...)"
            className="mt-2.5 w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
          />
        </div>

        {/* Sở thích */}
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-800">
            <Heart className="h-3.5 w-3.5 text-orange-600" />
            Sở thích cá nhân (tự nhập hoặc chọn gợi ý)
          </div>
          <input
            type="text"
            value={ap.hobbies}
            onChange={(e) => onUpdateAcademicProfile({ ...ap, hobbies: e.target.value })}
            placeholder="Tự nhập sở thích của bạn..."
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm focus:border-orange-600 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {HOBBY_SUGGESTIONS.map((hb) => (
              <button
                key={hb}
                type="button"
                onClick={() =>
                  onUpdateAcademicProfile({
                    ...ap,
                    hobbies: appendSuggestionToText(ap.hobbies, hb),
                  })
                }
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:border-amber-400 hover:bg-amber-50"
              >
                + {hb}
              </button>
            ))}
          </div>
        </div>

        {/* Lĩnh vực ngành nghề quan tâm (gợi ý các lĩnh vực nổi hiện nay + ô tự nhập) */}
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
              <Briefcase className="h-3.5 w-3.5 text-orange-600" />
              Lĩnh vực ngành nghề quan tâm (Gợi ý các ngành nổi hiện nay)
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-stone-500 tabular-nums">
              <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
              Đã chọn {ap.careerFields.length} lĩnh vực
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {TRENDING_CAREER_FIELDS.map((field) => {
              const active = ap.careerFields.includes(field);
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleItem('careerFields', field)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-orange-600 bg-orange-600 font-bold text-white shadow-sm'
                      : 'border-stone-200 bg-amber-50/30 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  {field}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={ap.customCareerField}
            onChange={(e) =>
              onUpdateAcademicProfile({ ...ap, customCareerField: e.target.value })
            }
            placeholder="Tự nhập thêm lĩnh vực / ngành học bạn quan tâm khác..."
            className="mt-2.5 w-full rounded-xl border border-stone-200 px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Nút hoàn tất chuyển sang Phương thức & Nhật ký */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
        <p className="text-xs font-medium text-stone-700">
          Sau khi điền xong Hồ sơ, hệ thống sẽ chuyển bạn sang bước chọn <strong>Phương thức xét tuyển & Nhật ký quyết định</strong>.
        </p>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-orange-600/25 hover:from-orange-700 hover:to-amber-600"
        >
          Hoàn tất hồ sơ & Sang Phương thức & Nhật ký
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};
