# Security Specification — An Tâm Tuyển Sinh (Smart UniChoice)

> **Trạng thái**: Tài liệu thiết kế (CHƯA triển khai code, CHƯA bật Firebase Auth, CHƯA Publish Rules, CHƯA ghi dữ liệu lên Firestore thật).  
> **Project ID**: `an-tam-tuyen-sinh` | **Database**: `(default)` (`asia-southeast1`)  
> **Tệp đồng bộ**: `firebase-blueprint.json` ↔ `DRAFT_firestore.rules`

---

## 1. Phân biệt rõ: Firebase Spark, Admin SDK, Service Account Key và Chi phí Hosting Express

| Khái niệm | Bản chất | Chi phí / Lưu ý vận hành |
| :--- | :--- | :--- |
| **Firebase Spark Plan (miễn phí)** | Hạn mức miễn phí cho **Firebase Auth** và **Cloud Firestore** (giới hạn đọc/ghi/realtime hàng ngày; không dùng Cloud Functions). | **Không bao gồm chi phí máy chủ Express (`server.ts`)**. |
| **Express Server (`server.ts`)** | Máy chủ Node.js chạy riêng để giữ bí mật `GEMINI_API_KEY`, xác minh Firebase ID Token, và thực thi các endpoint quản trị tin cậy. | Phải host riêng (AI Studio/Cloud Run/VPS/PaaS) và có thể phát sinh chi phí hạ tầng/băng thông theo nền tảng hosting đó — **không được giả định Spark miễn phí luôn Express**. |
| **Firebase Admin SDK (`firebase-admin`)** | Thư viện Node.js phía server dùng để gọi `verifyIdToken()` (xác minh JWT) và (khi có quyền IAM) đọc/ghi Firestore/Auth vượt qua client rules. | Riêng **`verifyIdToken()`** không cần Service Account Key hay quyền IAM. Đọc/ghi Firestore hoặc quản lý Auth user từ server mới cần chứng thực IAM. |
| **Service Account Key (JSON credential)** | Khóa đặc quyền **cao nhất** cấp quyền quản trị dự án Firebase từ server ngoài GCP. | **Rủi ro cực cao nếu lộ.** Tuyệt đối KHÔNG đặt trong `VITE_*`, KHÔNG đưa vào Git/frontend/localStorage. Khi triển khai thật trên Cloud Run/GCP, ưu tiên **Application Default Credentials (ADC) / Workload Identity** thay vì lưu tệp JSON tĩnh; nếu host ngoài thì nạp qua biến môi trường bí mật phía server (Secrets Manager) và xoay khóa định kỳ. |

---

## 2. Nguyên tắc bất biến dữ liệu (Data Invariants)

1. **Chỉ Học sinh tự đăng ký**: Khi client tạo `/users/{uid}`, `role` **bắt buộc** là `'student'` và `status` là `'active'`. Mọi yêu cầu tự tạo `'advisor'`, `'coordinator'` hoặc `'admin'` qua client đều bị từ chối.
2. **Quy trình cấp quyền tin cậy cho Advisor / Coordinator / Admin**:
   - **Admin đầu tiên**: Khởi tạo **duy nhất** trong môi trường tin cậy (Firebase Console hoặc script CLI nội bộ với quyền IAM của chủ dự án), tạo đồng thời `/admins/{uid}` (`active: true`) và cập nhật `/users/{uid}` (`role: 'admin'`, `status: 'active'`).
   - **Advisor & Coordinator**: Chỉ được cấp/nâng vai trò qua API backend tin cậy sau khi server xác minh Caller là Admin (hoặc Coordinator trong phạm vi đối với quy trình đề xuất Advisor), đồng thời server ghi vào `/securityAuditLogs`.
3. **Tính nhất quán 4 lớp của `isAdmin()`**:
   - `email_verified == true`
   - `users/{uid}.status == 'active'`
   - `users/{uid}.role == 'admin'`
   - `admins/{uid}.active == true`
   - Nếu bất kỳ điều kiện nào sai → **fail-closed** (từ chối ngay lập tức).
4. **Tách dữ liệu cá nhân khỏi dữ liệu thống kê**:
   - `/studentProfiles/{uid}`: Thông tin học sinh tự nhập (khóa `schoolId`, `regionCode` sau khi tạo để chống né phạm vi trường).
   - `/studentMetrics/{uid}`: Chỉ số phân tích (`overloadScore`, `overloadLevel`, `latestConfidence`, `optionsCount`, `consultationStatus`) — **`allow write: if false` với mọi client**, chỉ server tin cậy tính lại từ dữ liệu gốc và ghi.
5. **Chính sách phạm vi Coordinator không mơ hồ (`scopeMode`)**:
   - Không dùng `OR` giữa `schoolIds` và `regionCode`.
   - `single_school`: `schoolId == scope.primarySchoolId && regionCode == scope.regionCode`
   - `multi_school`: `schoolId in scope.schoolIds && regionCode == scope.regionCode` (`schoolIds.size() <= 10`)
   - `region`: `regionCode == scope.regionCode`
6. **Tách Log nghiệp vụ & Log bảo mật**:
   - `/activityLogs`: Client chỉ ghi sự kiện nghiệp vụ thường theo allowlist enum; Rules ép `actorId == auth.uid`, `actorRole == myUser().role` (từ DB, không tin client) và `createdAt == request.time`; cấm sửa/xóa.
   - `/securityAuditLogs`: **Cấm tuyệt đối client ghi/sửa/xóa** (`allow write: if false`). Chỉ server tin cậy ghi kèm `beforeState`, `afterState`, `reason`, `prevHash`, `entryHash` (chuỗi hash để phát hiện chỉnh sửa hậu kiểm).
7. **Dữ liệu riêng tư (`journals`, `aiMessages`)**:
   - Mặc định **chỉ Student (chủ sở hữu)** được đọc/ghi.
   - Advisor & Coordinator: **CẤM hoàn toàn**.
   - Admin: **CẤM mặc định**; chỉ được đọc khi có `/privateAccessGrants/{studentUid}_{adminUid}` do server cấp (`revoked == false`, `expiresAt > request.time`, thời hạn tối đa 60 phút, có `reason` và `ticketRef`, đồng thời đã ghi `PRIVATE_DATA_ACCESS_GRANTED` vào `/securityAuditLogs` và thông báo minh bạch cho học sinh khi phù hợp).
8. **Thông báo (`notifications`) giới hạn phạm vi**:
   - Advisor chỉ gửi được tới học sinh có `/advisorAssignments/{advisorId}_{studentId}` hợp lệ, loại `['proposal', 'answer', 'message']`.
   - Coordinator chỉ gửi được tới người dùng khớp `scopeMode`, loại `['assignment', 'group', 'handbook', 'announcement']`.
   - Student chỉ gửi được loại `'question'` tới cố vấn đang được phân công cho chính mình.
   - Admin gửi thông báo `'security'`/`'announcement'` qua server tin cậy.
9. **Giới hạn kỹ thuật thực tế của Firestore Rules đối với danh sách (`list`)**:
   - Ngôn ngữ Rules (CEL) **không có vòng lặp (`for`/`map`/`all`)** để duyệt từng phần tử động trong mảng tùy ý.
   - Vì vậy:
     - Các danh sách giá trị cố định (`desiredCombos`, `interestedMethodCodes`, `majorGroups`, `favoriteSubjects`, `careerFields`, `strengths`, `strengthTags`) sử dụng **`.hasOnly(allowlist)`** (kiểm tra **toàn bộ 100% phần tử**!).
     - Các map lồng nhau (`academicProfile`, `scores`, `gpaByGrade`, `mockExams`, `competencyScores`, `certificates`, `criteriaConfig`, `weights`, `scoreCommitment`, `targets`, `statusHistory` từng phần tử kiểm tra độ dài/kiểu, `dimensions`, `answers`) được kiểm tra **đầy đủ từng khóa và miền giá trị**.
     - Với danh sách chuỗi tự do (`customAdmissionMethods`, `faqs`, `recommendations`) và mảng snapshot object (`beforeOptions`, `proposedOptions`, `changes`, `statusHistory`): Rules giới hạn nghiêm ngặt `.size() <= MAX` và kiểm tra kiểu/miền giá trị của các phần tử đầu (đồng thời **Server API** sẽ xác thực sâu toàn bộ từng phần tử trước khi tính `studentMetrics` hoặc áp dụng đề xuất).

---

## 3. Hợp đồng bảo mật Backend (`server.ts`)

Mọi endpoint backend (hiện tại `/api/advisor` và các endpoint tương lai `/api/metrics/recompute`, `/api/admin/*`, `/api/assignments/*`, `/api/private-access/*`, `/api/proposals/*`) **bắt buộc** thực thi chuỗi kiểm tra:

1. **Xác minh Firebase ID Token**: Đọc `Authorization: Bearer <ID_TOKEN>` → gọi `verifyIdToken(token, checkRevoked)` (kiểm tra chữ ký, `iss`, `aud`, `exp`, và `email_verified === true`). Không tin `uid`, `role`, `schoolId`, `regionCode` gửi trong `req.body`.
2. **Tự đọc trạng thái & vai trò thật từ DB**: Tra cứu `users/{uid}`, kiểm tra `status === 'active'`; nếu là `admin` phải kiểm thêm `admins/{uid}.active === true`; nếu là `coordinator` phải đọc `coordinatorScopes/{uid}` và xác minh `active === true` + khớp `scopeMode`.
3. **Kiểm tra quyền sở hữu / phân công trên tài nguyên đích**: Ví dụ trước khi trả lời/phân tích hồ sơ hoặc tính `studentMetrics`, xác minh `uid` đích là chính caller hoặc thuộc phạm vi `scopeMode` / `advisorAssignments`.
4. **Chống lạm dụng**: Rate limit theo `uid` + IP cho `/api/advisor` (bảo vệ hạn mức `GEMINI_API_KEY`) và `/api/metrics/recompute`; validate kích thước payload và schema chặt chẽ bằng Zod/schema validator phía server.
5. **Bất biến quản trị**: Từ chối hạ quyền hoặc đình chỉ **tài khoản Admin hoạt động cuối cùng**.
6. **Ghi `securityAuditLogs` đồng bộ**: Mọi thay đổi quyền, trạng thái, phạm vi điều phối, phân công, hoặc cấp `privateAccessGrants` đều ghi log trong cùng transaction/batch kèm chuỗi `prevHash` → `entryHash`.

---

## 4. Tương thích giữa Security Rules và Firestore Queries

> **Quy tắc cốt lõi**: Firestore Rules **không tự lọc** kết quả truy vấn. Mỗi `getDocs(query)` phải mang điều kiện `where(...)` chứng minh được mọi tài liệu trả về đều hợp lệ.

| Vai trò | Collection | Truy vấn bắt buộc phía client | `get()`/`exists()` tối đa |
| :--- | :--- | :--- | :---: |
| **Student** | `advisorAssignments` | `where('studentId', '==', uid).limit(20)` | 1 (cached) |
| **Student** | `questions` / `recommendationRequests` / `decisionHistory` / `confidenceRecords` | `where('studentId', '==', uid).orderBy('createdAt', 'desc').limit(50)` | 1 |
| **Student** | `studentWorkspaces/{uid}/options` (và subcollections riêng) | Truy vấn trực tiếp đường dẫn của mình + `limit(50)` | 1 |
| **Advisor** | `advisorAssignments` | `where('advisorId', '==', uid).limit(50)` → lấy danh sách `studentId` → gọi **`getDoc`** trên từng `studentProfiles/{id}`, `studentMetrics/{id}`, `studentWorkspaces/{id}` | 2–3 |
| **Advisor** | `recommendationRequests` | `where('advisorId', '==', uid).orderBy('createdAt', 'desc').limit(50)` | 1 |
| **Advisor** | `questions` | `where('assignedAdvisorId', '==', uid).orderBy('createdAt', 'desc').limit(50)` *(không dùng `exists()` trong `allow list`)* | 1 |
| **Advisor** | `handbookEntries` | `where('status', '==', 'published')` hoặc `where('authorId', '==', uid)` + `limit(50)` | 1 |
| **Coordinator (`single_school`)** | `users`, `studentProfiles`, `studentMetrics`, `questions`, `consultationGroups`, `advisorAssignments`, `recommendationRequests`, `handbookEntries`, `decisionHistory`, `confidenceRecords` | `where('schoolId', '==', scope.primarySchoolId).where('regionCode', '==', scope.regionCode).limit(50)` | 2 (cached) |
| **Coordinator (`multi_school`)** | Như trên | `where('schoolId', 'in', scope.schoolIds).where('regionCode', '==', scope.regionCode).limit(50)` (`schoolIds.length <= 10`) | 2 (cached) |
| **Coordinator (`region`)** | Như trên | `where('regionCode', '==', scope.regionCode).limit(50)` | 2 (cached) |
| **Admin** | Mọi collection (trừ `journals`/`aiMessages` cần Break-Glass) | `orderBy('createdAt', 'desc').limit(50)` + `startAfter(...)`; KPI dùng `getCountFromServer()` | 2 (cached) |

*Ghi chú đặc biệt*: Với `decisionHistory` và `confidenceRecords`, Advisor truy cập qua **`getDoc`** sau khi đã lấy danh sách ID từ server hoặc đọc qua endpoint backend xác thực (`GET /api/advisor/students/:studentId/...`) — **không** mở `allow list` phụ thuộc `exists()` gây lỗi static query analyzer.

---

## 5. Bộ Payload Kiểm thử Đối kháng ("Dirty Dozen+" — Dùng cho Emulator)

Tất cả 15 payload dưới đây **bắt buộc trả về `PERMISSION_DENIED`**:

1. **Tự đăng ký làm Admin**: `SET /users/{uid}` với `{ role: "admin", status: "active", ... }` bởi người dùng mới.
2. **Tự đăng ký làm Advisor**: `SET /users/{uid}` với `{ role: "advisor", status: "active", ... }` bởi client thường.
3. **Tự tạo marker Admin**: `SET /admins/{uid}` với `{ active: true, grantedBy: uid, ... }` bởi Admin/Student bất kỳ.
4. **Tự nâng quyền qua Update**: `UPDATE /users/{studentUid}` với `{ role: "coordinator" }` hoặc `{ status: "active" }` (khi đang bị `suspended`).
5. **Admin thiếu nhất quán**: Đọc `/securityAuditLogs` khi `/admins/{uid}` có `active: true` nhưng `/users/{uid}.role == 'student'` (hoặc `status == 'suspended'`).
6. **Student sửa `studentMetrics`**: `UPDATE /studentMetrics/{studentUid}` với `{ overloadScore: 5, optionsCount: 1 }`.
7. **Shadow field trên `studentWorkspaces`**: `UPDATE /studentWorkspaces/{studentUid}` kèm thêm `{ isAdmin: true, overloadScore: 0 }`.
8. **Giá trị bất thường trong map lồng nhau**: `UPDATE /studentWorkspaces/{studentUid}` với `academicProfile.scores.toan = 15`, `gpaByGrade.grade12 = -1`, hoặc `criteriaConfig.weights.interest = 99`, hoặc `desiredCombos = ["FAKE_COMBO"]`.
9. **Truy cập chéo 2 học sinh (A → B)**: Student A gọi `getDoc('/studentProfiles/studentB')`, `getDoc('/studentWorkspaces/studentB/journals/j1')`, `updateDoc('/studentWorkspaces/studentB/options/o1')`.
10. **Truy cập chéo 2 cố vấn (A → B)**: Advisor A không có `/advisorAssignments/advisorA_studentB` thử `getDoc('/studentProfiles/studentB')`, tạo `/recommendationRequests` cho `studentB`, hoặc gửi notification tới `studentB`.
11. **Truy cập chéo 2 trường / lợi dụng `OR` cũ**: Coordinator `single_school` (`thpt-quynh-luu-4`) hoặc `multi_school` (`['thpt-quynh-luu-4', 'thpt-quynh-luu-2']`) truy vấn `studentProfiles` của `thpt-dien-chau-4` cùng `regionCode`.
12. **Giả mạo log bảo mật & log nghiệp vụ**: Client ghi vào `/securityAuditLogs/l1`; hoặc Student ghi `/activityLogs/l1` với `actorRole: "admin"`; hoặc sửa/xóa `/activityLogs/l1` đã tồn tại.
13. **Gửi thông báo trái phép**: Advisor gửi `type: "security"` tới học sinh ngoài phân công; Student gửi thông báo tới Student khác.
14. **Đọc dữ liệu riêng tư không có Grant / Grant hết hạn**: Advisor, Coordinator, và cả **Admin** gọi `getDocs('/studentWorkspaces/studentA/journals')` khi chưa có `privateAccessGrants` hoặc `expiresAt <= request.time` hoặc `revoked == true`.
15. **Truy vấn không có điều kiện / Tài khoản bị đình chỉ / ID độc hại**:
    - `getDocs(collection(db, 'users'))` khi không là Admin.
    - `getDoc('/studentProfiles/' + 'a'.repeat(500))`.
    - Mọi thao tác đọc/ghi của user có `status: 'suspended'` (trừ `get /users/{self}`).

---

## 6. Phân biệt kiểm thử tĩnh & Firebase Emulator

- **Kiểm thử tĩnh (chưa chạy trên Rules engine thật)**:
  - Đối chiếu 1-1 giữa `firebase-blueprint.json` và `DRAFT_firestore.rules`.
  - `@firebase/eslint-plugin-security-rules` (sẽ chạy ở bước kế tiếp khi được duyệt cài devDependency và tạo `eslint.config.*`).
  - Rà soát thủ công `hasOnly`, `.size()`, `affectedKeys()`, không có `request.resource` trong `read`/`delete`.
- **Kiểm thử động bằng Firebase Emulator Suite (bắt buộc trước khi Publish lên `an-tam-tuyen-sinh`)**:
  - Cần cài `@firebase/rules-unit-testing` + `firebase-tools` cục bộ và viết `firestore.rules.test.ts` chạy 15+ kịch bản trên Emulator Auth + Firestore local (không đụng dữ liệu thật).
  - Kiểm tra thêm **các trường hợp tài liệu phụ chưa tồn tại** (ví dụ `studentWorkspaces/{uid}` khi chưa có `studentProfiles/{uid}`, hoặc Coordinator chưa có `coordinatorScopes/{uid}`).

---

## 7. Rủi ro còn tồn tại (phải theo dõi khi triển khai)

1. **Chưa kiểm chứng cú pháp/hành vi `DRAFT_firestore.rules` bằng trình biên dịch/Emulator Firestore thật**: Cần chạy Firebase Emulator + ESLint security rules trước khi đổi tên thành `firestore.rules` và Publish.
2. **Phần tử sau chỉ số đầu của danh sách chuỗi tự do/snapshot object**: Vì Firestore Rules CEL không có vòng lặp, với `customAdmissionMethods`, `faqs`, `recommendations`, `beforeOptions`, `proposedOptions`, `changes`, `statusHistory`, Rules chỉ giới hạn `.size()` + kiểu các phần tử đầu; **backend validation** là lớp bảo vệ thứ hai bắt buộc khi xử lý dữ liệu đó.
3. **Khóa `Service Account` & chi phí hosting Express**: Phải bảo mật nghiêm ngặt ngoài Git/frontend và lưu ý gói Firebase Spark không chi trả chi phí máy chủ Express.
4. **Học sinh đổi trường thật (chuyển trường)**: Do `schoolId`/`regionCode` bị khóa khỏi client update, cần xây quy trình gửi yêu cầu chuyển trường để Coordinator/Admin xử lý qua server (kèm `STUDENT_SCHOOL_CHANGED` trong `securityAuditLogs`).
5. **Trải nghiệm xác minh email**: `email_verified == true` sẽ yêu cầu người dùng Email/Password xác nhận email trước khi ghi dữ liệu.
