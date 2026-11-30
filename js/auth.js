// 파이어베이스 로그인 연동. 로그인하면 users/{uid} 문서에 진행 상황이 저장되고,
// 재접속·다른 기기에서도 같은 계정으로 들어오면 이어서 쓸 수 있어요.
const FIRESTORE_FIELDS = ['profile', 'fontStep', 'myClasses', 'gifts', 'notifications', 'questions'];

function pickPersistent(state) {
  const o = {};
  FIRESTORE_FIELDS.forEach(k => { o[k] = state[k]; });
  return o;
}

let _syncTimer = null;
function scheduleSync() {
  if (typeof fbAuth === 'undefined' || !fbAuth.currentUser) return;
  clearTimeout(_syncTimer);
  _syncTimer = setTimeout(() => {
    fbDb.collection('users').doc(fbAuth.currentUser.uid).set(pickPersistent(APP.state), { merge: true }).catch(e => console.error('Firestore 저장 실패', e));
  }, 400);
}

// app.js의 saveState()를 감싸서, 로컬 저장 직후 로그인 상태면 서버에도 저장되게 함
const _origSaveState = saveState;
saveState = function () {
  _origSaveState();
  scheduleSync();
};

const AUTH_ERROR_MSG = {
  'auth/invalid-email': '이메일 형식을 확인해 주세요.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 해요.',
  'auth/email-already-in-use': '이미 가입된 이메일이에요. 비밀번호를 다시 확인해 주세요.',
  'auth/wrong-password': '비밀번호가 맞지 않아요.',
  'auth/invalid-credential': '이메일 또는 비밀번호를 확인해 주세요.',
  'auth/popup-closed-by-user': '',
  'auth/network-request-failed': '네트워크 연결을 확인해 주세요.'
};
function showAuthError(err, box) {
  const text = AUTH_ERROR_MSG[err.code] || ('로그인에 실패했어요. (' + (err.code || err.message) + ')');
  if (box && text) { box.textContent = text; box.style.display = 'block'; }
}

function signInGoogle(errBox) {
  const provider = new firebase.auth.GoogleAuthProvider();
  fbAuth.signInWithPopup(provider).catch(err => showAuthError(err, errBox));
}

function signInEmail(email, password, errBox) {
  if (!email || !password) { if (errBox) { errBox.textContent = '이메일과 비밀번호를 입력해 주세요.'; errBox.style.display = 'block'; } return; }
  fbAuth.signInWithEmailAndPassword(email, password).catch(err => {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      fbAuth.createUserWithEmailAndPassword(email, password).catch(err2 => showAuthError(err2, errBox));
    } else {
      showAuthError(err, errBox);
    }
  });
}

fbAuth.onAuthStateChanged(async (user) => {
  if (user) {
    try {
      const snap = await fbDb.collection('users').doc(user.uid).get();
      if (snap.exists) {
        const data = snap.data();
        FIRESTORE_FIELDS.forEach(k => { if (data[k] !== undefined) APP.state[k] = data[k]; });
      }
    } catch (e) { console.error('Firestore 불러오기 실패', e); }
    applyFontScale();
    localStorage.setItem('dlc_state', JSON.stringify(APP.state));
    APP.history = [];
    CURRENT = (APP.state.profile && APP.state.profile.name) ? 'H-01' : 'A-03';
    render();
  } else {
    APP.state = defaultState();
    applyFontScale();
    APP.history = [];
    CURRENT = 'A-01';
    render();
  }
});
