import {
  ADMISSION_COMBOS,
  AcademicProfile,
  AccountStore,
  AdmissionOption,
  AnalyticsSummary,
  AppState,
  CRITERIA_LIST,
  ChangeEventItem,
  OptionRecommendation,
  STATUS_META,
  StudentAccount,
  StudentProfile,
} from '../types/unichoice';

export const STORAGE_KEY = 'smart_unichoice_state_v1';
export const ACCOUNTS_STORAGE_KEY = 'smart_unichoice_accounts_v1';

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nowTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${todayISO()} ${hh}:${mm}`;
}

export function addDaysISO(baseISO: string, offset: number): string {
  const d = new Date(`${baseISO}T00:00:00`);
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateVN(isoDate?: string): string {
  if (!isoDate) return 'Chưa xác định';
  const [datePart, timePart] = isoDate.split(' ');
  const parts = datePart.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}${timePart ? ` · ${timePart}` : ''}`;
}

export function formatShortDateVN(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function daysBetween(startISO: string, endISO: string): number {
  if (!startISO || !endISO) return 0;
  const s = new Date(`${startISO}T00:00:00`);
  const e = new Date(`${endISO}T00:00:00`);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function getWeekRangeLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  const day = d.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = (dt: Date) =>
    `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
  return `${fmt(mon)} – ${fmt(sun)}`;
}

export function getMonthKey(isoDate: string): string {
  const p = isoDate.split('-');
  return p.length >= 2 ? `Tháng ${p[1]}/${p[0]}` : isoDate;
}

export function createDefaultAcademicProfile(): AcademicProfile {
  return {
    scores: {
      toan: 8.9,
      van: 8.0,
      anh: 8.8,
      ly: 8.6,
      hoa: 8.1,
      sinh: 7.8,
      su: 7.9,
      dia: 8.0,
      tin: 9.2,
    },
    desiredCombos: ['A01', 'K01', 'D01'],
    strengths: ['Tư duy logic & Toán học', 'Lập trình & Công nghệ', 'Giao tiếp & Ngoại ngữ'],
    customStrength: '',
  };
}

export function createDefaultData(): AppState {
  const today = todayISO();
  const dStart = addDaysISO(today, -28);
  const d24 = addDaysISO(today, -24);
  const d19 = addDaysISO(today, -19);
  const d14 = addDaysISO(today, -14);
  const d9 = addDaysISO(today, -9);
  const d5 = addDaysISO(today, -5);
  const d2 = addDaysISO(today, -2);

  return {
    profile: {
      fullName: 'Nguyễn Minh Anh',
      studentCode: 'HS-12A1-014',
      grade: 'Lớp 12',
      school: 'Trường THPT Chu Văn An',
      journeyStartDate: dStart,
      anonymizeInReport: false,
    },
    academicProfile: createDefaultAcademicProfile(),
    criteriaConfig: {
      customLabel: 'Môi trường câu lạc bộ & hoạt động sinh viên',
      weights: {
        interest: 5,
        fit: 5,
        finance: 4,
        location: 3,
        quality: 4,
        career: 5,
        competition: 3,
        custom: 2,
      },
    },
    options: [
      {
        id: 'opt-1',
        university: 'Đại học Bách khoa Hà Nội',
        major: 'Khoa học máy tính (IT1)',
        method: 'Đánh giá năng lực / Đánh giá tư duy',
        combo: 'A01',
        benchmarkScore: 27.2,
        strengthTags: ['Tư duy logic & Toán học', 'Lập trình & Công nghệ', 'Nghiên cứu khoa học'],
        reason: 'Thế mạnh về công nghệ, chương trình đào tạo chuyên sâu và cơ hội việc làm tốt.',
        pros: 'Chất lượng chuyên môn hàng đầu, nhiều phòng thí nghiệm nghiên cứu.',
        cons: 'Điểm chuẩn rất cao, áp lực học tập lớn.',
        interest: 5,
        fit: 4,
        status: 'priority',
        startDate: dStart,
        decidedDate: '',
        scores: {
          interest: 5,
          fit: 4,
          finance: 4,
          location: 4,
          quality: 5,
          career: 5,
          competition: 2,
          custom: 4,
        },
        compareNote: 'Cần ôn thi Đánh giá tư duy thật chắc để tăng cơ hội trúng tuyển.',
        statusHistory: [
          { date: dStart, from: '', to: 'considering', reason: 'Bắt đầu đưa vào danh sách tìm hiểu.' },
          { date: d9, from: 'considering', to: 'priority', reason: 'Điểm thi thử Đánh giá tư duy đạt kết quả khả quan.' },
        ],
      },
      {
        id: 'opt-2',
        university: 'Trường Đại học Kinh tế Quốc dân',
        major: 'Kinh doanh số',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        combo: 'D01',
        benchmarkScore: 26.0,
        strengthTags: ['Phân tích kinh doanh', 'Giao tiếp & Ngoại ngữ', 'Lãnh đạo & Tổ chức'],
        reason: 'Kết hợp giữa kinh tế và công nghệ, phù hợp xu hướng chuyển đổi số.',
        pros: 'Môi trường năng động, tận dụng được chứng chỉ tiếng Anh hiện có.',
        cons: 'Học phí chương trình chất lượng cao khá cao so với dự kiến gia đình.',
        interest: 4,
        fit: 4,
        status: 'considering',
        startDate: dStart,
        decidedDate: '',
        scores: {
          interest: 4,
          fit: 4,
          finance: 3,
          location: 5,
          quality: 4,
          career: 4,
          competition: 3,
          custom: 5,
        },
        compareNote: 'Đang cân nhắc thêm về lộ trình học phí từng năm.',
        statusHistory: [
          { date: dStart, from: '', to: 'considering', reason: 'Quan tâm vì thích giao thoa giữa kinh doanh và công nghệ.' },
          { date: d19, from: 'considering', to: 'priority', reason: 'Tham gia ngày hội tư vấn tuyển sinh thấy rất hứng thú.' },
          { date: d14, from: 'priority', to: 'considering', reason: 'Lo ngại mức học phí nên hạ mức ưu tiên để xem xét thêm.' },
        ],
      },
      {
        id: 'opt-3',
        university: 'Học viện Công nghệ Bưu chính Viễn thông',
        major: 'An toàn thông tin',
        method: 'Xét điểm thi tốt nghiệp THPT',
        combo: 'A01',
        benchmarkScore: 25.5,
        strengthTags: ['Tư duy logic & Toán học', 'Lập trình & Công nghệ'],
        reason: 'Phương án an toàn hơn trong nhóm ngành công nghệ thông tin.',
        pros: 'Học phí hợp lý, chương trình sát thực tế doanh nghiệp.',
        cons: 'Ít hoạt động ngoại khóa đa dạng như các trường tổng hợp.',
        interest: 4,
        fit: 5,
        status: 'priority',
        startDate: d24,
        decidedDate: '',
        scores: {
          interest: 4,
          fit: 5,
          finance: 5,
          location: 4,
          quality: 4,
          career: 4,
          competition: 4,
          custom: 3,
        },
        compareNote: 'Phù hợp làm nguyện vọng chắc chắn.',
        statusHistory: [
          { date: d24, from: '', to: 'considering', reason: 'Thêm làm phương án dự phòng nhóm kỹ thuật.' },
          { date: d14, from: 'considering', to: 'eliminated', reason: 'Lúc đầu nghĩ chưa phù hợp với hướng bảo mật chuyên sâu.' },
          { date: d5, from: 'eliminated', to: 'priority', reason: 'Sau khi tìm hiểu kỹ khung chương trình và trao đổi với anh khóa trên, quyết định quay lại ưu tiên.' },
        ],
      },
      {
        id: 'opt-4',
        university: 'Trường Đại học Ngoại thương',
        major: 'Kinh tế đối ngoại',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        combo: 'D01',
        benchmarkScore: 27.5,
        strengthTags: ['Giao tiếp & Ngoại ngữ', 'Phân tích kinh doanh'],
        reason: 'Thương hiệu đào tạo tốt, nhiều bạn bè cùng lớp lựa chọn.',
        pros: 'Môi trường giao tiếp tiếng Anh tốt, mạng lưới cựu sinh viên mạnh.',
        cons: 'Không thiên về lập trình và kỹ thuật như sở thích ban đầu.',
        interest: 3,
        fit: 3,
        status: 'eliminated',
        startDate: d24,
        decidedDate: '',
        scores: {
          interest: 3,
          fit: 3,
          finance: 3,
          location: 4,
          quality: 5,
          career: 4,
          competition: 2,
          custom: 5,
        },
        compareNote: 'Tạm loại để tập trung vào nhóm ngành công nghệ và dữ liệu.',
        statusHistory: [
          { date: d24, from: '', to: 'considering', reason: 'Đưa vào danh sách vì nhiều bạn cùng lớp đăng ký.' },
          { date: d9, from: 'considering', to: 'eliminated', reason: 'Nhận ra bản thân thích xây dựng sản phẩm công nghệ hơn.' },
        ],
      },
      {
        id: 'opt-5',
        university: 'Trường Đại học Công nghệ - ĐHQGHN',
        major: 'Hệ thống thông tin',
        method: 'Đánh giá năng lực / Đánh giá tư duy',
        combo: 'K01',
        benchmarkScore: 26.2,
        strengthTags: ['Tư duy logic & Toán học', 'Lập trình & Công nghệ', 'Giao tiếp & Ngoại ngữ'],
        reason: 'Có nhiều phương thức xét tuyển và học bổng khuyến khích học tập.',
        pros: 'Cân bằng giữa kỹ thuật phần mềm và phân tích hệ thống.',
        cons: 'Chưa rõ lộ trình thực tập năm 3 so với Bách khoa.',
        interest: 4,
        fit: 4,
        status: 'considering',
        startDate: d19,
        decidedDate: '',
        scores: {
          interest: 4,
          fit: 4,
          finance: 5,
          location: 4,
          quality: 4,
          career: 4,
          competition: 3,
          custom: 4,
        },
        compareNote: 'Cần đọc thêm đề án tuyển sinh năm nay.',
        statusHistory: [
          { date: d19, from: '', to: 'considering', reason: 'Mở rộng thêm lựa chọn cho kỳ thi Đánh giá năng lực.' },
        ],
      },
    ],
    journals: [
      {
        id: 'jrn-1',
        date: dStart,
        title: 'Bắt đầu lập danh sách ngành và trường mục tiêu',
        optionName: 'Khoa học máy tính (ĐH Bách khoa HN) & Kinh doanh số (NEU)',
        method: 'Đánh giá năng lực / Đánh giá tư duy',
        interestReason: 'Muốn chọn ngành vừa có triển vọng nghề nghiệp vừa hợp môn Toán và Tin học.',
        hesitationFactors: 'Có quá nhiều thông tin tuyển sinh và nhiều phương thức xét tuyển khác nhau.',
        decisionReason: 'Tạm giữ cả hướng công nghệ và kinh tế số để tìm hiểu sâu hơn.',
        changeFactors: 'Chưa có thay đổi lớn, mới ở bước thu thập thông tin.',
        confidence: 3,
        confusion: 4,
        durationMinutes: 45,
        notes: 'Cần lập bảng so sánh học phí và điểm chuẩn 3 năm gần nhất.',
      },
      {
        id: 'jrn-2',
        date: d24,
        title: 'Phân vân khi thấy bạn bè chọn nhiều trường kinh tế',
        optionName: 'Kinh tế đối ngoại - Trường ĐH Ngoại thương',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        interestReason: 'Có điểm tiếng Anh tốt và thấy môi trường năng động.',
        hesitationFactors: 'Sợ bỏ lỡ sở thích lập trình nhưng cũng lo ngành kỹ thuật khó cạnh tranh.',
        decisionReason: 'Thêm phương án dự phòng để cảm thấy yên tâm hơn.',
        changeFactors: 'Ảnh hưởng từ cuộc trò chuyện với nhóm bạn thân.',
        confidence: 2,
        confusion: 5,
        durationMinutes: 55,
        notes: 'Cảm thấy hơi rối khi đọc quá nhiều bài chia sẻ trên mạng xã hội.',
      },
      {
        id: 'jrn-3',
        date: d19,
        title: 'Tham khảo thêm đề án tuyển sinh ĐHQGHN',
        optionName: 'Hệ thống thông tin - Trường ĐH Công nghệ',
        method: 'Đánh giá năng lực / Đánh giá tư duy',
        interestReason: 'Đọc thấy học phí phù hợp và có kỳ thi Đánh giá năng lực riêng.',
        hesitationFactors: 'Không biết nên ôn song song hai kỳ thi riêng hay tập trung một kỳ thi.',
        decisionReason: 'Bổ sung vào danh sách đang cân nhắc để so sánh.',
        changeFactors: 'Muốn tăng xác suất trúng tuyển bằng nhiều phương thức.',
        confidence: 3,
        confusion: 4,
        durationMinutes: 40,
        notes: 'Hỏi thêm thầy giáo chủ nhiệm về lịch thi thử.',
      },
      {
        id: 'jrn-4',
        date: d14,
        title: 'Rà soát lại tài chính gia đình và mức độ yêu thích',
        optionName: 'Kinh doanh số - Trường ĐH Kinh tế Quốc dân',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        interestReason: 'Ngành học mới và năng động.',
        hesitationFactors: 'Học phí cao hơn mặt bằng chung và áp lực chi phí sinh hoạt.',
        decisionReason: 'Hạ mức ưu tiên của Kinh doanh số, tạm loại An toàn thông tin vì chưa hiểu rõ ngành.',
        changeFactors: 'Trao đổi thẳng thắn với bố mẹ về ngân sách học đại học.',
        confidence: 3,
        confusion: 4,
        durationMinutes: 50,
        notes: 'Việc trao đổi với gia đình giúp tiêu chí tài chính rõ ràng hơn.',
      },
      {
        id: 'jrn-5',
        date: d9,
        title: 'Loại bỏ ngành không phù hợp sở thích cốt lõi',
        optionName: 'Kinh tế đối ngoại - Trường ĐH Ngoại thương',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        interestReason: 'Trước đây quan tâm vì danh tiếng trường.',
        hesitationFactors: 'Không còn phân vân nhiều về ngành này nữa.',
        decisionReason: 'Chuyển sang trạng thái Đã loại bỏ để tập trung cho nhóm Công nghệ thông tin.',
        changeFactors: 'Điểm thi thử Đánh giá tư duy tốt lên giúp tự tin hơn với khối kỹ thuật.',
        confidence: 4,
        confusion: 3,
        durationMinutes: 35,
        notes: 'Sau khi thu hẹp danh sách cảm thấy nhẹ đầu hơn hẳn.',
      },
      {
        id: 'jrn-6',
        date: d5,
        title: 'Xem xét lại An toàn thông tin làm phương án ưu tiên',
        optionName: 'An toàn thông tin - Học viện Công nghệ Bưu chính Viễn thông',
        method: 'Xét điểm thi tốt nghiệp THPT',
        interestReason: 'Đọc kỹ khung chương trình thấy nhiều môn lập trình và mạng rất thú vị.',
        hesitationFactors: 'Băn khoăn giữa việc ôn thi tốt nghiệp hay dồn lực cho Đánh giá tư duy.',
        decisionReason: 'Khôi phục từ Đã loại bỏ lên Ưu tiên.',
        changeFactors: 'Được anh khóa trên chia sẻ thực tế cơ hội thực tập năm 3.',
        confidence: 4,
        confusion: 2,
        durationMinutes: 40,
        notes: 'Hiện còn 2 phương án ưu tiên rõ ràng, mức độ tự tin cải thiện.',
      },
      {
        id: 'jrn-7',
        date: d2,
        title: 'Kiểm tra lại sự cân bằng giữa 2 nguyện vọng hàng đầu',
        optionName: 'Khoa học máy tính (BKHN) & An toàn thông tin (PTIT)',
        method: 'Đánh giá năng lực / Đánh giá tư duy',
        interestReason: 'Cả hai đều đúng định hướng công nghệ và phù hợp năng lực Toán - Tin.',
        hesitationFactors: 'Cần giữ phong độ ôn tập ổn định trong giai đoạn nước rút.',
        decisionReason: 'Giữ nguyên thứ tự ưu tiên hiện tại, chưa chốt cuối cùng cho đến sau kỳ thi thử tới.',
        changeFactors: 'Không thay đổi quyết định trong tuần này.',
        confidence: 5,
        confusion: 2,
        durationMinutes: 30,
        notes: 'Cảm thấy rõ tiêu chí quan trọng nhất với mình là: Phù hợp năng lực, Triển vọng nghề nghiệp và Tài chính.',
      },
    ],
    activities: [
      { id: 'act-1', time: `${d2} 20:15`, type: 'journal', text: 'Ghi nhật ký: Kiểm tra lại sự cân bằng giữa 2 nguyện vọng hàng đầu' },
      { id: 'act-2', time: `${d5} 19:40`, type: 'status', text: 'Khôi phục phương án "An toàn thông tin" từ Đã loại bỏ sang Ưu tiên' },
      { id: 'act-3', time: `${d9} 21:10`, type: 'status', text: 'Chuyển "Kinh tế đối ngoại - ĐH Ngoại thương" sang Đã loại bỏ' },
      { id: 'act-4', time: `${d9} 20:50`, type: 'status', text: 'Đánh dấu ưu tiên cho "Khoa học máy tính (IT1) - ĐH Bách khoa Hà Nội"' },
      { id: 'act-5', time: `${d14} 18:30`, type: 'status', text: 'Điều chỉnh trạng thái "Kinh doanh số" từ Ưu tiên về Đang cân nhắc' },
    ],
    selectedCompareIds: ['opt-1', 'opt-2', 'opt-3'],
  };
}

export function createSecondSampleData(): AppState {
  const today = todayISO();
  const dStart = addDaysISO(today, -18);
  const d12 = addDaysISO(today, -12);
  const d7 = addDaysISO(today, -7);
  const d3 = addDaysISO(today, -3);

  return {
    profile: {
      fullName: 'Trần Hoàng Nam',
      studentCode: 'HS-11A3-028',
      grade: 'Lớp 11',
      school: 'Trường THPT Lê Quý Đôn',
      journeyStartDate: dStart,
      anonymizeInReport: false,
    },
    academicProfile: {
      scores: {
        toan: 7.9,
        van: 8.8,
        anh: 9.0,
        ly: 7.4,
        hoa: 7.2,
        sinh: 7.5,
        su: 8.7,
        dia: 8.5,
        tin: 7.8,
      },
      desiredCombos: ['D01', 'C00'],
      strengths: ['Giao tiếp & Ngoại ngữ', 'Ngôn ngữ & Viết lách', 'Sáng tạo & Thiết kế'],
      customStrength: '',
    },
    criteriaConfig: {
      customLabel: 'Cơ hội thực tập truyền thông',
      weights: {
        interest: 5,
        fit: 5,
        finance: 3,
        location: 4,
        quality: 4,
        career: 4,
        competition: 3,
        custom: 4,
      },
    },
    options: [
      {
        id: 'opt-nam-1',
        university: 'Học viện Báo chí và Tuyên truyền',
        major: 'Truyền thông đa phương tiện',
        method: 'Xét học bạ THPT',
        combo: 'D01',
        benchmarkScore: 25.5,
        strengthTags: ['Sáng tạo & Thiết kế', 'Ngôn ngữ & Viết lách', 'Giao tiếp & Ngoại ngữ'],
        reason: 'Phù hợp thế mạnh viết nội dung, quay dựng video và làm truyền thông sự kiện trường.',
        pros: 'Môi trường năng động, đúng sở trường sáng tạo nội dung',
        cons: 'Điểm chuẩn xét học bạ khá cao',
        interest: 5,
        fit: 5,
        status: 'priority',
        startDate: dStart,
        decidedDate: '',
        scores: { interest: 5, fit: 5, finance: 4, location: 5, quality: 4, career: 4, competition: 3, custom: 5 },
        compareNote: 'Ngành phù hợp nhất với hồ sơ ngoại khóa hiện tại.',
        statusHistory: [
          { date: dStart, from: '', to: 'considering', reason: 'Bắt đầu tìm hiểu từ định hướng khối D01' },
          { date: d7, from: 'considering', to: 'priority', reason: 'Điểm học bạ D01 đạt 25.7, vượt nhẹ mức tham khảo' },
        ],
      },
      {
        id: 'opt-nam-2',
        university: 'Đại học Ngoại thương',
        major: 'Ngôn ngữ Anh thương mại',
        method: 'Xét tuyển kết hợp chứng chỉ quốc tế',
        combo: 'D01',
        benchmarkScore: 26.8,
        strengthTags: ['Giao tiếp & Ngoại ngữ', 'Phân tích kinh doanh'],
        reason: 'Có lợi thế môn Tiếng Anh và muốn mở rộng sang môi trường doanh nghiệp quốc tế.',
        pros: 'Môi trường học tiếng Anh mạnh, nhiều câu lạc bộ',
        cons: 'Cạnh tranh cao, học phí cao hơn nhóm trường công lập khác',
        interest: 4,
        fit: 4,
        status: 'considering',
        startDate: d12,
        decidedDate: '',
        scores: { interest: 4, fit: 4, finance: 3, location: 5, quality: 5, career: 5, competition: 2, custom: 4 },
        compareNote: 'Cần thêm chứng chỉ IELTS để tăng lợi thế xét kết hợp.',
        statusHistory: [
          { date: d12, from: '', to: 'considering', reason: 'Thêm vào danh sách để mở rộng hướng ngoại ngữ' },
        ],
      },
      {
        id: 'opt-nam-3',
        university: 'Trường ĐH Khoa học Xã hội & Nhân văn',
        major: 'Quan hệ công chúng',
        method: 'Xét điểm thi tốt nghiệp THPT',
        combo: 'C00',
        benchmarkScore: 27.2,
        strengthTags: ['Ngôn ngữ & Viết lách', 'Giao tiếp & Ngoại ngữ'],
        reason: 'Điểm Văn – Sử – Địa ổn định, thích hợp hướng nghiên cứu xã hội và báo chí.',
        pros: 'Thế mạnh khối C00 vững, học phí hợp lý',
        cons: 'Điểm chuẩn khối C00 thường tăng cao',
        interest: 4,
        fit: 4,
        status: 'considering',
        startDate: d7,
        decidedDate: '',
        scores: { interest: 4, fit: 4, finance: 5, location: 4, quality: 4, career: 4, competition: 2, custom: 4 },
        compareNote: 'Phương án dự phòng tốt nếu tập trung ôn thi khối C00.',
        statusHistory: [
          { date: d7, from: '', to: 'considering', reason: 'Bổ sung thêm tổ hợp C00 để giảm rủi ro' },
        ],
      },
    ],
    journals: [
      {
        id: 'jrn-nam-1',
        date: d12,
        title: 'Khảo sát giữa Truyền thông và Ngôn ngữ Anh',
        optionName: 'Truyền thông đa phương tiện',
        method: 'Xét học bạ THPT',
        interestReason: 'Thích sản xuất nội dung số và dẫn chương trình câu lạc bộ.',
        hesitationFactors: 'Phân vân xem nên học chuyên sâu ngoại ngữ hay học truyền thông.',
        decisionReason: 'Tạm giữ cả hai để theo dõi thêm điểm học kỳ tới.',
        changeFactors: 'Tìm hiểu thêm giáo trình đào tạo của hai trường.',
        confidence: 3,
        confusion: 4,
        durationMinutes: 40,
        notes: 'Cần hỏi thêm anh chị khóa trên đang học Truyền thông.',
      },
      {
        id: 'jrn-nam-2',
        date: d3,
        title: 'Đối chiếu học bạ khối D01 và C00',
        optionName: 'Truyền thông đa phương tiện',
        method: 'Xét học bạ THPT',
        interestReason: 'Tổng điểm Văn – Anh – Toán hiện tại rất sát mục tiêu.',
        hesitationFactors: 'Vẫn lo áp lực điểm chuẩn năm tới tăng nhẹ.',
        decisionReason: 'Đặt Truyền thông đa phương tiện lên nhóm Ưu tiên.',
        changeFactors: 'Điểm kiểm tra Tiếng Anh kỳ này cải thiện lên 9.0.',
        confidence: 4,
        confusion: 2,
        durationMinutes: 30,
        notes: 'Mức tự tin tăng rõ sau khi đối chiếu bảng điểm.',
      },
    ],
    activities: [
      { id: 'act-nam-1', time: `${d3} 19:45`, type: 'journal', text: 'Ghi nhật ký: Đối chiếu học bạ khối D01 và C00' },
      { id: 'act-nam-2', time: `${d7} 20:10`, type: 'status', text: 'Đánh dấu ưu tiên cho "Truyền thông đa phương tiện"' },
    ],
    selectedCompareIds: ['opt-nam-1', 'opt-nam-2', 'opt-nam-3'],
  };
}

export function createEmptyAccountState(profile: Partial<StudentProfile>): AppState {
  const baseCriteria = createDefaultData().criteriaConfig;
  return {
    profile: {
      fullName: profile.fullName?.trim() || 'Học sinh THPT',
      studentCode: profile.studentCode?.trim() || `HS-${String(Math.floor(100 + Math.random() * 900))}`,
      grade: profile.grade || 'Lớp 12',
      school: profile.school?.trim() || 'Trường THPT',
      journeyStartDate: profile.journeyStartDate || todayISO(),
      anonymizeInReport: false,
    },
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
    criteriaConfig: baseCriteria,
    options: [],
    journals: [],
    activities: [
      {
        id: `act-${Date.now()}`,
        time: nowTimestamp(),
        type: 'profile',
        text: `Khởi tạo tài khoản học sinh "${profile.fullName?.trim() || 'Học sinh THPT'}"`,
      },
    ],
    selectedCompareIds: [],
  };
}

export function normalizeAppState(parsed: AppState): AppState {
  const def = createDefaultData();
  const defaultById = new Map(def.options.map((o) => [o.id, o]));
  const migratedOptions: AdmissionOption[] = (parsed.options || []).map((opt) => {
    const match = defaultById.get(opt.id);
    return {
      ...opt,
      combo: opt.combo || match?.combo || 'A01',
      benchmarkScore:
        typeof opt.benchmarkScore === 'number'
          ? opt.benchmarkScore
          : match?.benchmarkScore ?? 25.0,
      strengthTags: Array.isArray(opt.strengthTags)
        ? opt.strengthTags
        : match?.strengthTags ?? [],
    };
  });

  return {
    ...def,
    ...parsed,
    academicProfile: parsed.academicProfile
      ? {
          ...def.academicProfile,
          ...parsed.academicProfile,
          scores: { ...def.academicProfile.scores, ...(parsed.academicProfile.scores || {}) },
        }
      : def.academicProfile,
    options: migratedOptions,
    activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    selectedCompareIds: Array.isArray(parsed.selectedCompareIds) ? parsed.selectedCompareIds : [],
  };
}

export function loadAppState(): AppState {
  const def = createDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      return def;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.profile || !Array.isArray(parsed.options) || !Array.isArray(parsed.journals)) {
      throw new Error('Dữ liệu không hợp lệ');
    }
    return normalizeAppState(parsed);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
    return def;
  }
}

export function saveAppState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadAccountStore(): AccountStore {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AccountStore;
      if (parsed && Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
        const accounts: StudentAccount[] = parsed.accounts
          .filter((a) => a && a.id && a.state && a.state.profile)
          .map((a) => ({
            id: a.id,
            createdAt: a.createdAt || todayISO(),
            state: normalizeAppState(a.state),
          }));
        if (accounts.length > 0) {
          const validActive = accounts.some((a) => a.id === parsed.activeAccountId)
            ? parsed.activeAccountId
            : accounts[0].id;
          return { activeAccountId: validActive, accounts };
        }
      }
    }
  } catch {
    // Khởi tạo lại bên dưới nếu dữ liệu lỗi
  }

  const firstState = loadAppState();
  const secondState = createSecondSampleData();
  const initialStore: AccountStore = {
    activeAccountId: 'acc-1',
    accounts: [
      { id: 'acc-1', createdAt: firstState.profile.journeyStartDate || todayISO(), state: firstState },
      { id: 'acc-2', createdAt: secondState.profile.journeyStartDate || todayISO(), state: secondState },
    ],
  };
  saveAccountStore(initialStore);
  return initialStore;
}

export function saveAccountStore(store: AccountStore): void {
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(store));
  const active = store.accounts.find((a) => a.id === store.activeAccountId) || store.accounts[0];
  if (active) {
    saveAppState(active.state);
  }
}

export function calculateComboScore(
  scores: AcademicProfile['scores'],
  comboCode: string
): number {
  const combo = ADMISSION_COMBOS.find((c) => c.code === comboCode);
  if (!combo) return 0;
  const total = combo.subjects.reduce((sum, key) => sum + (Number(scores[key]) || 0), 0);
  return Number(total.toFixed(2));
}

export function evaluateOptionRecommendations(state: AppState): OptionRecommendation[] {
  const activeOptions = state.options.filter((o) => o.status !== 'eliminated');
  const ap = state.academicProfile;
  const weights = state.criteriaConfig.weights;
  const totalWeight = CRITERIA_LIST.reduce((s, c) => s + (Number(weights[c.key]) || 0), 0);

  const studentStrengthSet = new Set(ap.strengths);
  if (ap.customStrength.trim()) {
    studentStrengthSet.add(ap.customStrength.trim().toLowerCase());
  }

  return activeOptions
    .map((opt) => {
      const comboMatched = ap.desiredCombos.includes(opt.combo);
      const comboMatchPoints = comboMatched ? 25 : 0;

      const comboScore = calculateComboScore(ap.scores, opt.combo);
      const benchmark = Number(opt.benchmarkScore) || 24;
      const scoreGap = Number((comboScore - benchmark).toFixed(2));

      // Điểm đáp ứng học bạ (tối đa 30đ): đạt hoặc vượt ngưỡng chuẩn đạt tối đa 30đ, thiếu điểm trừ dần
      let scoreFitPoints = 0;
      if (comboScore > 0) {
        if (scoreGap >= 0.5) {
          scoreFitPoints = 30;
        } else if (scoreGap >= 0) {
          scoreFitPoints = 28;
        } else {
          scoreFitPoints = Math.max(0, Number((28 + scoreGap * 4.5).toFixed(1)));
        }
      }

      // Khớp sở trường cá nhân (tối đa 25đ)
      const optStrengths = opt.strengthTags || [];
      const matchedStrengths = optStrengths.filter(
        (tag) =>
          studentStrengthSet.has(tag) ||
          (ap.customStrength.trim() &&
            tag.toLowerCase().includes(ap.customStrength.trim().toLowerCase()))
      );
      let strengthMatchPoints = 0;
      if (optStrengths.length > 0) {
        strengthMatchPoints = Number(
          (Math.min(1, matchedStrengths.length / Math.min(2, optStrengths.length)) * 25).toFixed(1)
        );
      } else {
        strengthMatchPoints = 10;
      }

      // Mức độ phù hợp tiêu chí cá nhân (tối đa 20đ)
      let criteriaPoints = 12;
      if (totalWeight > 0) {
        const wSum = CRITERIA_LIST.reduce((acc, c) => {
          const sc = Number(
            opt.scores?.[c.key] ?? (c.key === 'interest' ? opt.interest : c.key === 'fit' ? opt.fit : 3)
          );
          return acc + sc * (Number(weights[c.key]) || 0);
        }, 0);
        criteriaPoints = Number(((wSum / (totalWeight * 5)) * 20).toFixed(1));
      }

      const totalMatchScore = Number(
        (comboMatchPoints + scoreFitPoints + strengthMatchPoints + criteriaPoints).toFixed(1)
      );

      return {
        option: opt,
        totalMatchScore,
        comboMatched,
        comboScore,
        scoreFitPoints,
        comboMatchPoints,
        strengthMatchPoints,
        criteriaPoints,
        matchedStrengths,
        scoreGap,
      };
    })
    .sort((a, b) => b.totalMatchScore - a.totalMatchScore);
}

export function computeAnalytics(state: AppState): AnalyticsSummary {
  const options = state.options;
  const sortedJournals = [...state.journals].sort((a, b) => a.date.localeCompare(b.date));
  const today = todayISO();

  const consideringCount = options.filter((o) => o.status === 'considering' || o.status === 'priority').length;
  const priorityCount = options.filter((o) => o.status === 'priority').length;
  const eliminatedCount = options.filter((o) => o.status === 'eliminated').length;
  const decidedCount = options.filter((o) => o.status === 'decided').length;

  const uniqueUniversities = new Set(
    options.filter((o) => o.status !== 'eliminated').map((o) => o.university.trim().toLowerCase())
  ).size;
  const uniqueMethods = new Set(
    options.filter((o) => o.status !== 'eliminated').map((o) => o.method)
  ).size;

  let totalStatusChanges = 0;
  let priorityChanges = 0;
  let returnedFromEliminated = 0;
  let changedAfterDecided = 0;
  const changeEvents: ChangeEventItem[] = [];

  options.forEach((opt) => {
    (opt.statusHistory || []).forEach((h) => {
      if (h.from && h.from !== h.to) {
        totalStatusChanges += 1;
        changeEvents.push({
          date: h.date,
          optionTitle: `${opt.major} – ${opt.university}`,
          from: h.from,
          to: h.to,
          reason: h.reason,
        });
        if (h.to === 'priority' || h.from === 'priority') priorityChanges += 1;
        if (h.from === 'eliminated' && h.to !== 'eliminated') returnedFromEliminated += 1;
        if (h.from === 'decided' && h.to !== 'decided') changedAfterDecided += 1;
      }
    });
  });

  const latestJournal = sortedJournals.length ? sortedJournals[sortedJournals.length - 1] : null;
  const currentConfidence = latestJournal ? Number(latestJournal.confidence) : 0;
  const currentConfusion = latestJournal ? Number(latestJournal.confusion) : 0;

  const avgConfidence = sortedJournals.length
    ? Number((sortedJournals.reduce((s, j) => s + Number(j.confidence), 0) / sortedJournals.length).toFixed(2))
    : 0;
  const avgConfusion = sortedJournals.length
    ? Number((sortedJournals.reduce((s, j) => s + Number(j.confusion), 0) / sortedJournals.length).toFixed(2))
    : 0;

  const startDates = [
    state.profile.journeyStartDate,
    ...options.map((o) => o.startDate).filter(Boolean),
    ...sortedJournals.map((j) => j.date).filter(Boolean),
  ]
    .filter(Boolean)
    .sort();
  const earliestDate = startDates.length ? startDates[0] : today;
  const journeyDays = daysBetween(earliestDate, today);
  const totalThinkingMinutes = sortedJournals.reduce((s, j) => s + (Number(j.durationMinutes) || 0), 0);

  const optionDurations = options.map((opt) => {
    const endD = opt.status === 'decided' && opt.decidedDate ? opt.decidedDate : today;
    return {
      id: opt.id,
      title: opt.major,
      university: opt.university,
      status: opt.status,
      startDate: opt.startDate || earliestDate,
      endDate: opt.status === 'decided' ? opt.decidedDate : '',
      days: daysBetween(opt.startDate || earliestDate, endD),
    };
  });

  const decidedDurations = optionDurations.filter((d) => d.status === 'decided');
  const avgDecidedDays = decidedDurations.length
    ? Math.round(decidedDurations.reduce((s, d) => s + d.days, 0) / decidedDurations.length)
    : null;

  const weekMap: Record<string, number> = {};
  const monthMap: Record<string, number> = {};
  [...changeEvents]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((ev) => {
      const w = getWeekRangeLabel(ev.date);
      const m = getMonthKey(ev.date);
      weekMap[w] = (weekMap[w] || 0) + 1;
      monthMap[m] = (monthMap[m] || 0) + 1;
    });

  const timelineDates = Array.from(
    new Set([
      ...options.map((o) => o.startDate).filter(Boolean),
      ...changeEvents.map((e) => e.date).filter(Boolean),
      today,
    ])
  ).sort();

  const activeOptionsSeries = timelineDates.map((dt) => {
    let activeAtDate = 0;
    options.forEach((opt) => {
      if (!opt.startDate || opt.startDate > dt) return;
      const hist = (opt.statusHistory || [])
        .filter((h) => h.date <= dt)
        .sort((a, b) => a.date.localeCompare(b.date));
      const st = hist.length ? hist[hist.length - 1].to : opt.status;
      if (st === 'considering' || st === 'priority') activeAtDate += 1;
    });
    return { date: dt, count: activeAtDate };
  });

  const signals = [];
  const highConfusionJournals = sortedJournals.filter((j) => Number(j.confusion) >= 4).length;
  const lowConfidenceJournals = sortedJournals.filter((j) => Number(j.confidence) <= 2).length;

  if (consideringCount >= 5 && journeyDays >= 14) {
    signals.push({
      id: 'many-options-long',
      indicator: `Đang cân nhắc ${consideringCount} phương án trong ${journeyDays} ngày`,
      message: 'Bạn đang cân nhắc khá nhiều phương án. Hãy thử xác định 3 tiêu chí quan trọng nhất để thu hẹp lựa chọn.',
    });
  }
  if (totalStatusChanges >= 4 || changedAfterDecided >= 1) {
    signals.push({
      id: 'frequent-changes',
      indicator: `Có ${totalStatusChanges} lần thay đổi trạng thái phương án (${changedAfterDecided} lần thay đổi quyết định đã chốt)`,
      message: 'Bạn đã thay đổi quyết định nhiều lần. Hãy xem lại những lý do khiến bạn thay đổi để tìm ra tiêu chí phù hợp nhất.',
    });
  }
  if (returnedFromEliminated >= 1) {
    signals.push({
      id: 'revisit-eliminated',
      indicator: `Có ${returnedFromEliminated} lần quay lại phương án đã loại bỏ`,
      message: 'Bạn có xu hướng quay lại phương án đã loại bỏ trước đó. Bạn có thể dành thêm thời gian ghi lại những điều mình thực sự ưu tiên trước khi đưa ra quyết định.',
    });
  }
  if ((sortedJournals.length >= 2 && highConfusionJournals >= 2) || currentConfusion >= 4) {
    signals.push({
      id: 'sustained-confusion',
      indicator: `${highConfusionJournals}/${sortedJournals.length} bài nhật ký có mức phân vân từ 4/5 trở lên (hiện tại: ${currentConfusion}/5)`,
      message: 'Mức độ phân vân được ghi nhận ở mức cao trong nhiều lần theo dõi. Bạn có thể tạm dừng bổ sung thêm trường mới và sử dụng bảng phân tích ưu – nhược điểm để sắp xếp lại tiêu chí.',
    });
  }
  if (sortedJournals.length >= 2 && (lowConfidenceJournals >= 2 || (currentConfidence > 0 && currentConfidence <= 2))) {
    signals.push({
      id: 'low-confidence',
      indicator: `${lowConfidenceJournals}/${sortedJournals.length} bài nhật ký có mức tự tin từ 2/5 trở xuống (hiện tại: ${currentConfidence}/5)`,
      message: 'Mức độ tự tin vào lựa chọn hiện chưa cao. Hãy thử trao đổi thêm với thầy cô hoặc gia đình về các điều kiện thực tế của bạn.',
    });
  }

  return {
    consideringCount,
    priorityCount,
    eliminatedCount,
    decidedCount,
    uniqueUniversities,
    uniqueMethods,
    totalStatusChanges,
    priorityChanges,
    returnedFromEliminated,
    changedAfterDecided,
    currentConfidence,
    currentConfusion,
    avgConfidence,
    avgConfusion,
    earliestDate,
    journeyDays,
    totalThinkingMinutes,
    optionDurations,
    avgDecidedDays,
    changesByWeek: Object.entries(weekMap),
    changesByMonth: Object.entries(monthMap),
    activeOptionsSeries,
    sortedJournals,
    changeEvents,
    signals,
  };
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportJSONReport(state: AppState): void {
  const summary = computeAnalytics(state);
  const recommendations = evaluateOptionRecommendations(state);
  const payload = {
    ungDung: 'Smart UniChoice – Nhật ký quá trình ra quyết định',
    ngayXuat: new Date().toISOString(),
    thongKeTongHop: summary,
    goiYPhuHop: recommendations.map((r) => ({
      truong: r.option.university,
      nganh: r.option.major,
      toHop: r.option.combo,
      diemHocBaToHop: r.comboScore,
      diemChuanThamKhao: r.option.benchmarkScore,
      diemPhuHopTongHop: r.totalMatchScore,
    })),
    duLieuGoc: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, `SmartUniChoice_BaoCao_${state.profile.studentCode}_${todayISO()}.json`);
}

function csvCell(val: unknown): string {
  const s = String(val === null || val === undefined ? '' : val).replace(/"/g, '""');
  return `"${s}"`;
}

export function exportCSVReport(state: AppState): void {
  const a = computeAnalytics(state);
  const p = state.profile;
  const lines: string[] = [];
  lines.push(['BÁO CÁO NGHIÊN CỨU KHKT – SMART UNICHOICE'].map(csvCell).join(','));
  lines.push(['Mã định danh', p.studentCode, 'Khối lớp', p.grade, 'Ngày xuất', todayISO()].map(csvCell).join(','));
  lines.push('');
  lines.push(['TỔNG HỢP CHỈ SỐ HÀNH VI'].map(csvCell).join(','));
  lines.push(['Chỉ số', 'Giá trị'].map(csvCell).join(','));
  lines.push(['Tổng số phương án đã xem xét', state.options.length].map(csvCell).join(','));
  lines.push(['Phương án đang cân nhắc/ưu tiên', a.consideringCount].map(csvCell).join(','));
  lines.push(['Phương án đang ưu tiên', a.priorityCount].map(csvCell).join(','));
  lines.push(['Phương án đã loại bỏ', a.eliminatedCount].map(csvCell).join(','));
  lines.push(['Số lần thay đổi trạng thái phương án', a.totalStatusChanges].map(csvCell).join(','));
  lines.push(['Số lần quay lại phương án đã loại bỏ', a.returnedFromEliminated].map(csvCell).join(','));
  lines.push(['Điểm tự tin trung bình (1-5)', a.avgConfidence].map(csvCell).join(','));
  lines.push(['Điểm phân vân trung bình (1-5)', a.avgConfusion].map(csvCell).join(','));
  lines.push(['Tổng thời gian suy nghĩ trong nhật ký (phút)', a.totalThinkingMinutes].map(csvCell).join(','));
  lines.push(['Số ngày theo dõi hành trình', a.journeyDays].map(csvCell).join(','));
  lines.push('');
  lines.push(['NHẬT KÝ QUÁ TRÌNH RA QUYẾT ĐỊNH'].map(csvCell).join(','));
  lines.push(
    [
      'Ngày',
      'Tiêu đề',
      'Trường/Ngành',
      'Phương thức xét tuyển',
      'Tự tin (1-5)',
      'Phân vân (1-5)',
      'Thời gian (phút)',
      'Lý do quan tâm',
      'Yếu tố phân vân',
      'Lý do chọn/loại',
      'Yếu tố thay đổi',
      'Ghi chú',
    ]
      .map(csvCell)
      .join(',')
  );
  a.sortedJournals.forEach((j) => {
    lines.push(
      [
        j.date,
        j.title,
        j.optionName,
        j.method,
        j.confidence,
        j.confusion,
        j.durationMinutes || 0,
        j.interestReason,
        j.hesitationFactors,
        j.decisionReason,
        j.changeFactors,
        j.notes,
      ]
        .map(csvCell)
        .join(',')
    );
  });
  lines.push('');
  lines.push(['DANH SÁCH LỰA CHỌN VÀ LỊCH SỬ TRẠNG THÁI'].map(csvCell).join(','));
  lines.push(
    ['Trường đại học', 'Ngành học', 'Tổ hợp', 'Phương thức', 'Trạng thái hiện tại', 'Ngày bắt đầu', 'Số lần đổi trạng thái']
      .map(csvCell)
      .join(',')
  );
  state.options.forEach((o) => {
    lines.push(
      [
        o.university,
        o.major,
        o.combo || '',
        o.method,
        STATUS_META[o.status].label,
        o.startDate,
        Math.max(0, (o.statusHistory || []).length - 1),
      ]
        .map(csvCell)
        .join(',')
    );
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, `SmartUniChoice_DuLieu_${p.studentCode}_${todayISO()}.csv`);
}
