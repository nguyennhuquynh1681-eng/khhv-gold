import React from 'react';
import { StudentAnalysisReportData, TieredOptionItem } from '../utils/studentAnalytics';
import {
  ComboScoreBarSvg,
  ConfidenceComparisonSvg,
  MockExamTrendSvg,
  OverloadBarChart,
} from './AnalysisCharts';

const TOTAL_CONTENT_PAGES = 5;

const PageFrame: React.FC<{
  pageNumber: number;
  title: string;
  report: StudentAnalysisReportData;
  children: React.ReactNode;
}> = ({ pageNumber, title, report, children }) => (
  <div
    className="a4-pdf-page a4-page"
    style={{
      width: 794,
      height: 1123,
      backgroundColor: '#ffffff',
      color: '#1c1917',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '30px 42px 26px',
      boxSizing: 'border-box',
      fontFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {/* Header */}
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 10,
          borderBottom: '2px solid #f59e0b',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="#1c1917" />
            </svg>
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#1c1917', letterSpacing: 0.3 }}>
            AN TÂM TUYỂN SINH · {title}
          </span>
        </div>
        <span style={{ fontSize: 10.5, fontWeight: 600, color: '#57534e' }}>
          {report.isAnonymous ? report.anonymousCode : report.displayName} · {report.grade}
        </span>
      </div>

      {report.isAnonymous && (
        <div
          style={{
            marginBottom: 12,
            padding: '5px 10px',
            borderRadius: 6,
            backgroundColor: '#fef3c7',
            border: '1px solid #f59e0b',
            fontSize: 10,
            fontWeight: 800,
            color: '#9a3412',
            textAlign: 'center',
            letterSpacing: 0.5,
          }}
        >
          {report.watermarkBanner}
        </div>
      )}

      <div>{children}</div>
    </div>

    {/* Footer */}
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 10,
        borderTop: '1px solid #e7e5e4',
        fontSize: 9.5,
        color: '#78716c',
      }}
    >
      <span>Xuất lúc: {report.generatedAtText}</span>
      <span>
        {report.isAnonymous
          ? 'Báo cáo ẩn danh phục vụ nghiên cứu khoa học'
          : 'An Tâm Tuyển Sinh – Smart UniChoice 2027'}
      </span>
      <span style={{ fontWeight: 700, color: '#1c1917' }}>
        Trang {pageNumber} / {TOTAL_CONTENT_PAGES}
      </span>
    </div>
  </div>
);

const SectionTitle: React.FC<{ badge: string; title: string }> = ({ badge, title }) => (
  <div style={{ marginBottom: 12 }}>
    <div style={{ fontSize: 10, fontWeight: 800, color: '#ea580c', letterSpacing: 0.8 }}>
      {badge}
    </div>
    <h2 style={{ fontSize: 18, fontWeight: 800, color: '#1c1917', margin: '2px 0 0' }}>
      {title}
    </h2>
  </div>
);

const TierTable: React.FC<{
  title: string;
  accent: string;
  bg: string;
  items: TieredOptionItem[];
}> = ({ title, accent, bg, items }) => (
  <div style={{ marginBottom: 14 }}>
    <div
      style={{
        fontSize: 11.5,
        fontWeight: 800,
        color: accent,
        backgroundColor: bg,
        padding: '6px 10px',
        borderRadius: '8px 8px 0 0',
        border: `1px solid ${accent}40`,
        borderBottom: 'none',
      }}
    >
      {title} ({items.length})
    </div>
    {items.length === 0 ? (
      <div
        style={{
          fontSize: 10.5,
          color: '#78716c',
          padding: '10px 12px',
          border: `1px solid ${accent}40`,
          borderRadius: '0 0 8px 8px',
          backgroundColor: '#fafaf9',
        }}
      >
        Chưa có phương án nào trong nhóm này.
      </div>
    ) : (
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: 9.8,
          border: `1px solid ${accent}40`,
        }}
      >
        <thead>
          <tr style={{ backgroundColor: '#fafaf9', color: '#44403c' }}>
            <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4', width: '24%' }}>
              Trường / Ngành
            </th>
            <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4', width: '18%' }}>
              Phương thức & Tổ hợp
            </th>
            <th style={{ textAlign: 'center', padding: '6px 6px', borderBottom: '1px solid #e7e5e4', width: '12%' }}>
              Phù hợp
            </th>
            <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4', width: '16%' }}>
              Dự kiến học phí
            </th>
            <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4', width: '30%' }}>
              Ghi chú / Lý do đề xuất
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((opt) => (
            <tr key={opt.id} style={{ borderBottom: '1px solid #f5f5f4', verticalAlign: 'top' }}>
              <td style={{ padding: '6px 8px' }}>
                <div style={{ fontWeight: 700, color: '#1c1917' }}>{opt.major}</div>
                <div style={{ color: '#57534e', fontSize: 9.2 }}>{opt.university}</div>
              </td>
              <td style={{ padding: '6px 8px', color: '#44403c' }}>
                <div style={{ fontWeight: 700 }}>{opt.combo}</div>
                <div style={{ fontSize: 9, color: '#78716c' }}>{opt.method}</div>
              </td>
              <td style={{ padding: '6px 6px', textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: accent }}>{opt.fitScore}%</div>
                <div style={{ fontSize: 8.8, color: '#57534e' }}>{opt.fitLabel}</div>
              </td>
              <td style={{ padding: '6px 8px', color: '#44403c' }}>{opt.estimatedTuition}</td>
              <td style={{ padding: '6px 8px', color: '#44403c', lineHeight: 1.35 }}>
                <div>{opt.reason}</div>
                {opt.note && opt.note !== 'Chưa có ghi chú thêm' && (
                  <div style={{ color: '#78716c', fontSize: 9, marginTop: 2 }}>{opt.note}</div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

export const PrintableA4Report: React.FC<{
  report: StudentAnalysisReportData;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ report, containerRef }) => {
  const g1 = report.group1;
  const g2 = report.group2;
  const g3 = report.group3;
  const g4 = report.group4;

  return (
    <div ref={containerRef} style={{ width: 794, backgroundColor: '#ffffff' }}>
      {/* TRANG BÌA */}
      <div
        className="a4-pdf-page a4-page"
        style={{
          width: 794,
          height: 1123,
          backgroundColor: '#1c1917',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 52px',
          boxSizing: 'border-box',
          fontFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top brand bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #ea580c)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="2.4">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="#1c1917" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#ffffff' }}>
                An Tâm Tuyển Sinh
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24' }}>
                Smart UniChoice · Kỳ thi 2027
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: '#fde68a',
              border: '1px solid rgba(251,191,36,0.4)',
              padding: '6px 12px',
              borderRadius: 8,
            }}
          >
            HỒ SƠ TƯ VẤN & ĐỊNH HƯỚNG
          </div>
        </div>

        {/* Center Title */}
        <div>
          {report.isAnonymous && (
            <div
              style={{
                display: 'inline-block',
                marginBottom: 20,
                padding: '8px 16px',
                borderRadius: 8,
                backgroundColor: '#f59e0b',
                color: '#1c1917',
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: 0.6,
              }}
            >
              {report.watermarkBanner}
            </div>
          )}

          <div style={{ width: 64, height: 4, backgroundColor: '#f59e0b', marginBottom: 22 }} />

          <h1
            style={{
              fontSize: 34,
              lineHeight: 1.25,
              fontWeight: 800,
              margin: 0,
              color: '#ffffff',
              letterSpacing: -0.5,
            }}
          >
            BÁO CÁO PHÂN TÍCH HỒ SƠ
            <br />
            <span style={{ color: '#fbbf24' }}>VÀ ĐỊNH HƯỚNG TUYỂN SINH</span>
          </h1>

          <p
            style={{
              marginTop: 18,
              fontSize: 13.5,
              lineHeight: 1.6,
              color: '#d6d3d1',
              maxWidth: 560,
            }}
          >
            Tổng hợp toàn diện 4 nhóm dữ liệu cốt lõi: Chỉ số quá tải lựa chọn & mức độ tự tin,
            kết quả học tập & điểm thi thử, hồ sơ năng lực & ngành quan tâm, cùng phương án phân
            tầng nguyện vọng xét tuyển đại học.
          </p>

          {/* Info Card */}
          <div
            style={{
              marginTop: 40,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(251,191,36,0.35)',
              borderRadius: 16,
              padding: '24px 28px',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <div>
                <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                  {report.isAnonymous ? 'Mã định danh ẩn danh' : 'Họ và tên học sinh'}
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#ffffff', marginTop: 4 }}>
                  {report.displayName}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                  Mã hồ sơ
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#ffffff', marginTop: 4 }}>
                  {report.displayCode}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                  Trường THPT
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#f5f5f4', marginTop: 4 }}>
                  {report.schoolDisplay}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                  Lớp & Khu vực
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#f5f5f4', marginTop: 4 }}>
                  {report.grade} · {report.region}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cover Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: 18,
            fontSize: 11,
            color: '#a8a29e',
          }}
        >
          <div>
            <div>Ngày xuất báo cáo: <strong style={{ color: '#fbbf24' }}>{report.generatedAtText}</strong></div>
            <div style={{ marginTop: 4 }}>Cập nhật dữ liệu gần nhất: {report.lastUpdatedText}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, color: '#f5f5f4' }}>Phiên bản dữ liệu cục bộ</div>
            <div style={{ marginTop: 4 }}>Chỉ hiển thị dữ liệu thực tế do học sinh cung cấp</div>
          </div>
        </div>
      </div>

      {/* TRANG 1: TỔNG QUAN & NHÓM 1 */}
      <PageFrame pageNumber={1} title="Tổng quan & Nhóm 1" report={report}>
        <SectionTitle
          badge="NHÓM 1 · TỔNG QUAN HỒ SƠ & HÀNH VI LỰA CHỌN"
          title="Chỉ số quá tải lựa chọn và mức độ tự tin"
        />

        {/* 4 KPI cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
          {[
            { label: 'Chỉ số quá tải', value: `${g1.overloadScore}/100`, sub: g1.overloadLevelLabel, color: '#ea580c' },
            {
              label: 'Tự tin hiện tại',
              value: g1.currentConfidence !== null ? `${g1.currentConfidence}/5` : 'Chưa cập nhật',
              sub: g1.avgConfidence !== null ? `TB nhật ký: ${g1.avgConfidence}/5` : 'Chưa có nhật ký',
              color: '#0f766e',
            },
            {
              label: 'Số nguyện vọng',
              value: `${g4.totalOptions}`,
              sub: 'Đang theo dõi',
              color: '#1c1917',
            },
            {
              label: 'Test hành vi',
              value: g1.latestTestPercentage !== null ? `${g1.latestTestPercentage}%` : 'Chưa làm',
              sub: g1.latestTestLevelLabel || 'Chưa cập nhật',
              color: '#d97706',
            },
          ].map((k) => (
            <div
              key={k.label}
              style={{
                border: '1px solid #e7e5e4',
                borderRadius: 12,
                padding: '12px 14px',
                backgroundColor: '#fafaf9',
              }}
            >
              <div style={{ fontSize: 10, color: '#78716c', fontWeight: 700 }}>{k.label}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: k.color, marginTop: 4 }}>
                {k.value}
              </div>
              <div style={{ fontSize: 9.5, color: '#57534e', marginTop: 2 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Overload bar */}
        <div
          style={{
            border: '1px solid #fde68a',
            backgroundColor: '#fffbeb',
            borderRadius: 14,
            padding: '16px 18px',
            marginBottom: 18,
          }}
        >
          <OverloadBarChart score={g1.overloadScore} levelLabel={g1.overloadLevelLabel} />
          <div style={{ marginTop: 12, fontSize: 12, fontWeight: 800, color: '#1c1917' }}>
            {g1.overloadHeadline}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#44403c', lineHeight: 1.55 }}>
            {g1.overloadExplanation}
          </p>
        </div>

        {/* Confidence chart */}
        <div
          style={{
            border: '1px solid #e7e5e4',
            borderRadius: 14,
            padding: '16px 18px',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#1c1917' }}>
              Biểu đồ thay đổi mức độ tự tin trước và sau tư vấn
            </div>
            <div style={{ fontSize: 10, color: '#57534e', fontWeight: 600 }}>
              {g1.hasBeforeAfterData
                ? `${g1.confidenceRecordsCount} lần đánh giá trước/sau`
                : `${g1.journalCount} bản ghi nhật ký`}
            </div>
          </div>
          <ConfidenceComparisonSvg series={g1.confidenceSeries} height={210} />
          {g1.beforeConfidenceAvg !== null && g1.afterConfidenceAvg !== null && (
            <div
              style={{
                display: 'flex',
                gap: 20,
                marginTop: 10,
                paddingTop: 10,
                borderTop: '1px solid #f5f5f4',
                fontSize: 11,
                color: '#44403c',
              }}
            >
              <span>
                TB trước tư vấn: <strong style={{ color: '#d97706' }}>{g1.beforeConfidenceAvg}/5</strong>
              </span>
              <span>
                TB sau tư vấn: <strong style={{ color: '#0f766e' }}>{g1.afterConfidenceAvg}/5</strong>
              </span>
            </div>
          )}
        </div>

        {/* Commentary */}
        <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 18px' }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            Nhận xét về tình trạng phân vân và quá tải lựa chọn
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 11, color: '#44403c', lineHeight: 1.65 }}>
            {g1.commentary.map((line, i) => (
              <li key={i} style={{ marginBottom: 4 }}>{line}</li>
            ))}
          </ul>
        </div>
      </PageFrame>

      {/* TRANG 2: NHÓM 2 */}
      <PageFrame pageNumber={2} title="Nhóm 2 · Học tập & Điểm thi thử" report={report}>
        <SectionTitle
          badge="NHÓM 2 · KẾT QUẢ HỌC TẬP & ĐIỂM THI THỬ"
          title="Điểm từng môn, tổ hợp xét tuyển và HSA/TSA"
        />

        {/* Subject Scores Table */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            1. Bảng điểm từng môn thực tế học sinh đã nhập
          </div>
          {g2.subjectScores.length === 0 ? (
            <div style={{ fontSize: 11, color: '#78716c', padding: 14, border: '1px dashed #d6d3d1', borderRadius: 10 }}>
              Chưa cập nhật điểm từng môn.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {g2.subjectScores.map((s) => (
                <div
                  key={s.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid #e7e5e4',
                    borderRadius: 10,
                    padding: '8px 12px',
                    backgroundColor: '#fafaf9',
                    fontSize: 11.5,
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#44403c' }}>{s.label}</span>
                  <span style={{ fontWeight: 800, color: '#ea580c' }}>{s.score.toFixed(1)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Combo chart */}
        <div
          style={{
            border: '1px solid #e7e5e4',
            borderRadius: 14,
            padding: '16px 18px',
            marginBottom: 18,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            2. Biểu đồ so sánh tổng điểm theo các tổ hợp xét tuyển
          </div>
          <ComboScoreBarSvg combos={g2.comboScores} height={210} />
          {g2.comboScores.length > 0 && (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, marginTop: 12 }}>
              <thead>
                <tr style={{ backgroundColor: '#fafaf9', color: '#44403c' }}>
                  <th style={{ textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Tổ hợp</th>
                  <th style={{ textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Chi tiết môn</th>
                  <th style={{ textAlign: 'right', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Tổng điểm</th>
                </tr>
              </thead>
              <tbody>
                {g2.comboScores.slice(0, 6).map((c) => (
                  <tr key={c.code} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '5px 8px', fontWeight: 700, color: c.isDesired ? '#ea580c' : '#1c1917' }}>
                      {c.code}{c.isDesired ? ' (Quan tâm)' : ''}
                    </td>
                    <td style={{ padding: '5px 8px', color: '#57534e' }}>
                      {c.subjects.map((sub) => `${sub.label}: ${sub.score}`).join(' · ')}
                    </td>
                    <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 800, color: '#1c1917' }}>
                      {c.totalScore.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Mock Exams & HSA/TSA */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 14 }}>
          <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
              3. Tiến độ điểm thi thử tốt nghiệp THPT
            </div>
            <MockExamTrendSvg attempts={g2.mockAttempts} />
            {g2.mockBlockNote && (
              <div style={{ marginTop: 6, fontSize: 10, color: '#57534e' }}>
                Ghi chú: {g2.mockBlockNote}
              </div>
            )}
          </div>

          <div style={{ border: '1px solid #fde68a', backgroundColor: '#fffbeb', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 10 }}>
              4. Điểm đánh giá năng lực / tư duy
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#78716c' }}>Đánh giá năng lực HSA</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: g2.hsaScore !== null ? '#ea580c' : '#a8a29e' }}>
                {g2.hsaScore !== null ? `${g2.hsaScore} điểm` : 'Chưa cập nhật'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#78716c' }}>Đánh giá tư duy TSA</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: g2.tsaScore !== null ? '#0f766e' : '#a8a29e' }}>
                {g2.tsaScore !== null ? `${g2.tsaScore} điểm` : 'Chưa cập nhật'}
              </div>
            </div>
          </div>
        </div>
      </PageFrame>

      {/* TRANG 3: NHÓM 3 */}
      <PageFrame pageNumber={3} title="Nhóm 3 · Năng lực & Ngành quan tâm" report={report}>
        <SectionTitle
          badge="NHÓM 3 · HỒ SƠ NĂNG LỰC & NGÀNH QUAN TÂM"
          title="Năng lực học tập, thế mạnh và yếu tố định hướng"
        />

        {/* GPA & Certs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
          <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 10 }}>
              Năng lực học tập (GPA học bạ)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { label: 'Lớp 10', val: g3.gpa10 },
                { label: 'Lớp 11', val: g3.gpa11 },
                { label: 'Lớp 12', val: g3.gpa12 },
              ].map((g) => (
                <div
                  key={g.label}
                  style={{
                    borderRadius: 10,
                    backgroundColor: '#fafaf9',
                    border: '1px solid #e7e5e4',
                    padding: '10px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 10, color: '#78716c', fontWeight: 700 }}>{g.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: g.val !== null ? '#1c1917' : '#a8a29e', marginTop: 2 }}>
                    {g.val !== null ? g.val.toFixed(1) : '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px', fontSize: 10.8, lineHeight: 1.65 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 6 }}>
              Chứng chỉ & Thành tích
            </div>
            <div><strong>IELTS:</strong> {g3.ielts}</div>
            <div><strong>Ngoại ngữ khác:</strong> {g3.otherLanguages}</div>
            <div><strong>SAT:</strong> {g3.sat}</div>
            <div><strong>Giải thưởng / thành tích:</strong> {g3.awards}</div>
          </div>
        </div>

        {/* Strengths & Favorite subjects */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
          <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
              Các môn học có thế mạnh
            </div>
            <div style={{ fontSize: 11, color: '#44403c', lineHeight: 1.6 }}>
              {g3.favoriteSubjects.length > 0 ? g3.favoriteSubjects.join(' · ') : 'Chưa cập nhật'}
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', margin: '12px 0 6px' }}>
              Thế mạnh nổi bật
            </div>
            <div style={{ fontSize: 11, color: '#44403c', lineHeight: 1.6 }}>
              {g3.strengths.length > 0 ? g3.strengths.join(' · ') : 'Chưa cập nhật'}
            </div>
          </div>

          <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
              Sở thích và lĩnh vực quan tâm
            </div>
            <div style={{ fontSize: 11, color: '#44403c', lineHeight: 1.6 }}>
              <div><strong>Sở thích:</strong> {g3.hobbies}</div>
              <div style={{ marginTop: 6 }}>
                <strong>Lĩnh vực nghề nghiệp:</strong>{' '}
                {g3.careerFields.length > 0 ? g3.careerFields.join(' · ') : 'Chưa cập nhật'}
              </div>
              <div style={{ marginTop: 6 }}>
                <strong>Nhóm ngành đang tìm hiểu:</strong>{' '}
                {g3.interestedMajorGroups.length > 0
                  ? g3.interestedMajorGroups.join(' · ')
                  : 'Chưa cập nhật'}
              </div>
            </div>
          </div>
        </div>

        {/* Considering majors */}
        <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px', marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            Các ngành học học sinh đang cân nhắc ({g3.consideringMajors.length})
          </div>
          {g3.consideringMajors.length === 0 ? (
            <div style={{ fontSize: 11, color: '#78716c' }}>Chưa cập nhật ngành học đang cân nhắc.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10.5 }}>
              <thead>
                <tr style={{ backgroundColor: '#fafaf9', color: '#44403c' }}>
                  <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4' }}>Ngành học</th>
                  <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid #e7e5e4' }}>Trường đại học</th>
                  <th style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #e7e5e4' }}>Tổ hợp</th>
                </tr>
              </thead>
              <tbody>
                {g3.consideringMajors.slice(0, 8).map((m, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '6px 8px', fontWeight: 700, color: '#1c1917' }}>{m.major}</td>
                    <td style={{ padding: '6px 8px', color: '#57534e' }}>{m.university}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700, color: '#ea580c' }}>
                      {m.combo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Personal factors */}
        <div style={{ border: '1px solid #fde68a', backgroundColor: '#fffbeb', borderRadius: 14, padding: '14px 16px' }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 6 }}>
            Những yếu tố cá nhân ảnh hưởng đến quyết định lựa chọn
          </div>
          {g3.personalDecisionFactors.length === 0 ? (
            <div style={{ fontSize: 11, color: '#78716c' }}>
              Chưa có ghi nhận từ nhật ký quyết định của học sinh.
            </div>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 10.8, color: '#44403c', lineHeight: 1.6 }}>
              {g3.personalDecisionFactors.slice(0, 6).map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </PageFrame>

      {/* TRANG 4: NHÓM 4 */}
      <PageFrame pageNumber={4} title="Nhóm 4 · Phân tầng nguyện vọng" report={report}>
        <SectionTitle
          badge="NHÓM 4 · PHƯƠNG ÁN PHÂN TẦNG NGUYỆN VỌNG & DỰ KIẾN HỌC PHÍ"
          title="Ba tầng nguyện vọng xét tuyển đại học"
        />

        <TierTable
          title="1. Nhóm ưu tiên cao (mục tiêu thử thách)"
          accent="#ea580c"
          bg="#fff7ed"
          items={g4.highPriority.slice(0, 5)}
        />
        <TierTable
          title="2. Nhóm phù hợp (tương thích tốt với năng lực)"
          accent="#d97706"
          bg="#fffbeb"
          items={g4.suitable.slice(0, 5)}
        />
        <TierTable
          title="3. Nhóm an toàn (phương án dự phòng)"
          accent="#0f766e"
          bg="#f0fdfa"
          items={g4.safe.slice(0, 5)}
        />

        <div style={{ border: '1px solid #e7e5e4', borderRadius: 12, padding: '12px 16px', backgroundColor: '#fafaf9', marginTop: 10 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1c1917', marginBottom: 4 }}>
            Nhận xét định hướng phân tầng
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 10.5, color: '#44403c', lineHeight: 1.6 }}>
            {g4.orientationNotes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
          <div style={{ marginTop: 8, fontSize: 9.5, color: '#78716c' }}>
            Lưu ý: Các mức học phí chưa có dữ liệu chính thức được hiển thị nguyên trạng là “Chưa có thông tin”.
          </div>
        </div>
      </PageFrame>

      {/* TRANG CUỐI: GHI CHÚ, KHUYẾN NGHỊ & LIÊN KẾT TƯ VẤN */}
      <PageFrame pageNumber={5} title="Khuyến nghị & Tổng kết" report={report}>
        <SectionTitle
          badge="TỔNG KẾT · GHI CHÚ & KHUYẾN NGHỊ"
          title="Khuyến nghị đồng hành và thời điểm cập nhật"
        />

        <div style={{ border: '1px solid #fde68a', backgroundColor: '#fffbeb', borderRadius: 14, padding: '16px 18px', marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            Khuyến nghị trọng tâm cho giai đoạn tiếp theo
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 11, color: '#44403c', lineHeight: 1.7 }}>
            <li>
              Giữ danh sách nguyện vọng tinh gọn trong 3 nhóm (Ưu tiên cao – Phù hợp – An toàn) để
              giảm áp lực và hạn chế tình trạng quá tải lựa chọn.
            </li>
            <li>
              Tiếp tục cập nhật điểm thi thử các lần tiếp theo, điểm HSA/TSA (nếu thi) và mức học
              phí chính thức từ đề án tuyển sinh từng trường năm 2027.
            </li>
            <li>
              Sau mỗi buổi trao đổi với cố vấn hoặc đọc trải nghiệm thực tế trong Sổ tay, hãy đánh
              giá lại mức độ tự tin để theo dõi sự chuyển biến rõ ràng.
            </li>
            {g1.overloadScore >= 45 && (
              <li>
                <strong>Lưu ý ưu tiên:</strong> Chỉ số quá tải hiện đạt {g1.overloadScore}/100 ({g1.overloadLevelLabel}).
                Khuyến nghị trao đổi sớm với cố vấn hoặc thầy cô định hướng để chốt lại phương án trọng tâm.
              </li>
            )}
          </ul>
        </div>

        {/* Advisory summary */}
        <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '16px 18px', marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1c1917', marginBottom: 8 }}>
            Tình trạng liên kết Mạng lưới cố vấn
          </div>
          <div style={{ fontSize: 11, color: '#44403c', lineHeight: 1.7 }}>
            <div>
              <strong>Cố vấn đã phân công:</strong>{' '}
              {report.advisory.assignments.length > 0
                ? report.advisory.assignments.map((a) => `${a.advisorName} (${a.groupName})`).join(' · ')
                : 'Chưa phân công'}
            </div>
            <div>
              <strong>Đề xuất điều chỉnh nguyện vọng đã gửi:</strong> {report.advisory.proposals.length}
            </div>
            <div>
              <strong>Số lần đánh giá lại mức độ tự tin:</strong>{' '}
              {report.advisory.confidenceReflections.length}
            </div>
          </div>

          {report.advisory.proposals.length > 0 && (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, marginTop: 10 }}>
              <thead>
                <tr style={{ backgroundColor: '#fafaf9' }}>
                  <th style={{ textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Ngày gửi</th>
                  <th style={{ textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Người gửi</th>
                  <th style={{ textAlign: 'left', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Lý do</th>
                  <th style={{ textAlign: 'right', padding: '5px 8px', borderBottom: '1px solid #e7e5e4' }}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {report.advisory.proposals.slice(0, 6).map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f5f5f4' }}>
                    <td style={{ padding: '5px 8px', color: '#57534e' }}>{p.createdAt}</td>
                    <td style={{ padding: '5px 8px', fontWeight: 600 }}>{p.advisorName}</td>
                    <td style={{ padding: '5px 8px', color: '#44403c' }}>{p.reason}</td>
                    <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, color: p.status === 'accepted' ? '#0f766e' : p.status === 'rejected' ? '#be123c' : '#d97706' }}>
                      {p.status === 'accepted' ? 'Đã chấp nhận' : p.status === 'rejected' ? 'Từ chối' : 'Chờ phản hồi'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Metadata & Notes box */}
        <div style={{ border: '1px solid #e7e5e4', borderRadius: 14, padding: '16px 18px', backgroundColor: '#fafaf9' }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#1c1917', marginBottom: 6 }}>
            Ghi chú dữ liệu & Thời điểm cập nhật
          </div>
          <div style={{ fontSize: 10.5, color: '#57534e', lineHeight: 1.7 }}>
            <div><strong>Thời điểm xuất báo cáo:</strong> {report.generatedAtText}</div>
            <div><strong>Cập nhật hồ sơ gần nhất:</strong> {report.lastUpdatedText}</div>
            <div>
              <strong>Chế độ báo cáo:</strong>{' '}
              {report.isAnonymous
                ? 'Bản mẫu ẩn danh – đã loại bỏ toàn bộ họ tên, email, trường học và thông tin nhận diện cá nhân.'
                : 'Bản báo cáo đầy đủ – chỉ dành cho học sinh sở hữu hồ sơ và người được phân quyền hợp lệ.'}
            </div>
            <div style={{ marginTop: 6 }}>
              Báo cáo được tạo trực tiếp từ dữ liệu thực tế lưu trong trình duyệt (LocalStorage demo)
              của hệ thống An Tâm Tuyển Sinh – Smart UniChoice.
            </div>
          </div>
        </div>
      </PageFrame>
    </div>
  );
};
