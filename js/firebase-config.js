// Firebase 프로젝트 설정 (noo-code)
// 여기 적힌 apiKey는 "공개 설정값"이라 프론트엔드 코드에 그대로 둬도 괜찮습니다.
// 실제 접근 제어는 Firebase 콘솔의 인증 제공업체 설정 + Firestore 보안 규칙으로 합니다.
const firebaseConfig = {
  apiKey: "AIzaSyAxdtS42HPEflpMnva2RbfZ4_hVjem1BmY",
  authDomain: "noo-code.firebaseapp.com",
  projectId: "noo-code",
  storageBucket: "noo-code.firebasestorage.app",
  messagingSenderId: "802136177344",
  appId: "1:802136177344:web:36d9cbaffb132267984b25",
  measurementId: "G-L590G2NFN8"
};

firebase.initializeApp(firebaseConfig);
const fbAuth = firebase.auth();
const fbDb = firebase.firestore();
