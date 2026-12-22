import {
  AdvisorAssignment,
  AdvisorProfile,
  AppNotification,
  AuthUser,
  ConfidenceRecord,
  ConsultationGroup,
  CoordinatorProfile,
  DecisionHistoryRecord,
  GroupMember,
  HandbookEntry,
  HandbookFavorite,
  NETWORK_STORAGE_KEYS,
  NetworkDataSnapshot,
  NetworkStudentProfile,
  ProposalOptionChange,
  RecommendationRequest,
  StudentQuestion,
  UserRole,
} from '../types/network';
import { AdmissionOption, StudentProfile } from '../types/unichoice';
import { createSeedHandbookEntries } from './handbookSeed';
import { nowTimestamp, todayISO } from './storage';

// Chỉ phục vụ mô phỏng đăng nhập cục bộ trên trình duyệt (LocalStorage demo, không phải bảo mật production)
export function hashDemoPassword(raw: string): string {
  const input = `unichoice-demo:${raw}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `demo_${(h2 >>> 0).toString(16)}${(h1 >>> 0).toString(16)}`;
}

function readList<T>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function writeList<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

function normalizeText(value: string): string {
  return (value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function createSeedNetworkData(): NetworkDataSnapshot {
  const today = todayISO();
  const demoPass = hashDemoPassword('123456');

  const users: AuthUser[] = [
    {
      id: 'user-student-1',
      identifier: 'minhanh@demo.vn',
      passwordHash: demoPass,
      role: 'student',
      fullName: 'Nguyễn Minh Anh',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-student-2',
      identifier: 'hoangnam@demo.vn',
      passwordHash: demoPass,
      role: 'student',
      fullName: 'Trần Hoàng Nam',
      school: 'Trường THPT Diễn Châu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-student-3',
      identifier: 'thuha@demo.vn',
      passwordHash: demoPass,
      role: 'student',
      fullName: 'Phạm Thu Hà',
      school: 'Trường THPT Quỳnh Lưu 2',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-advisor-1',
      identifier: 'covan.man@demo.vn',
      passwordHash: demoPass,
      role: 'advisor',
      fullName: 'Cô Vũ Thị Mận',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-advisor-2',
      identifier: 'covan.ly@demo.vn',
      passwordHash: demoPass,
      role: 'advisor',
      fullName: 'Cô Nguyễn Thị Lý',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-advisor-3',
      identifier: 'covan.quy@demo.vn',
      passwordHash: demoPass,
      role: 'advisor',
      fullName: 'Cô Nguyễn Thị Qúy',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      createdAt: today,
    },
    {
      id: 'user-coordinator-1',
      identifier: 'admin',
      passwordHash: demoPass,
      role: 'coordinator',
      fullName: 'admin',
      school: '',
      province: '',
      region: '',
      createdAt: today,
    },
  ];

  const studentProfiles: NetworkStudentProfile[] = [
    {
      userId: 'user-student-1',
      linkedAccountId: 'acc-1',
      fullName: 'Nguyễn Minh Anh',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      grade: 'Lớp 12',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      interestedMajorGroups: [
        'Công nghệ thông tin & Khoa học dữ liệu',
        'Logistics và Quản lý chuỗi cung ứng',
        'Kinh tế quốc tế',
      ],
      updatedAt: today,
    },
    {
      userId: 'user-student-2',
      linkedAccountId: 'acc-2',
      fullName: 'Trần Hoàng Nam',
      school: 'Trường THPT Diễn Châu 4',
      province: 'Nghệ An',
      grade: 'Lớp 11',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      interestedMajorGroups: ['Truyền thông đa phương tiện', 'Ngôn ngữ học ứng dụng'],
      updatedAt: today,
    },
    {
      userId: 'user-student-3',
      linkedAccountId: 'acc-3',
      fullName: 'Phạm Thu Hà',
      school: 'Trường THPT Quỳnh Lưu 2',
      province: 'Nghệ An',
      grade: 'Lớp 12',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      interestedMajorGroups: ['Sư phạm', 'Ngôn ngữ học ứng dụng'],
      updatedAt: today,
    },
  ];

  const advisorProfiles: AdvisorProfile[] = [
    {
      userId: 'user-advisor-1',
      fullName: 'Cô Vũ Thị Mận',
      highSchool: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      university: 'Đại học Bách khoa Hà Nội (Dữ liệu minh họa)',
      major: 'Logistics và Quản lý chuỗi cung ứng / CNTT',
      graduationYear: 'Giảng viên / Cố vấn hướng nghiệp',
      bio: 'Tài khoản cố vấn minh họa phụ trách nhóm học sinh THPT Quỳnh Lưu 4 (Nghệ An) quan tâm đến Công nghệ, Logistics và cách tối ưu nguyện vọng.',
      majorGroups: [
        'Logistics và Quản lý chuỗi cung ứng',
        'Công nghệ thông tin & Khoa học dữ liệu',
      ],
      updatedAt: today,
    },
    {
      userId: 'user-advisor-2',
      fullName: 'Cô Nguyễn Thị Lý',
      highSchool: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      university: 'Trường Đại học Ngoại thương (Dữ liệu minh họa)',
      major: 'Kinh tế quốc tế',
      graduationYear: 'Cố vấn tuyển sinh',
      bio: 'Tài khoản cố vấn minh họa tại Trường THPT Quỳnh Lưu 4 (Nghệ An), giải đáp về Kinh tế quốc tế, Truyền thông đa phương tiện và chiến lược xét tuyển.',
      majorGroups: [
        'Kinh tế quốc tế',
        'Truyền thông đa phương tiện',
      ],
      updatedAt: today,
    },
    {
      userId: 'user-advisor-3',
      fullName: 'Cô Nguyễn Thị Qúy',
      highSchool: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      university: 'Trường Đại học Sư phạm Hà Nội (Dữ liệu minh họa)',
      major: 'Sư phạm & Ngôn ngữ học ứng dụng',
      graduationYear: 'Cố vấn học thuật',
      bio: 'Tài khoản cố vấn minh họa tại Trường THPT Quỳnh Lưu 4 (Nghệ An), đồng hành tìm hiểu khối ngành Sư phạm, Ngôn ngữ học ứng dụng và cân bằng ngoại ngữ.',
      majorGroups: [
        'Sư phạm',
        'Ngôn ngữ học ứng dụng',
      ],
      updatedAt: today,
    },
  ];

  const coordinatorProfiles: CoordinatorProfile[] = [
    {
      userId: 'user-coordinator-1',
      fullName: 'admin',
      organization: '',
      province: '',
      region: '',
      updatedAt: today,
    },
  ];

  const consultationGroups: ConsultationGroup[] = [
    {
      id: 'grp-sp',
      name: 'Nhóm tư vấn Sư phạm',
      majorGroup: 'Sư phạm',
      description: 'Tìm hiểu đặc thù đào tạo giáo viên, nghiệp vụ sư phạm, chính sách học phí và môi trường thực tập.',
      school: 'Trường THPT Quỳnh Lưu 2',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: 'open',
      faqs: [
        'Học Sư phạm có bắt buộc dạy học tại trường công lập không?',
        'Thực tập sư phạm bắt đầu từ năm mấy và kéo dài bao lâu?',
      ],
      createdBy: 'user-coordinator-1',
      createdAt: today,
    },
    {
      id: 'grp-nn',
      name: 'Nhóm tư vấn Ngôn ngữ học ứng dụng',
      majorGroup: 'Ngôn ngữ học ứng dụng',
      description: 'Chia sẻ chương trình học, yêu cầu ngoại ngữ đầu vào – đầu ra và hướng đi thực tế sau tốt nghiệp.',
      school: 'Trường THPT Diễn Châu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: 'open',
      faqs: [
        'Chưa có IELTS/chứng chỉ quốc tế có theo học ổn không?',
        'Khác biệt giữa Ngôn ngữ học ứng dụng và Sư phạm ngoại ngữ?',
      ],
      createdBy: 'user-coordinator-1',
      createdAt: today,
    },
    {
      id: 'grp-tt',
      name: 'Nhóm tư vấn Truyền thông đa phương tiện',
      majorGroup: 'Truyền thông đa phương tiện',
      description: 'Trao đổi về đồ án sản xuất nội dung, chi phí thiết bị, xây dựng portfolio và kỹ năng làm việc nhóm.',
      school: 'Trường THPT Diễn Châu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: 'open',
      faqs: [
        'Cần biết quay dựng hoặc thiết kế trước khi vào năm nhất không?',
        'Áp lực deadline đồ án có ảnh hưởng đến việc làm thêm không?',
      ],
      createdBy: 'user-coordinator-1',
      createdAt: today,
    },
    {
      id: 'grp-kt',
      name: 'Nhóm tư vấn Kinh tế quốc tế',
      majorGroup: 'Kinh tế quốc tế',
      description: 'Kết nối sinh viên khối Kinh tế để hiểu rõ khối lượng Toán/Kinh tế lượng, tiếng Anh và cơ hội thực tập.',
      school: 'Trường THPT Quỳnh Lưu 2',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: 'open',
      faqs: [
        'Khác nhau giữa Kinh tế quốc tế, Kinh doanh quốc tế và Thương mại điện tử?',
        'Nên chọn hệ chuẩn hay chương trình giảng dạy bằng tiếng Anh?',
      ],
      createdBy: 'user-coordinator-1',
      createdAt: today,
    },
    {
      id: 'grp-lg',
      name: 'Nhóm tư vấn Logistics & Chuỗi cung ứng',
      majorGroup: 'Logistics và Quản lý chuỗi cung ứng',
      description: 'Giải đáp sự khác biệt giữa Logistics định hướng Kinh tế và Kỹ thuật, kỹ năng Excel/ERP và việc làm.',
      school: 'Trường THPT Quỳnh Lưu 4',
      province: 'Nghệ An',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      targetStudentsMin: 10,
      targetStudentsMax: 15,
      targetAdvisorsMin: 1,
      targetAdvisorsMax: 2,
      status: 'open',
      faqs: [
        'Logistics có yêu cầu ngoại ngữ thứ hai không?',
        'Nữ giới có phù hợp làm trong lĩnh vực chuỗi cung ứng không?',
      ],
      createdBy: 'user-coordinator-1',
      createdAt: today,
    },
  ];

  const groupMembers: GroupMember[] = [
    { id: 'gm-1', groupId: 'grp-lg', userId: 'user-advisor-1', roleInGroup: 'advisor', joinedAt: today },
    { id: 'gm-2', groupId: 'grp-kt', userId: 'user-advisor-2', roleInGroup: 'advisor', joinedAt: today },
    { id: 'gm-3', groupId: 'grp-tt', userId: 'user-advisor-2', roleInGroup: 'advisor', joinedAt: today },
    { id: 'gm-4', groupId: 'grp-sp', userId: 'user-advisor-3', roleInGroup: 'advisor', joinedAt: today },
    { id: 'gm-5', groupId: 'grp-nn', userId: 'user-advisor-3', roleInGroup: 'advisor', joinedAt: today },
    { id: 'gm-6', groupId: 'grp-lg', userId: 'user-student-1', roleInGroup: 'student', joinedAt: today },
    { id: 'gm-7', groupId: 'grp-sp', userId: 'user-student-3', roleInGroup: 'student', joinedAt: today },
  ];

  const advisorAssignments: AdvisorAssignment[] = [
    {
      id: 'asg-1',
      advisorId: 'user-advisor-1',
      studentId: 'user-student-1',
      groupId: 'grp-lg',
      school: 'Trường THPT Quỳnh Lưu 4',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      majorGroup: 'Logistics và Quản lý chuỗi cung ứng',
      assignedBy: 'user-coordinator-1',
      assignedAt: today,
    },
    {
      id: 'asg-2',
      advisorId: 'user-advisor-2',
      studentId: 'user-student-3',
      groupId: 'grp-sp',
      school: 'Trường THPT Quỳnh Lưu 2',
      region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      majorGroup: 'Sư phạm',
      assignedBy: 'user-coordinator-1',
      assignedAt: today,
    },
  ];

  const questions: StudentQuestion[] = [
    {
      id: 'q-net-1',
      studentId: 'user-student-1',
      studentName: 'Nguyễn Minh Anh',
      studentSchool: 'Trường THPT Quỳnh Lưu 4',
      studentRegion: 'Bắc Trung Bộ và Duyên hải miền Trung',
      groupId: 'grp-lg',
      majorGroup: 'Logistics và Quản lý chuỗi cung ứng',
      title: 'Phân vân giữa Khoa học máy tính và Logistics định hướng hệ thống',
      content:
        'Em có thế mạnh Toán và Tin học, thích làm dữ liệu nhưng cũng quan tâm đến Logistics. Em có nên giữ song song cả hai hay chọn một hướng chính?',
      status: 'open',
      createdAt: today,
    },
    {
      id: 'q-net-2',
      studentId: 'user-student-3',
      studentName: 'Phạm Thu Hà',
      studentSchool: 'Trường THPT Quỳnh Lưu 2',
      studentRegion: 'Bắc Trung Bộ và Duyên hải miền Trung',
      groupId: 'grp-sp',
      majorGroup: 'Sư phạm',
      title: 'Học Sư phạm Tiếng Anh có dễ chuyển sang làm biên soạn học liệu không?',
      content:
        'Em thích dạy học nhưng muốn biết thêm liệu sau này có thể làm ở mảng nội dung giáo dục hoặc trung tâm ngoại ngữ không ạ?',
      status: 'answered',
      answer:
        'Minh họa phản hồi cố vấn: Có rất nhiều cựu sinh viên Sư phạm Tiếng Anh làm song song hoặc chuyển hướng sang thiết kế học liệu, kiểm định chương trình và đào tạo tại doanh nghiệp. Bạn nên lưu ý điều kiện cam kết nếu nhận hỗ trợ học phí theo quy định hiện hành.',
      answeredBy: 'user-advisor-3',
      answeredByName: 'Cô Nguyễn Thị Qúy',
      answeredAt: today,
      createdAt: today,
    },
  ];

  const handbookEntries = createSeedHandbookEntries();
  const handbookFavorites: HandbookFavorite[] = [
    { id: 'fav-1', userId: 'user-student-1', entryId: 'hb-lg-1', savedAt: today },
  ];

  const recommendationRequests: RecommendationRequest[] = [];
  const decisionHistory: DecisionHistoryRecord[] = [];
  const confidenceRecords: ConfidenceRecord[] = [];
  const notifications: AppNotification[] = [
    {
      id: 'ntf-1',
      userId: 'user-advisor-1',
      type: 'question',
      title: 'Câu hỏi mới từ học sinh',
      message: 'Nguyễn Minh Anh vừa gửi câu hỏi trong Nhóm tư vấn Logistics & Chuỗi cung ứng.',
      read: false,
      createdAt: nowTimestamp(),
    },
    {
      id: 'ntf-2',
      userId: 'user-coordinator-1',
      type: 'handbook',
      title: 'Bài viết chờ kiểm duyệt',
      message: 'Có 1 bài hỏi – đáp minh họa đang chờ duyệt xuất bản lên Sổ tay.',
      read: false,
      createdAt: nowTimestamp(),
    },
  ];

  return {
    users,
    studentProfiles,
    advisorProfiles,
    coordinatorProfiles,
    consultationGroups,
    groupMembers,
    advisorAssignments,
    questions,
    handbookEntries,
    handbookFavorites,
    recommendationRequests,
    decisionHistory,
    confidenceRecords,
    notifications,
  };
}

export function loadNetworkData(): NetworkDataSnapshot {
  const seed = createSeedNetworkData();
  const users = readList<AuthUser>(NETWORK_STORAGE_KEYS.users);
  if (!users || users.length === 0) {
    saveNetworkData(seed);
    return seed;
  }

  let migrated = false;
  const seedUserById = new Map(seed.users.map((u) => [u.id, u]));
  const seedStuById = new Map(seed.studentProfiles.map((p) => [p.userId, p]));
  const seedAdvById = new Map(seed.advisorProfiles.map((p) => [p.userId, p]));
  const seedGrpById = new Map(seed.consultationGroups.map((g) => [g.id, g]));

  // Chỉ giữ duy nhất 1 tài khoản Điều phối viên cố định (admin, không có địa chỉ)
  const dedupedUsers = users.filter((u) => !(u.role === 'coordinator' && u.id !== 'user-coordinator-1'));
  if (dedupedUsers.length !== users.length) migrated = true;

  const nextUsers = dedupedUsers.map((u) => {
    const seedMatch = seedUserById.get(u.id);
    if (u.id === 'user-coordinator-1') {
      if (u.fullName !== 'admin' || u.identifier !== 'admin' || u.school !== '' || u.province !== '' || u.region !== '') {
        migrated = true;
        return { ...u, fullName: 'admin', identifier: 'admin', school: '', province: '', region: '' };
      }
      return u;
    }
    if (seedMatch && (u.fullName !== seedMatch.fullName || u.identifier !== seedMatch.identifier || u.school !== seedMatch.school || u.province !== seedMatch.province || u.region !== seedMatch.region)) {
      if (
        ['Chu Văn An', 'Lê Quý Đôn', 'Đỗ Quốc An', 'Lê Khánh Linh'].some((old) =>
          `${u.school} ${u.fullName}`.includes(old)
        ) ||
        u.id.startsWith('user-advisor-')
      ) {
        migrated = true;
        return {
          ...u,
          identifier: seedMatch.identifier,
          fullName: seedMatch.fullName,
          school: seedMatch.school,
          province: seedMatch.province,
          region: seedMatch.region,
        };
      }
    }
    return u;
  });

  if (!nextUsers.some((u) => u.id === 'user-advisor-3')) {
    const seedAdv3 = seed.users.find((u) => u.id === 'user-advisor-3');
    if (seedAdv3) {
      migrated = true;
      nextUsers.push(seedAdv3);
    }
  }
  if (!nextUsers.some((u) => u.id === 'user-coordinator-1')) {
    const seedAdmin = seed.users.find((u) => u.id === 'user-coordinator-1');
    if (seedAdmin) {
      migrated = true;
      nextUsers.push(seedAdmin);
    }
  }

  const rawStudentProfiles =
    readList<NetworkStudentProfile>(NETWORK_STORAGE_KEYS.studentProfiles) || seed.studentProfiles;
  const nextStudentProfiles = rawStudentProfiles.map((p) => {
    const s = seedStuById.get(p.userId);
    if (s && (p.school.includes('Chu Văn An') || p.school.includes('Lê Quý Đôn'))) {
      migrated = true;
      return { ...p, school: s.school, province: s.province, region: s.region };
    }
    return p;
  });

  const rawAdvisorProfiles =
    readList<AdvisorProfile>(NETWORK_STORAGE_KEYS.advisorProfiles) || seed.advisorProfiles;
  const nextAdvisorProfiles = rawAdvisorProfiles.map((p) => {
    const s = seedAdvById.get(p.userId);
    if (
      s &&
      (p.fullName !== s.fullName ||
        p.highSchool !== s.highSchool ||
        p.province !== s.province ||
        p.region !== s.region)
    ) {
      migrated = true;
      return {
        ...p,
        fullName: s.fullName,
        highSchool: s.highSchool,
        province: s.province,
        region: s.region,
        bio: s.bio,
      };
    }
    return p;
  });
  if (!nextAdvisorProfiles.some((p) => p.userId === 'user-advisor-3')) {
    const seedProf3 = seed.advisorProfiles.find((p) => p.userId === 'user-advisor-3');
    if (seedProf3) {
      migrated = true;
      nextAdvisorProfiles.push(seedProf3);
    }
  }

  const rawCoordProfiles =
    readList<CoordinatorProfile>(NETWORK_STORAGE_KEYS.coordinatorProfiles) ||
    seed.coordinatorProfiles;
  const nextCoordProfiles = rawCoordProfiles
    .filter((p) => p.userId === 'user-coordinator-1')
    .map((p) => {
      if (p.fullName !== 'admin' || p.organization !== '' || p.province !== '' || p.region !== '') {
        migrated = true;
        return { ...p, fullName: 'admin', organization: '', province: '', region: '' };
      }
      return p;
    });
  if (nextCoordProfiles.length === 0) {
    migrated = true;
    nextCoordProfiles.push(...seed.coordinatorProfiles);
  }

  const rawGroups =
    readList<ConsultationGroup>(NETWORK_STORAGE_KEYS.consultationGroups) || seed.consultationGroups;
  const nextGroups = rawGroups.map((g) => {
    const sg = seedGrpById.get(g.id);
    if (sg && g.school.includes('Chu Văn An')) {
      migrated = true;
      return { ...g, school: sg.school, province: sg.province, region: sg.region };
    }
    return g;
  });

  const rawAssignments =
    readList<AdvisorAssignment>(NETWORK_STORAGE_KEYS.advisorAssignments) || seed.advisorAssignments;
  const nextAssignments = rawAssignments.map((a) => {
    if (a.school.includes('Chu Văn An')) {
      const stu = nextStudentProfiles.find((s) => s.userId === a.studentId);
      migrated = true;
      return {
        ...a,
        school: stu?.school || 'Trường THPT Quỳnh Lưu 4',
        region: 'Bắc Trung Bộ và Duyên hải miền Trung',
      };
    }
    return a;
  });

  const rawQuestions = readList<StudentQuestion>(NETWORK_STORAGE_KEYS.questions) || seed.questions;
  const nextQuestions = rawQuestions.map((q) => {
    let updated = q;
    if (q.answeredByName === 'Lê Khánh Linh') {
      migrated = true;
      updated = { ...updated, answeredBy: 'user-advisor-3', answeredByName: 'Cô Nguyễn Thị Qúy' };
    }
    if (q.answeredByName === 'Đỗ Quốc An') {
      migrated = true;
      updated = { ...updated, answeredByName: 'Cô Vũ Thị Mận' };
    }
    if (updated.studentSchool.includes('Chu Văn An') || updated.studentSchool.includes('Lê Quý Đôn')) {
      const stu = nextStudentProfiles.find((s) => s.userId === updated.studentId);
      migrated = true;
      updated = {
        ...updated,
        studentSchool: stu?.school || 'Trường THPT Quỳnh Lưu 4',
        studentRegion: 'Bắc Trung Bộ và Duyên hải miền Trung',
      };
    }
    return updated;
  });

  const rawHandbook =
    readList<HandbookEntry>(NETWORK_STORAGE_KEYS.handbookEntries) || seed.handbookEntries;
  const nextHandbook = rawHandbook.map((h) => {
    if (h.authorName === 'Lê Khánh Linh (Cố vấn minh họa)') {
      migrated = true;
      return { ...h, authorName: 'Cô Nguyễn Thị Lý (Cố vấn minh họa)' };
    }
    return h;
  });

  const rawGroupMembers =
    readList<GroupMember>(NETWORK_STORAGE_KEYS.groupMembers) || seed.groupMembers;
  const nextGroupMembers = [...rawGroupMembers];
  if (!nextGroupMembers.some((m) => m.userId === 'user-advisor-3')) {
    migrated = true;
    nextGroupMembers.push(
      { id: 'gm-adv3-sp', groupId: 'grp-sp', userId: 'user-advisor-3', roleInGroup: 'advisor', joinedAt: todayISO() },
      { id: 'gm-adv3-nn', groupId: 'grp-nn', userId: 'user-advisor-3', roleInGroup: 'advisor', joinedAt: todayISO() }
    );
  }

  const snapshot: NetworkDataSnapshot = {
    users: nextUsers,
    studentProfiles: nextStudentProfiles,
    advisorProfiles: nextAdvisorProfiles,
    coordinatorProfiles: nextCoordProfiles,
    consultationGroups: nextGroups,
    groupMembers: nextGroupMembers,
    advisorAssignments: nextAssignments,
    questions: nextQuestions,
    handbookEntries: nextHandbook,
    handbookFavorites:
      readList<HandbookFavorite>(NETWORK_STORAGE_KEYS.handbookFavorites) || seed.handbookFavorites,
    recommendationRequests:
      readList<RecommendationRequest>(NETWORK_STORAGE_KEYS.recommendationRequests) || [],
    decisionHistory: readList<DecisionHistoryRecord>(NETWORK_STORAGE_KEYS.decisionHistory) || [],
    confidenceRecords: readList<ConfidenceRecord>(NETWORK_STORAGE_KEYS.confidenceRecords) || [],
    notifications: readList<AppNotification>(NETWORK_STORAGE_KEYS.notifications) || [],
  };

  if (migrated) {
    saveNetworkData(snapshot);
  }
  return snapshot;
}

export function saveNetworkData(data: NetworkDataSnapshot): void {
  writeList(NETWORK_STORAGE_KEYS.users, data.users);
  writeList(NETWORK_STORAGE_KEYS.studentProfiles, data.studentProfiles);
  writeList(NETWORK_STORAGE_KEYS.advisorProfiles, data.advisorProfiles);
  writeList(NETWORK_STORAGE_KEYS.coordinatorProfiles, data.coordinatorProfiles);
  writeList(NETWORK_STORAGE_KEYS.consultationGroups, data.consultationGroups);
  writeList(NETWORK_STORAGE_KEYS.groupMembers, data.groupMembers);
  writeList(NETWORK_STORAGE_KEYS.advisorAssignments, data.advisorAssignments);
  writeList(NETWORK_STORAGE_KEYS.questions, data.questions);
  writeList(NETWORK_STORAGE_KEYS.handbookEntries, data.handbookEntries);
  writeList(NETWORK_STORAGE_KEYS.handbookFavorites, data.handbookFavorites);
  writeList(NETWORK_STORAGE_KEYS.recommendationRequests, data.recommendationRequests);
  writeList(NETWORK_STORAGE_KEYS.decisionHistory, data.decisionHistory);
  writeList(NETWORK_STORAGE_KEYS.confidenceRecords, data.confidenceRecords);
  writeList(NETWORK_STORAGE_KEYS.notifications, data.notifications);
}

export function getSavedSessionUserId(): string | null {
  try {
    return localStorage.getItem(NETWORK_STORAGE_KEYS.sessionUserId);
  } catch {
    return null;
  }
}

export function setSavedSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(NETWORK_STORAGE_KEYS.sessionUserId, userId);
    } else {
      localStorage.removeItem(NETWORK_STORAGE_KEYS.sessionUserId);
    }
  } catch {
    // Bỏ qua lỗi bộ nhớ
  }
}

// ==========================================
// RBAC & KIỂM TRA QUYỀN TRUY CẬP Ở TẦNG DỮ LIỆU
// ==========================================

export function canAdvisorAccessStudent(
  advisorUser: AuthUser,
  advisorProfile: AdvisorProfile | undefined,
  studentProfile: NetworkStudentProfile
): boolean {
  if (advisorUser.role !== 'advisor') return false;
  const advSchool = normalizeText(advisorProfile?.highSchool || advisorUser.school);
  const advRegion = normalizeText(advisorProfile?.region || advisorUser.region);
  const stuSchool = normalizeText(studentProfile.school);
  const stuRegion = normalizeText(studentProfile.region);
  return Boolean(advSchool && advRegion && advSchool === stuSchool && advRegion === stuRegion);
}

export function getVisibleStudentsForActor(
  data: NetworkDataSnapshot,
  actor: AuthUser
): NetworkStudentProfile[] {
  if (actor.role === 'coordinator') {
    return data.studentProfiles;
  }
  if (actor.role === 'advisor') {
    const advProfile = data.advisorProfiles.find((a) => a.userId === actor.id);
    return data.studentProfiles.filter((stu) => canAdvisorAccessStudent(actor, advProfile, stu));
  }
  return data.studentProfiles.filter((stu) => stu.userId === actor.id);
}

export function getVisibleHandbookEntries(
  data: NetworkDataSnapshot,
  actor: AuthUser | null
): HandbookEntry[] {
  if (!actor || actor.role === 'student') {
    return data.handbookEntries.filter((e) => e.status === 'published');
  }
  if (actor.role === 'advisor') {
    return data.handbookEntries.filter((e) => e.status === 'published' || e.authorId === actor.id);
  }
  return data.handbookEntries;
}

export function getRoleDisplay(user: AuthUser): string {
  if (user.role === 'student') return 'Học sinh';
  if (user.role === 'advisor') return 'Người tư vấn';
  return 'Điều phối viên';
}

export function registerAccount(
  data: NetworkDataSnapshot,
  payload: {
    role: UserRole;
    fullName: string;
    identifier: string;
    password: string;
    school: string;
    province: string;
    region: string;
    // Student
    grade?: StudentProfile['grade'];
    interestedMajorGroups?: string[];
    linkedAccountId?: string;
    // Advisor
    university?: string;
    major?: string;
    graduationYear?: string;
    bio?: string;
    majorGroups?: string[];
  }
): { ok: true; nextData: NetworkDataSnapshot; user: AuthUser } | { ok: false; error: string } {
  const fullName = payload.fullName.trim();
  const identifier = payload.identifier.trim().toLowerCase();
  const school = payload.school.trim();
  const province = payload.province.trim();
  const region = payload.region.trim();

  if (payload.role === 'coordinator') {
    return {
      ok: false,
      error: 'Tài khoản Điều phối viên (admin) là duy nhất và cố định, không thể đăng ký thêm.',
    };
  }
  if (!fullName || !identifier || !payload.password.trim() || !school || !province || !region) {
    return { ok: false, error: 'Vui lòng điền đầy đủ các trường thông tin bắt buộc (*).' };
  }
  if (payload.password.trim().length < 4) {
    return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };
  }
  if (identifier === 'admin' || data.users.some((u) => u.identifier.toLowerCase() === identifier)) {
    return { ok: false, error: 'Email hoặc tên đăng nhập này đã được sử dụng.' };
  }

  const userId = `user-${payload.role}-${Date.now()}`;
  const today = todayISO();
  const newUser: AuthUser = {
    id: userId,
    identifier,
    passwordHash: hashDemoPassword(payload.password.trim()),
    role: payload.role,
    fullName,
    school,
    province,
    region,
    createdAt: today,
  };

  let nextStudentProfiles = data.studentProfiles;
  let nextAdvisorProfiles = data.advisorProfiles;
  let nextCoordinatorProfiles = data.coordinatorProfiles;

  if (payload.role === 'student') {
    nextStudentProfiles = [
      ...data.studentProfiles,
      {
        userId,
        linkedAccountId: payload.linkedAccountId || `acc-${Date.now()}`,
        fullName,
        school,
        province,
        grade: payload.grade || 'Lớp 12',
        region,
        interestedMajorGroups: payload.interestedMajorGroups || [],
        updatedAt: today,
      },
    ];
  } else if (payload.role === 'advisor') {
    if (!payload.university?.trim() || !payload.major?.trim()) {
      return { ok: false, error: 'Người tư vấn cần nhập Trường đại học và Ngành học.' };
    }
    nextAdvisorProfiles = [
      ...data.advisorProfiles,
      {
        userId,
        fullName,
        highSchool: school,
        province,
        region,
        university: payload.university.trim(),
        major: payload.major.trim(),
        graduationYear: payload.graduationYear?.trim() || 'Chưa cập nhật',
        bio: payload.bio?.trim() || 'Chưa cập nhật phần giới thiệu kinh nghiệm.',
        majorGroups: payload.majorGroups || [],
        updatedAt: today,
      },
    ];
  } else {
    nextCoordinatorProfiles = [
      ...data.coordinatorProfiles,
      {
        userId,
        fullName,
        organization: school,
        province,
        region,
        updatedAt: today,
      },
    ];
  }

  const nextData: NetworkDataSnapshot = {
    ...data,
    users: [...data.users, newUser],
    studentProfiles: nextStudentProfiles,
    advisorProfiles: nextAdvisorProfiles,
    coordinatorProfiles: nextCoordinatorProfiles,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData, user: newUser };
}

export function loginWithCredentials(
  data: NetworkDataSnapshot,
  identifier: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId || !password.trim()) {
    return { ok: false, error: 'Vui lòng nhập Email/tên đăng nhập và mật khẩu.' };
  }
  const found = data.users.find((u) => u.identifier.toLowerCase() === cleanId);
  if (!found || found.passwordHash !== hashDemoPassword(password.trim())) {
    return { ok: false, error: 'Thông tin đăng nhập không chính xác.' };
  }
  return { ok: true, user: found };
}

export function pushNotification(
  data: NetworkDataSnapshot,
  payload: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
): AppNotification[] {
  const item: AppNotification = {
    ...payload,
    id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    read: false,
    createdAt: nowTimestamp(),
  };
  return [item, ...data.notifications].slice(0, 120);
}

export function toggleGroupMembership(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  groupId: string
): { ok: true; nextData: NetworkDataSnapshot; joined: boolean } | { ok: false; error: string } {
  const group = data.consultationGroups.find((g) => g.id === groupId);
  if (!group) return { ok: false, error: 'Không tìm thấy nhóm tư vấn.' };
  if (group.status === 'closed' && actor.role === 'student') {
    return { ok: false, error: 'Nhóm tư vấn này hiện đã đóng đăng ký.' };
  }
  if (actor.role !== 'student' && actor.role !== 'advisor') {
    return { ok: false, error: 'Chỉ học sinh hoặc cố vấn mới tham gia nhóm trực tiếp.' };
  }

  const existing = data.groupMembers.find((m) => m.groupId === groupId && m.userId === actor.id);
  let nextMembers: GroupMember[];
  let joined = false;
  if (existing) {
    nextMembers = data.groupMembers.filter((m) => m.id !== existing.id);
  } else {
    joined = true;
    nextMembers = [
      ...data.groupMembers,
      {
        id: `gm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        groupId,
        userId: actor.id,
        roleInGroup: actor.role === 'advisor' ? 'advisor' : 'student',
        joinedAt: todayISO(),
      },
    ];
  }

  let nextNotifications = data.notifications;
  if (joined && actor.role === 'student') {
    const advIds = data.groupMembers
      .filter((m) => m.groupId === groupId && m.roleInGroup === 'advisor')
      .map((m) => m.userId);
    advIds.forEach((advId) => {
      nextNotifications = pushNotification({ ...data, notifications: nextNotifications }, {
        userId: advId,
        type: 'group',
        title: 'Học sinh mới tham gia nhóm',
        message: `${actor.fullName} vừa tham gia ${group.name}.`,
      });
    });
  }

  const nextData: NetworkDataSnapshot = {
    ...data,
    groupMembers: nextMembers,
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData, joined };
}

export function submitStudentQuestion(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  payload: { groupId: string; title: string; content: string }
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'student') {
    return { ok: false, error: 'Chỉ tài khoản Học sinh mới có thể gửi câu hỏi tư vấn.' };
  }
  const group = data.consultationGroups.find((g) => g.id === payload.groupId);
  if (!group) return { ok: false, error: 'Vui lòng chọn nhóm ngành tư vấn hợp lệ.' };
  if (!payload.title.trim() || !payload.content.trim()) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tiêu đề và nội dung câu hỏi.' };
  }

  const q: StudentQuestion = {
    id: `q-${Date.now()}`,
    studentId: actor.id,
    studentName: actor.fullName,
    studentSchool: actor.school,
    studentRegion: actor.region,
    groupId: group.id,
    majorGroup: group.majorGroup,
    title: payload.title.trim(),
    content: payload.content.trim(),
    status: 'open',
    createdAt: todayISO(),
  };

  let nextNotifications = data.notifications;
  const advIds = Array.from(
    new Set([
      ...data.groupMembers
        .filter((m) => m.groupId === group.id && m.roleInGroup === 'advisor')
        .map((m) => m.userId),
      ...data.advisorAssignments
        .filter((a) => a.studentId === actor.id)
        .map((a) => a.advisorId),
    ])
  );
  advIds.forEach((advId) => {
    const advUser = data.users.find((u) => u.id === advId);
    const advProfile = data.advisorProfiles.find((p) => p.userId === advId);
    const stuProfile = data.studentProfiles.find((s) => s.userId === actor.id);
    if (advUser && stuProfile && canAdvisorAccessStudent(advUser, advProfile, stuProfile)) {
      nextNotifications = pushNotification({ ...data, notifications: nextNotifications }, {
        userId: advId,
        type: 'question',
        title: 'Câu hỏi mới từ học sinh',
        message: `${actor.fullName} đã gửi câu hỏi: "${q.title}".`,
      });
    }
  });

  const nextData: NetworkDataSnapshot = {
    ...data,
    questions: [q, ...data.questions],
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function answerStudentQuestion(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  questionId: string,
  answerText: string
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'advisor' && actor.role !== 'coordinator') {
    return { ok: false, error: 'Bạn không có quyền trả lời câu hỏi này.' };
  }
  const clean = answerText.trim();
  if (!clean) return { ok: false, error: 'Vui lòng nhập nội dung phản hồi.' };

  const target = data.questions.find((q) => q.id === questionId);
  if (!target) return { ok: false, error: 'Không tìm thấy câu hỏi.' };

  if (actor.role === 'advisor') {
    const stu = data.studentProfiles.find((s) => s.userId === target.studentId);
    const advProfile = data.advisorProfiles.find((a) => a.userId === actor.id);
    if (!stu || !canAdvisorAccessStudent(actor, advProfile, stu)) {
      return { ok: false, error: 'Không được phép trả lời học sinh ngoài phạm vi trường và khu vực phụ trách.' };
    }
  }

  const nextQuestions = data.questions.map((q) =>
    q.id === questionId
      ? {
          ...q,
          status: 'answered' as const,
          answer: clean,
          answeredBy: actor.id,
          answeredByName: actor.fullName,
          answeredAt: todayISO(),
        }
      : q
  );

  const nextNotifications = pushNotification(data, {
    userId: target.studentId,
    type: 'answer',
    title: 'Cố vấn đã trả lời câu hỏi',
    message: `${actor.fullName} đã phản hồi câu hỏi "${target.title}".`,
  });

  const nextData: NetworkDataSnapshot = {
    ...data,
    questions: nextQuestions,
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function submitHandbookEntry(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  payload: {
    majorGroup: string;
    topic: string;
    question: string;
    answer: string;
    authorName: string;
    university: string;
    major: string;
    cohortOrYear: string;
    imageUrl?: string;
    publishDirectly?: boolean;
  }
): { ok: true; nextData: NetworkDataSnapshot; entry: HandbookEntry } | { ok: false; error: string } {
  if (actor.role !== 'advisor' && actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Người tư vấn và Điều phối viên mới được tạo bài hỏi – đáp.' };
  }
  if (!payload.question.trim() || !payload.answer.trim() || !payload.majorGroup.trim()) {
    return { ok: false, error: 'Vui lòng nhập Nhóm ngành, Câu hỏi và Câu trả lời.' };
  }

  const status: HandbookEntry['status'] =
    actor.role === 'coordinator' && payload.publishDirectly ? 'published' : 'pending';
  const today = todayISO();

  const entry: HandbookEntry = {
    id: `hb-${Date.now()}`,
    majorGroup: payload.majorGroup.trim(),
    topic: payload.topic.trim(),
    question: payload.question.trim(),
    answer: payload.answer.trim(),
    authorId: actor.id,
    authorName: payload.authorName.trim() || actor.fullName,
    authorRoleLabel:
      actor.role === 'coordinator' ? 'Điều phối viên biên tập' : 'Người tư vấn đóng góp',
    university: payload.university.trim() || 'Chưa cập nhật',
    major: payload.major.trim() || payload.majorGroup,
    cohortOrYear: payload.cohortOrYear.trim() || 'Chưa cập nhật',
    imageUrl: payload.imageUrl?.trim() || undefined,
    status,
    isIllustrativeSample: false,
    createdAt: today,
    publishedAt: status === 'published' ? today : undefined,
  };

  let nextNotifications = data.notifications;
  if (status === 'pending') {
    data.users
      .filter((u) => u.role === 'coordinator')
      .forEach((coord) => {
        nextNotifications = pushNotification({ ...data, notifications: nextNotifications }, {
          userId: coord.id,
          type: 'handbook',
          title: 'Nội dung sổ tay chờ duyệt',
          message: `${actor.fullName} vừa gửi bài hỏi – đáp mới nhóm "${entry.majorGroup}".`,
        });
      });
  }

  const nextData: NetworkDataSnapshot = {
    ...data,
    handbookEntries: [entry, ...data.handbookEntries],
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData, entry };
}

export function moderateHandbookEntry(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  entryId: string,
  action: 'publish' | 'reject' | 'edit',
  patch?: Partial<Pick<HandbookEntry, 'question' | 'answer' | 'topic' | 'majorGroup' | 'reviewNote'>>
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Điều phối viên mới có quyền kiểm duyệt và xuất bản sổ tay.' };
  }
  const target = data.handbookEntries.find((e) => e.id === entryId);
  if (!target) return { ok: false, error: 'Không tìm thấy bài viết.' };

  const today = todayISO();
  const nextEntries = data.handbookEntries.map((e) => {
    if (e.id !== entryId) return e;
    return {
      ...e,
      ...(patch || {}),
      status:
        action === 'publish' ? ('published' as const) : action === 'reject' ? ('rejected' as const) : e.status,
      publishedAt: action === 'publish' ? today : e.publishedAt,
    };
  });

  let nextNotifications = data.notifications;
  if (action !== 'edit' && target.authorId && target.authorId !== 'sample-author') {
    nextNotifications = pushNotification(data, {
      userId: target.authorId,
      type: 'handbook',
      title: action === 'publish' ? 'Bài viết sổ tay đã xuất bản' : 'Bài viết sổ tay cần chỉnh sửa',
      message:
        action === 'publish'
          ? `Điều phối viên đã xuất bản bài: "${target.question.slice(0, 60)}...".`
          : `Bài viết "${target.question.slice(0, 50)}..." đã bị từ chối. ${patch?.reviewNote || ''}`,
    });
  }

  const nextData: NetworkDataSnapshot = {
    ...data,
    handbookEntries: nextEntries,
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function deleteHandbookEntry(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  entryId: string
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Điều phối viên mới có quyền xóa bài viết sổ tay.' };
  }
  const nextData: NetworkDataSnapshot = {
    ...data,
    handbookEntries: data.handbookEntries.filter((e) => e.id !== entryId),
    handbookFavorites: data.handbookFavorites.filter((f) => f.entryId !== entryId),
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function toggleHandbookFavorite(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  entryId: string
): { nextData: NetworkDataSnapshot; saved: boolean } {
  const existing = data.handbookFavorites.find((f) => f.userId === actor.id && f.entryId === entryId);
  let nextFavs: HandbookFavorite[];
  let saved = false;
  if (existing) {
    nextFavs = data.handbookFavorites.filter((f) => f.id !== existing.id);
  } else {
    saved = true;
    nextFavs = [
      ...data.handbookFavorites,
      { id: `fav-${Date.now()}`, userId: actor.id, entryId, savedAt: todayISO() },
    ];
  }
  const nextData: NetworkDataSnapshot = { ...data, handbookFavorites: nextFavs };
  saveNetworkData(nextData);
  return { nextData, saved };
}

export function createRecommendationRequest(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  payload: {
    studentId: string;
    groupId?: string;
    beforeOptions: AdmissionOption[];
    proposedOptions: AdmissionOption[];
    changes: ProposalOptionChange[];
    reason: string;
    advisorNote: string;
  }
): { ok: true; nextData: NetworkDataSnapshot; request: RecommendationRequest } | { ok: false; error: string } {
  if (actor.role !== 'advisor') {
    return { ok: false, error: 'Chỉ Người tư vấn mới được tạo đề xuất điều chỉnh nguyện vọng.' };
  }
  const stu = data.studentProfiles.find((s) => s.userId === payload.studentId);
  const advProfile = data.advisorProfiles.find((a) => a.userId === actor.id);
  if (!stu || !canAdvisorAccessStudent(actor, advProfile, stu)) {
    return {
      ok: false,
      error: 'Bạn chỉ được gửi đề xuất cho học sinh thuộc cùng trường và cùng khu vực phụ trách.',
    };
  }
  if (!payload.reason.trim()) {
    return { ok: false, error: 'Vui lòng nêu rõ lý do điều chỉnh nguyện vọng.' };
  }

  const req: RecommendationRequest = {
    id: `req-${Date.now()}`,
    studentId: stu.userId,
    studentName: stu.fullName,
    advisorId: actor.id,
    advisorName: actor.fullName,
    groupId: payload.groupId,
    beforeOptions: payload.beforeOptions.map((o) => ({ ...o })),
    proposedOptions: payload.proposedOptions.map((o) => ({ ...o })),
    changes: payload.changes,
    reason: payload.reason.trim(),
    advisorNote: payload.advisorNote.trim(),
    status: 'pending',
    createdAt: todayISO(),
  };

  const nextNotifications = pushNotification(data, {
    userId: stu.userId,
    type: 'proposal',
    title: 'Đề xuất điều chỉnh nguyện vọng mới',
    message: `Cố vấn ${actor.fullName} đã gửi cho bạn một đề xuất điều chỉnh nguyện vọng.`,
  });

  const nextData: NetworkDataSnapshot = {
    ...data,
    recommendationRequests: [req, ...data.recommendationRequests],
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData, request: req };
}

export function respondToRecommendationRequest(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  requestId: string,
  decision: 'accepted' | 'rejected',
  studentResponseNote?: string
): { ok: true; nextData: NetworkDataSnapshot; request: RecommendationRequest } | { ok: false; error: string } {
  const req = data.recommendationRequests.find((r) => r.id === requestId);
  if (!req) return { ok: false, error: 'Không tìm thấy đề xuất điều chỉnh.' };
  if (actor.role !== 'student' || req.studentId !== actor.id) {
    return { ok: false, error: 'Chỉ đúng học sinh nhận đề xuất mới được chấp nhận hoặc từ chối.' };
  }
  if (req.status !== 'pending') {
    return { ok: false, error: 'Đề xuất này đã được xử lý trước đó.' };
  }

  const today = todayISO();
  const updatedReq: RecommendationRequest = {
    ...req,
    status: decision,
    studentResponseNote: studentResponseNote?.trim() || '',
    respondedAt: today,
  };

  const historyEntry: DecisionHistoryRecord = {
    id: `dh-${Date.now()}`,
    studentId: actor.id,
    date: today,
    source: 'advisor_proposal',
    title:
      decision === 'accepted'
        ? `Chấp nhận đề xuất từ cố vấn ${req.advisorName}`
        : `Từ chối đề xuất từ cố vấn ${req.advisorName}`,
    detail: req.reason,
    beforeSummary: req.beforeOptions.map((o) => `${o.major} (${o.university})`).join(' → ') || 'Trống',
    afterSummary:
      decision === 'accepted'
        ? req.proposedOptions.map((o) => `${o.major} (${o.university})`).join(' → ') || 'Trống'
        : 'Giữ nguyên danh sách nguyện vọng hiện tại',
    actorName: actor.fullName,
  };

  const nextNotifications = pushNotification(data, {
    userId: req.advisorId,
    type: 'proposal_response',
    title:
      decision === 'accepted'
        ? 'Học sinh đã chấp nhận đề xuất'
        : 'Học sinh đã từ chối đề xuất',
    message: `${actor.fullName} đã ${decision === 'accepted' ? 'chấp nhận' : 'từ chối'} đề xuất điều chỉnh nguyện vọng của bạn.`,
  });

  const nextData: NetworkDataSnapshot = {
    ...data,
    recommendationRequests: data.recommendationRequests.map((r) =>
      r.id === requestId ? updatedReq : r
    ),
    decisionHistory: [historyEntry, ...data.decisionHistory],
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData, request: updatedReq };
}

export function recordConfidenceReflection(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  payload: Omit<ConfidenceRecord, 'id' | 'studentId' | 'createdAt'>
): { nextData: NetworkDataSnapshot; record: ConfidenceRecord } {
  const today = todayISO();
  const record: ConfidenceRecord = {
    ...payload,
    id: `conf-${Date.now()}`,
    studentId: actor.id,
    createdAt: today,
  };

  const history: DecisionHistoryRecord = {
    id: `dh-conf-${Date.now()}`,
    studentId: actor.id,
    date: today,
    source: 'handbook_reflection',
    title: `Đánh giá lại tự tin (${payload.majorGroup}): ${payload.beforeScore}/5 → ${payload.afterScore}/5`,
    detail: payload.learnedNote || payload.hesitationNote || 'Ghi nhận sau khi đọc Sổ tay người trong cuộc.',
    actorName: actor.fullName,
  };

  const nextData: NetworkDataSnapshot = {
    ...data,
    confidenceRecords: [record, ...data.confidenceRecords],
    decisionHistory: [history, ...data.decisionHistory],
  };
  saveNetworkData(nextData);
  return { nextData, record };
}

export function saveConsultationGroup(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  group: Omit<ConsultationGroup, 'id' | 'createdBy' | 'createdAt'> & { id?: string }
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Điều phối viên mới được tạo hoặc chỉnh sửa nhóm tư vấn.' };
  }
  if (!group.name.trim() || !group.majorGroup.trim()) {
    return { ok: false, error: 'Vui lòng nhập Tên nhóm và Nhóm ngành.' };
  }

  let nextGroups: ConsultationGroup[];
  if (group.id) {
    nextGroups = data.consultationGroups.map((g) =>
      g.id === group.id ? { ...g, ...group, id: g.id, name: group.name.trim() } : g
    );
  } else {
    const newGroup: ConsultationGroup = {
      id: `grp-${Date.now()}`,
      name: group.name.trim(),
      majorGroup: group.majorGroup,
      description: group.description.trim(),
      school: group.school.trim() || actor.school,
      province: group.province.trim() || actor.province,
      region: group.region.trim() || actor.region,
      targetStudentsMin: group.targetStudentsMin || 10,
      targetStudentsMax: group.targetStudentsMax || 15,
      targetAdvisorsMin: group.targetAdvisorsMin || 1,
      targetAdvisorsMax: group.targetAdvisorsMax || 2,
      status: group.status || 'open',
      faqs: group.faqs || [],
      createdBy: actor.id,
      createdAt: todayISO(),
    };
    nextGroups = [newGroup, ...data.consultationGroups];
  }

  const nextData: NetworkDataSnapshot = { ...data, consultationGroups: nextGroups };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function deleteConsultationGroup(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  groupId: string
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Điều phối viên mới được xóa nhóm tư vấn.' };
  }
  const nextData: NetworkDataSnapshot = {
    ...data,
    consultationGroups: data.consultationGroups.filter((g) => g.id !== groupId),
    groupMembers: data.groupMembers.filter((m) => m.groupId !== groupId),
    advisorAssignments: data.advisorAssignments.filter((a) => a.groupId !== groupId),
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function assignAdvisorToStudent(
  data: NetworkDataSnapshot,
  actor: AuthUser,
  payload: { advisorId: string; studentId: string; groupId: string }
): { ok: true; nextData: NetworkDataSnapshot } | { ok: false; error: string } {
  if (actor.role !== 'coordinator') {
    return { ok: false, error: 'Chỉ Điều phối viên mới có quyền phân công cố vấn.' };
  }
  const advisor = data.users.find((u) => u.id === payload.advisorId && u.role === 'advisor');
  const advProfile = data.advisorProfiles.find((a) => a.userId === payload.advisorId);
  const student = data.studentProfiles.find((s) => s.userId === payload.studentId);
  const group = data.consultationGroups.find((g) => g.id === payload.groupId);
  if (!advisor || !student || !group) {
    return { ok: false, error: 'Thông tin cố vấn, học sinh hoặc nhóm không hợp lệ.' };
  }

  const today = todayISO();
  const nextAssignments = [
    ...data.advisorAssignments.filter(
      (a) => !(a.advisorId === advisor.id && a.studentId === student.userId && a.groupId === group.id)
    ),
    {
      id: `asg-${Date.now()}`,
      advisorId: advisor.id,
      studentId: student.userId,
      groupId: group.id,
      school: student.school,
      region: student.region,
      majorGroup: group.majorGroup,
      assignedBy: actor.id,
      assignedAt: today,
    },
  ];

  let nextMembers = [...data.groupMembers];
  if (!nextMembers.some((m) => m.groupId === group.id && m.userId === advisor.id)) {
    nextMembers.push({
      id: `gm-adv-${Date.now()}`,
      groupId: group.id,
      userId: advisor.id,
      roleInGroup: 'advisor',
      joinedAt: today,
    });
  }
  if (!nextMembers.some((m) => m.groupId === group.id && m.userId === student.userId)) {
    nextMembers.push({
      id: `gm-stu-${Date.now() + 1}`,
      groupId: group.id,
      userId: student.userId,
      roleInGroup: 'student',
      joinedAt: today,
    });
  }

  const scopeNote = canAdvisorAccessStudent(advisor, advProfile, student)
    ? ''
    : ' (Lưu ý: cố vấn cần cùng trường và cùng khu vực để xem hồ sơ chi tiết của học sinh này.)';

  let nextNotifications = pushNotification(data, {
    userId: advisor.id,
    type: 'assignment',
    title: 'Phân công tư vấn mới',
    message: `Điều phối viên đã phân công bạn hỗ trợ ${student.fullName} tại ${group.name}.${scopeNote}`,
  });
  nextNotifications = pushNotification({ ...data, notifications: nextNotifications }, {
    userId: student.userId,
    type: 'assignment',
    title: 'Đã kết nối cố vấn',
    message: `Bạn đã được kết nối với cố vấn ${advisor.fullName} trong ${group.name}.`,
  });

  const nextData: NetworkDataSnapshot = {
    ...data,
    advisorAssignments: nextAssignments,
    groupMembers: nextMembers,
    notifications: nextNotifications,
  };
  saveNetworkData(nextData);
  return { ok: true, nextData };
}

export function markAllNotificationsRead(
  data: NetworkDataSnapshot,
  userId: string
): NetworkDataSnapshot {
  const nextData: NetworkDataSnapshot = {
    ...data,
    notifications: data.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
  };
  saveNetworkData(nextData);
  return nextData;
}

export function resetNetworkDemoData(): NetworkDataSnapshot {
  const seed = createSeedNetworkData();
  saveNetworkData(seed);
  return seed;
}
