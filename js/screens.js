// 디지털생활코칭앱_정보구조도_v3 의 48개 화면 코드를 그대로 사용합니다.
// cat: a(가입) h(홈) b(수강신청) p(결제) g(선물) m1(현장수업) m2(복습학습) r(수료) y(마이페이지) s(상시기능)
const SCREENS = {
  'A-01': { cat: 'a', title: '첫 실행 · 소개', sub: '큰 글씨 안내 · 소개 3장', body: ['스마트폰, 키오스크, 모바일뱅킹을 천천히 익혀요.', '대학생 코치가 직접, 될 때까지 도와드려요.'], actions: [{ label: '다음', to: 'A-02', primary: true }] },
  'A-02': { cat: 'a', title: '로그인 방식', sub: '카카오 · 전화번호 인증', body: ['간편한 방법으로 시작해 주세요. (데모에서는 실제 인증 없이 진행돼요)'], actions: [{ label: '카카오 계정으로 시작', to: 'A-03', primary: true, handler: 'mockLogin' }, { label: '전화번호로 인증', to: 'A-03', handler: 'mockLogin' }] },
  'A-03': { cat: 'a', title: '약관 동의', sub: '전체 동의 버튼 1개', body: ['서비스 이용약관과 개인정보 처리방침에 모두 동의합니다.'], actions: [{ label: '전체 동의하고 계속하기', to: 'A-04', primary: true }] },
  'A-04': { cat: 'a', title: '기본 정보 입력', sub: '이름 · 출생연도 · 지역', custom: 'renderA04' },
  'A-05': { cat: 'a', title: '글씨 크기 정하기', sub: '미리 보고 크기 선택', custom: 'renderFontPicker', next: 'A-06' },
  'A-06': { cat: 'a', title: '알림 허용 안내', sub: '수업 알림 받기 허용', body: ['수업 일정, 복습 카드 알림을 받아보시겠어요?'], actions: [{ label: '알림 허용하기', to: 'H-01', primary: true, handler: 'allowNotif' }, { label: '나중에 할게요', to: 'H-01' }] },

  'H-01': { cat: 'h', title: '홈', custom: 'renderH01' },

  'B-01': { cat: 'b', title: '과정 목록', sub: '소그룹 · 1:1 카드 2장', custom: 'renderB01' },
  'B-02': { cat: 'b', title: '과정 상세', sub: '내용 · 후기 · 가격', custom: 'renderB02' },
  'B-03': { cat: 'b', title: '배우고 싶은 것', sub: '키오스크 · 앱 · 뱅킹 · AI', custom: 'renderB03' },
  'B-04': { cat: 'b', title: '일정 · 장소 선택', sub: '가까운 기관 · 요일 · 시간', custom: 'renderB04' },
  'B-05': { cat: 'b', title: '신청 내용 확인', sub: '맞으면 결제 · 아니면 수정', custom: 'renderB05' },

  'P-01': { cat: 'p', title: '결제 수단 선택', sub: '금액 · 간편 · 카드', custom: 'renderP01' },
  'P-02': { cat: 'p', title: '승인 · 인증', sub: '지문 · 비밀번호 · 문자 인증', body: ['본인 확인을 진행합니다. (데모 인증)'], actions: [{ label: '인증하기 (성공)', to: 'P-03', primary: true, handler: 'completeOrder' }, { label: '인증 실패 상황 보기', to: 'P-05' }] },
  'P-03': { cat: 'p', title: '결제 완료', sub: '영수증 · 알림 → M-02', custom: 'renderP03' },
  'P-04': { cat: 'p', title: '자녀에게 결제 요청', sub: '카톡 링크 · 자녀가 결제', body: ['결제 요청 링크를 자녀 휴대폰으로 보냈어요. (데모)'], actions: [{ label: '자녀 결제 완료로 표시 (데모)', to: 'P-03', primary: true, handler: 'completeOrder' }, { label: '결제 수단 다시 고르기', to: 'P-01' }] },
  'P-05': { cat: 'p', title: '결제 실패 안내', sub: '쉬운 말 · P-01로 돌아감', body: ['카드 한도를 확인해 주세요. 다시 시도해 볼게요.'], actions: [{ label: '다시 시도하기', to: 'P-01', primary: true }] },

  'G-01': { cat: 'g', title: '받는 분 정보', sub: '이름 · 휴대폰 번호', custom: 'renderG01' },
  'G-02': { cat: 'g', title: '선물 과정 선택', sub: '소그룹 8만 · 1:1 16만', custom: 'renderG02' },
  'G-03': { cat: 'g', title: '선물 카드 쓰기', sub: '응원 메시지 · 소식(선택)', custom: 'renderG03' },
  'G-04': { cat: 'g', title: '선물권 보내기', sub: '결제 후 카톡 발송', custom: 'renderG04' },
  'G-05': { cat: 'g', title: '보낸 선물 내역', sub: '진행 단계만 표시', custom: 'renderG05' },
  'G-06': { cat: 'g', title: '받은 선물함', sub: '선물권 · 유효기간', custom: 'renderG06' },
  'G-07': { cat: 'g', title: '선물권 열기', sub: '수락 → B-04 일정 · 장소', custom: 'renderG07' },
  'G-08': { cat: 'g', title: '수강 확정', sub: '자녀 알림 · 일정 → M-02', body: ['수강이 확정됐어요! 자녀에게도 알림이 전송됐어요.'], actions: [{ label: '수업 안내 보기', to: 'M-02', primary: true }] },

  'M-01': { cat: 'm1', title: '내 수업', sub: '예정 수업 · 복습 카드', custom: 'renderM01' },
  'M-02': { cat: 'm1', title: '수업 안내', sub: '알림 · 길찾기 · 교재', custom: 'renderM02' },
  'M-03': { cat: 'm1', title: '출석 체크', sub: 'QR 또는 코치 확인', body: ['코치님이 화면을 확인해 주세요.'], actions: [{ label: 'QR로 출석 체크 (데모)', to: 'M-04', primary: true }] },
  'M-04': { cat: 'm1', title: '실습 카드', sub: '큰 글씨 교재로 실습', custom: 'renderM04' },
  'M-05': { cat: 'm1', title: '수업 마무리', sub: '오늘 한 것 체크표', custom: 'renderM05' },
  'M-06': { cat: 'm1', title: '온라인 수업', sub: '1:1 이후 회차 (확인 필요)', body: ['1:1 과정의 2회차부터는 온라인으로 진행돼요.', '링크를 눌러 입장해 주세요. (데모)'], actions: [{ label: '참여 완료', to: 'M-01', primary: true } ] },

  'M-07': { cat: 'm2', title: '복습 카드', sub: '수업 직후 앱으로 도착', custom: 'renderM07' },
  'M-08': { cat: 'm2', title: '앱 연습하기', sub: '앱 안에서 따라 해보기', custom: 'renderM08' },
  'M-09': { cat: 'm2', title: '학습 도우미', sub: '막히면 바로 물어보기', custom: 'renderM09' },
  'M-10': { cat: 'm2', title: '질문방', sub: '사진 · 음성 질문 · 답변 알림', custom: 'renderM10' },

  'R-01': { cat: 'r', title: '수료 화면', sub: '8회 후 · 축하 · 수료증', custom: 'renderR01' },
  'R-02': { cat: 'r', title: '만족도 설문', sub: '별점 · 한 줄 후기(NPS)', custom: 'renderR02' },
  'R-03': { cat: 'r', title: '수료증 저장', sub: '사진첩에 저장', custom: 'renderR03' },
  'R-04': { cat: 'r', title: '소개하기', sub: '초대 링크 공유', custom: 'renderR04' },

  'Y-01': { cat: 'y', title: '마이페이지', sub: '더보기에서 진입', custom: 'renderY01' },
  'Y-02': { cat: 'y', title: '내 신청 내역', sub: '신청한 과정 선택', custom: 'renderY02' },
  'Y-03': { cat: 'y', title: '일정 변경', sub: '다른 요일 · 시간', custom: 'renderY03' },
  'Y-04': { cat: 'y', title: '취소 · 환불', sub: '환불 기준 안내', body: ['수업 시작 3일 전까지는 전액 환불, 이후에는 50% 환불이 기준이에요. (정책 확정 전 · 데모 기준)'], actions: [{ label: '취소 확정하기', to: 'Y-05', primary: true, handler: 'cancelOrder' }, { label: '그만두기', to: 'Y-02' }] },
  'Y-05': { cat: 'y', title: '처리 완료', sub: '알림 · 내역 업데이트', body: ['처리가 완료됐고 알림함에 안내를 남겨뒀어요.'], actions: [{ label: '신청 내역으로', to: 'Y-02', primary: true }] },
  'Y-06': { cat: 'y', title: '내 기록 보관', sub: '수료증 등 모아보기', custom: 'renderY06' },

  'S-01': { cat: 's', title: '글씨 크기 조절', sub: 'A+ 버튼 · 3단계', custom: 'renderFontPicker', next: null },
  'S-02': { cat: 's', title: '도움 전화 연결', sub: '코치와 바로 통화', body: ['전화 연결: 1588-0000 (데모 번호)', '도움 전화는 사람 코치에게, 학습 도우미(M-09)는 앱 안에서 바로 물어볼 때 사용해요.'], actions: [{ label: '전화 걸기 (데모)', to: null, handler: 'mockCall' }] },
  'S-03': { cat: 's', title: '알림함', sub: '일정 · 복습 · 답변 알림', custom: 'renderS03' }
};
