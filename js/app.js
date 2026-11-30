// ===== 공통 유틸 =====
function $(sel, root) { return (root || document).querySelector(sel); }
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
function toast(msg) {
  const t = el(`<div class="toast">${msg}</div>`);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

const ICON_PATHS = {
  home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 9.5V20h12V9.5"/>',
  phone: '<path d="M6 3h3l2 5-2 1a12 12 0 0 0 6 6l1-2 5 2v3c0 1-1 2-2 2C11 20 4 13 4 5c0-1 1-2 2-2z"/>',
  bell: '<path d="M18 16V11a6 6 0 0 0-12 0v5l-2 3h16l-2-3z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  google: '<path d="M21 12.2c0-.7-.1-1.4-.2-2H12v4h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3A9 9 0 0 0 21 12.2z"/><path d="M12 21a8.6 8.6 0 0 0 6-2.2l-3-2.3a5.4 5.4 0 0 1-8-2.8H4v2.4A9 9 0 0 0 12 21z"/><path d="M7 13.7a5.4 5.4 0 0 1 0-3.4V8H4a9 9 0 0 0 0 8z"/><path d="M12 7.1A4.9 4.9 0 0 1 15.5 8.4l2.6-2.6A8.6 8.6 0 0 0 12 3a9 9 0 0 0-8 5l3 2.4a5.4 5.4 0 0 1 5-3.3z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  star: '<path d="M12 3 14.5 9 21 9.8 16 14 17.5 21 12 17.3 6.5 21 8 14 3 9.8 9.5 9z"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="M9 12 7 21l5-3 5 3-2-9"/>',
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'
};
function icon(name, opts) {
  opts = opts || {};
  const size = opts.size || 22;
  const filled = opts.filled;
  return `<svg class="${opts.cls || ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ''}</svg>`;
}

const CAT_LABEL = { a: '가입', h: '홈', b: '수강신청', p: '결제', g: '선물', m1: '현장수업', m2: '복습학습', r: '수료', y: '마이페이지', s: '상시기능' };
const FONT_LABELS = ['보통', '크게', '아주 크게'];
const FONT_SCALES = [1, 1.2, 1.45];

// ===== 상태 저장/불러오기 =====
function defaultState() {
  return {
    fontStep: 0,
    profile: null,
    order: null,
    giftDraft: null,
    selectedGiftId: null,
    selectedClassId: null,
    activeClassId: null,
    cancelTargetId: null,
    myClasses: [],
    questions: [{ q: '배달앱 결제가 안 돼요', a: '코치가 곧 답해드려요' }],
    gifts: {
      sent: [],
      received: [{ id: 'g1', from: '따님 김지은', courseId: 'group', courseName: '소그룹 코칭', message: '엄마, 키오스크 무서워하지 마시고 같이 배워봐요!', status: '대기중', expiresLabel: '유효기간 30일' }]
    },
    notifications: [{ id: 'n1', text: '디지털 생활 코칭에 오신 것을 환영해요!', time: '방금', read: false }]
  };
}
function loadState() {
  try { const s = JSON.parse(localStorage.getItem('dlc_state')); if (s) return s; } catch (e) {}
  return defaultState();
}
const APP = { state: loadState() };
APP.history = [];
function saveState() { localStorage.setItem('dlc_state', JSON.stringify(APP.state)); }
function resetDemo() { localStorage.removeItem('dlc_state'); location.reload(); }
function logout() {
  localStorage.removeItem('dlc_state');
  if (typeof fbAuth !== 'undefined' && fbAuth.currentUser) {
    fbAuth.signOut();
    return;
  }
  APP.state = defaultState();
  APP.history = [];
  applyFontScale();
  CURRENT = 'A-01';
  render();
  toast('로그아웃했어요');
}

function applyFontScale() {
  document.documentElement.style.setProperty('--font-scale', FONT_SCALES[APP.state.fontStep] || 1);
}
function pushNotif(text) {
  APP.state.notifications.unshift({ id: 'n' + Date.now(), text, time: '방금', read: false });
  saveState();
}

// ===== 라우터 =====
let CURRENT = 'H-01';
function go(id) {
  if (CURRENT && CURRENT !== id) APP.history.push(CURRENT);
  CURRENT = id;
  render();
}
function goBack() {
  CURRENT = APP.history.pop() || 'H-01';
  render();
}

function render() {
  const screen = SCREENS[CURRENT];
  if (!screen) { CURRENT = 'H-01'; return render(); }
  const root = document.getElementById('app');
  root.innerHTML = '';
  root.appendChild(buildTopbar(screen));
  const content = el('<div class="screen"></div>');
  root.appendChild(content);
  if (screen.custom) window[screen.custom](content, screen);
  else renderGeneric(content, screen);
  if (screen.cat !== 'a') root.appendChild(buildNavbar());
  window.scrollTo(0, 0);
}

function buildTopbar(screen) {
  const bar = el(`<div class="topbar">
    <button class="back">${APP.history.length ? icon('back', { size: 20 }) : ''}</button>
    <div class="title-block"><strong>${screen.title}</strong><div class="screen-id">${CURRENT}</div></div>
    <span class="tag" style="background:var(--cat-${screen.cat})">${CAT_LABEL[screen.cat] || ''}</span>
  </div>`);
  $('.back', bar).onclick = () => { if (APP.history.length) goBack(); };
  return bar;
}

function buildNavbar() {
  const n = APP.state.notifications.filter(x => !x.read).length;
  const bar = el(`<div class="navbar">
    <button id="nvHome"><span class="ic">${icon('home')}</span>홈</button>
    <button id="nvClass"><span class="ic">${icon('book')}</span>내수업</button>
    <button id="nvCall"><span class="ic">${icon('phone')}</span>도움</button>
    <button id="nvNotif" class="${n ? 'notif-dot' : ''}" data-count="${n}"><span class="ic">${icon('bell')}</span>알림함</button>
    <button id="nvMy"><span class="ic">${icon('user')}</span>마이페이지</button>
  </div>`);
  $('#nvHome', bar).onclick = () => go('H-01');
  $('#nvClass', bar).onclick = () => go('M-01');
  $('#nvCall', bar).onclick = () => go('S-02');
  $('#nvNotif', bar).onclick = () => go('S-03');
  $('#nvMy', bar).onclick = () => go('Y-01');
  return bar;
}

function renderGeneric(content, screen) {
  if (screen.sub) content.appendChild(el(`<div class="sub">${screen.sub}</div>`));
  (screen.body || []).forEach(line => content.appendChild(el(`<p>${line}</p>`)));
  (screen.actions || []).forEach(a => {
    const b = el(`<button class="${a.primary ? 'primary' : ''}">${a.label}</button>`);
    b.onclick = () => runAction(a);
    content.appendChild(b);
  });
}
function runAction(a) {
  if (a.handler && HANDLERS[a.handler]) HANDLERS[a.handler]();
  if (a.to) go(a.to);
}

// ===== 핸들러 =====
const HANDLERS = {
  mockLogin() { saveState(); },
  allowNotif() { pushNotif('수업 알림을 받아볼게요.'); },
  completeOrder() { finalizeOrder(); },
  cancelOrder() {
    if (APP.state.cancelTargetId) {
      APP.state.myClasses = APP.state.myClasses.filter(c => c.id !== APP.state.cancelTargetId);
      pushNotif('신청이 취소되고 환불 처리됐어요.');
      APP.state.cancelTargetId = null;
      saveState();
    }
  },
  mockCall() { toast('코치님께 전화를 연결합니다 (데모)'); }
};

function finalizeOrder() {
  const o = APP.state.order;
  if (!o) return;
  const course = COURSES.find(c => c.id === o.courseId);
  const inst = INSTITUTIONS.find(i => i.id === o.institutionId);
  const entry = {
    id: 'c' + Date.now(), courseId: o.courseId,
    courseName: course ? course.name : '과정',
    institutionName: inst ? inst.name : '',
    slot: o.slot, totalSessions: 8, completedSessions: 0, mode: o.mode || 'self'
  };
  APP.state.myClasses.push(entry);
  APP.state.activeClassId = entry.id;
  if (o.mode === 'gift' && o.giftId) {
    const g = APP.state.gifts.received.find(x => x.id === o.giftId);
    if (g) g.status = '수락완료';
  }
  pushNotif('신청이 완료됐어요! 첫 수업 일정을 확인해 보세요.');
  APP.state.order = null;
  saveState();
}
function activeClass() {
  return APP.state.myClasses.find(c => c.id === APP.state.activeClassId) || APP.state.myClasses[APP.state.myClasses.length - 1];
}

// ===== A: 가입 =====
function renderA02(content) {
  content.appendChild(el('<p>구글 계정이나 이메일로 바로 시작할 수 있어요.</p>'));
  const err = el('<p class="error" style="display:none"></p>');
  const b1 = el(`<button class="primary"><span class="icon-inline">${icon('google', { size: 18 })}</span>구글 계정으로 시작하기</button>`);
  b1.onclick = () => { if (typeof signInGoogle === 'function') signInGoogle(err); };
  content.appendChild(b1);

  content.appendChild(el('<div class="sub" style="margin:18px 0 8px">또는 이메일로</div>'));
  const email = el('<input type="email" placeholder="이메일">');
  const pw = el('<input type="password" placeholder="비밀번호 (6자 이상)">');
  content.append(email, pw);
  const b2 = el(`<button><span class="icon-inline">${icon('mail', { size: 18 })}</span>이메일로 계속하기</button>`);
  b2.onclick = () => { if (typeof signInEmail === 'function') signInEmail(email.value, pw.value, err); };
  content.appendChild(b2);
  content.appendChild(err);
}

function renderA03(content) {
  const p = APP.state.profile || {};
  content.appendChild(el('<label>이름</label>'));
  const name = el(`<input placeholder="예: 홍길동" value="${p.name || ''}">`);
  content.appendChild(name);
  content.appendChild(el('<label>출생연도</label>'));
  const year = el(`<input type="number" placeholder="예: 1958" value="${p.year || ''}">`);
  content.appendChild(year);
  content.appendChild(el('<label>지역</label>'));
  const region = el(`<select>${REGIONS.map(r => `<option ${p.region === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`);
  content.appendChild(region);

  content.appendChild(el('<label style="margin-top:14px">글씨 크기</label>'));
  const row = el('<div class="row"></div>');
  FONT_LABELS.forEach((label, idx) => {
    const b = el(`<button class="${APP.state.fontStep === idx ? 'primary' : ''}">${label}</button>`);
    b.onclick = () => { APP.state.fontStep = idx; applyFontScale(); row.querySelectorAll('button').forEach((bb, i) => bb.classList.toggle('primary', i === idx)); };
    row.appendChild(b);
  });
  content.appendChild(row);

  const b = el('<button class="primary" style="margin-top:18px">시작하기</button>');
  b.onclick = () => {
    APP.state.profile = { name: name.value || '회원님', year: year.value, region: region.value };
    pushNotif('수업 알림을 받아볼게요.');
    saveState();
    APP.history = [];
    CURRENT = 'H-01';
    render();
  };
  content.appendChild(b);
}

function renderFontPicker(content, screen) {
  content.appendChild(el(`<div class="sub">${screen.sub}</div>`));
  content.appendChild(el('<p style="font-size:1.3em">미리보기: 안녕하세요, 오늘도 좋은 하루예요.</p>'));
  const row = el('<div class="row"></div>');
  FONT_LABELS.forEach((label, idx) => {
    const b = el(`<button class="${APP.state.fontStep === idx ? 'primary' : ''}">${label}</button>`);
    b.onclick = () => { APP.state.fontStep = idx; saveState(); applyFontScale(); render(); };
    row.appendChild(b);
  });
  content.appendChild(row);
  if (screen.next) {
    const nb = el('<button class="primary">다음</button>');
    nb.onclick = () => go(screen.next);
    content.appendChild(nb);
  }
}

// ===== H: 홈 =====
function renderH01(content) {
  const name = (APP.state.profile && APP.state.profile.name) || '회원';
  const next = APP.state.myClasses.find(c => c.completedSessions < c.totalSessions);
  content.appendChild(el(`<p>${name}님, 안녕하세요!</p>`));
  content.appendChild(el(`<div class="card">${next ? `다음 일정: <strong>${next.slot}</strong><br>${next.institutionName}` : '아직 신청한 수업이 없어요.'}</div>`));
  const grid = el('<div class="home-grid"></div>');
  const b1 = el('<button class="primary big">수강 신청</button>'); b1.onclick = () => go('B-01');
  const b2 = el('<button class="secondary">내 수업</button>'); b2.onclick = () => go('M-01');
  const b3 = el('<button class="secondary">받은 선물함</button>'); b3.onclick = () => go('G-06');
  const b4 = el('<button class="secondary" style="grid-column:1/-1">부모님께 선물하기</button>'); b4.onclick = () => go('G-01');
  grid.append(b1, b2, b3, b4);
  content.appendChild(grid);
}

// ===== B: 수강신청 =====
function renderB01(content) {
  content.appendChild(el('<div class="sub">과정을 고르고, 배우고 싶은 것을 체크해 주세요</div>'));
  let order = APP.state.order && APP.state.order.mode === 'self' ? APP.state.order : null;

  COURSES.forEach(c => {
    const selected = order && order.courseId === c.id;
    const card = el(`<div class="card ${selected ? 'sel' : ''}"><h3>${c.name}</h3><p>${c.desc}</p><p class="sub" style="margin:6px 0">${c.review}</p><strong>${c.priceLabel}</strong></div>`);
    const topicsBox = el('<div style="margin-top:10px"></div>');
    const nextBtn = el('<button class="primary" style="margin-top:12px">다음: 일정·장소 선택</button>');

    function draw() {
      topicsBox.innerHTML = '';
      topicsBox.style.display = selected ? 'block' : 'none';
      nextBtn.style.display = selected ? 'block' : 'none';
      if (!selected) return;
      const chosen = new Set(order.topics || []);
      (c.topics || []).forEach(t => {
        const chip = el(`<span class="chip ${chosen.has(t) ? 'on' : ''}">${t}</span>`);
        chip.onclick = () => { chosen.has(t) ? chosen.delete(t) : chosen.add(t); order.topics = [...chosen]; saveState(); draw(); };
        topicsBox.appendChild(chip);
      });
    }
    card.appendChild(topicsBox);
    card.appendChild(nextBtn);
    draw();

    card.addEventListener('click', (e) => {
      if (e.target.closest('.chip') || e.target === nextBtn) return;
      APP.state.order = order = { courseId: c.id, topics: [], mode: 'self' };
      saveState();
      render();
    });
    nextBtn.onclick = () => go('B-04');
    content.appendChild(card);
  });
}

let MAP = null, MAP_MARKERS = [];
function renderB04(content) {
  const order = APP.state.order;
  const course = COURSES.find(c => c.id === order.courseId);
  if (course) {
    content.appendChild(el(`<div class="card">
      <p><strong>${course.name}</strong> · ${course.priceLabel}</p>
      ${order.topics && order.topics.length ? `<p class="sub">배우고 싶은 것: ${order.topics.join(', ')}</p>` : ''}
    </div>`));
  }
  content.appendChild(el('<p>가까운 주민센터·노인복지관을 찾아 일정을 골라보세요.</p>'));
  const ctrl = el(`<div class="row">
    <button id="btnGeo">내 위치로 찾기</button>
    <select id="selRegion"><option value="">지역에서 찾기</option>${REGIONS.map(r => `<option>${r}</option>`).join('')}</select>
  </div>`);
  content.appendChild(ctrl);
  const mapBox = el('<div id="map" style="height:240px;border-radius:14px;"></div>');
  content.appendChild(mapBox);
  const typeFilter = el(`<div class="row" style="margin-top:10px">
    <span class="chip on" data-type="all">전체</span>
    <span class="chip" data-type="주민센터">주민센터</span>
    <span class="chip" data-type="노인복지관">노인복지관</span>
  </div>`);
  content.appendChild(typeFilter);
  const listBox = el('<div id="instList"></div>');
  content.appendChild(listBox);
  const slotBox = el('<div id="slotBox" style="display:none"></div>');
  content.appendChild(slotBox);
  const confirmBtn = el('<button class="primary" id="btnLocNext" disabled>이 장소·일정으로 선택</button>');
  content.appendChild(confirmBtn);

  let activeType = 'all';
  let origin = null;
  const picked = { instId: order.institutionId || null, slot: order.slot || null };

  typeFilter.querySelectorAll('.chip').forEach(chip => {
    chip.onclick = () => {
      typeFilter.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      activeType = chip.dataset.type;
      renderList();
    };
  });

  const mapReady = typeof mapboxgl !== 'undefined' && MAPBOX_TOKEN && !MAPBOX_TOKEN.includes('YOUR_');
  if (mapReady) {
    mapboxgl.accessToken = MAPBOX_TOKEN;
    MAP = new mapboxgl.Map({ container: 'map', style: 'mapbox://styles/mapbox/light-v11', center: [126.9780, 37.5665], zoom: 10.3 });
    MAP.addControl(new mapboxgl.NavigationControl(), 'top-right');
  } else {
    mapBox.innerHTML = '<p style="padding:10px;color:#a66">지도를 불러올 수 없어요. (Mapbox 토큰을 확인해 주세요)</p>';
  }

  function visibleList() {
    let arr = INSTITUTIONS;
    if (activeType !== 'all') arr = arr.filter(i => i.type === activeType);
    const sel = $('#selRegion', ctrl).value;
    if (sel) arr = arr.filter(i => i.city === sel || i.region === sel);
    if (origin) arr = arr.map(i => ({ ...i, dist: distanceKm(origin.lat, origin.lng, i.lat, i.lng) })).sort((a, b) => a.dist - b.dist);
    return arr.slice(0, 12);
  }

  function renderList() {
    const arr = visibleList();
    listBox.innerHTML = '';
    if (MAP) MAP_MARKERS.forEach(m => m.remove());
    MAP_MARKERS = [];
    arr.forEach(inst => {
      const item = el(`<div class="inst-item ${picked.instId === inst.id ? 'sel' : ''}">
        <strong>${inst.name}</strong> <span class="badge">${inst.type}</span>
        <div class="d">${inst.addr}${inst.dist !== undefined ? ' · 약 ' + inst.dist.toFixed(1) + 'km' : ''}</div>
      </div>`);
      item.onclick = () => { picked.instId = inst.id; renderSlots(); renderList(); };
      listBox.appendChild(item);
      if (MAP) MAP_MARKERS.push(new mapboxgl.Marker({ color: picked.instId === inst.id ? '#d9622b' : '#2f7fb8' }).setLngLat([inst.lng, inst.lat]).addTo(MAP));
    });
    if (MAP && arr.length) MAP.flyTo({ center: [arr[0].lng, arr[0].lat], zoom: 11 });
  }
  function renderSlots() {
    if (!picked.instId) { slotBox.style.display = 'none'; return; }
    slotBox.style.display = 'block';
    slotBox.innerHTML = '<label>일정 선택</label>';
    const row = el('<div></div>');
    TIME_SLOTS.forEach(s => {
      const chip = el(`<span class="chip ${picked.slot === s ? 'on' : ''}">${s}</span>`);
      chip.onclick = () => { picked.slot = s; renderSlots(); };
      row.appendChild(chip);
    });
    slotBox.appendChild(row);
    confirmBtn.disabled = !(picked.instId && picked.slot);
  }

  $('#btnGeo', ctrl).onclick = () => {
    if (!navigator.geolocation) { toast('이 브라우저는 위치 확인을 지원하지 않아요'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => { origin = { lat: pos.coords.latitude, lng: pos.coords.longitude }; toast('내 위치 기준으로 가까운 순 정렬했어요'); renderList(); },
      () => toast('위치 확인을 허용해 주지 않으셨어요. 지역으로 찾아주세요.')
    );
  };
  $('#selRegion', ctrl).onchange = () => { origin = null; renderList(); };
  confirmBtn.onclick = () => {
    order.institutionId = picked.instId;
    order.slot = picked.slot;
    saveState();
    if (order.mode === 'gift') { finalizeOrder(); go('G-08'); }
    else go('P-01');
  };

  renderList();
  renderSlots();
}

// ===== P: 결제 =====
function renderP01(content) {
  const o = APP.state.order;
  const c = COURSES.find(x => x.id === o.courseId);
  content.appendChild(el(`<p>결제 금액: <strong>${c.priceLabel}</strong></p>`));
  const b1 = el('<button class="primary">결제하기 (데모)</button>');
  b1.onclick = () => { finalizeOrder(); go('P-03'); };
  const b2 = el('<button>자녀에게 결제 요청하기</button>'); b2.onclick = () => go('P-04');
  content.append(b1, b2);
}
function renderP03(content) {
  const latest = APP.state.myClasses[APP.state.myClasses.length - 1];
  content.appendChild(el(`<div class="card">
    <p>결제가 완료됐어요.</p>
    <p>과정: ${latest ? latest.courseName : '-'}</p>
    <p>영수증 번호: R${Date.now().toString().slice(-8)}</p>
  </div>`));
  const b = el('<button class="primary">수업 안내 보기</button>'); b.onclick = () => go('M-02');
  content.appendChild(b);
}

// ===== G: 선물 =====
function renderG01(content) {
  APP.state.giftDraft = APP.state.giftDraft || {};
  const d = APP.state.giftDraft;

  content.appendChild(el('<label>받는 분 이름</label>'));
  const name = el(`<input placeholder="예: 홍길동" value="${d.name || ''}">`);
  content.appendChild(name);
  content.appendChild(el('<label>받는 분 휴대폰 번호</label>'));
  const phone = el(`<input placeholder="010-0000-0000" value="${d.phone || ''}">`);
  content.appendChild(phone);

  content.appendChild(el('<label style="margin-top:14px">선물할 과정</label>'));
  const courseRow = el('<div></div>');
  COURSES.forEach(c => {
    const chip = el(`<span class="chip ${d.courseId === c.id ? 'on' : ''}">${c.name} · ${c.priceLabel}</span>`);
    chip.onclick = () => { d.courseId = c.id; courseRow.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); chip.classList.add('on'); };
    courseRow.appendChild(chip);
  });
  content.appendChild(courseRow);

  content.appendChild(el('<label style="margin-top:14px">응원 메시지</label>'));
  const msg = el(`<textarea placeholder="엄마, 같이 배워봐요!">${d.message || ''}</textarea>`);
  content.appendChild(msg);
  const chk = el(`<label><input type="checkbox" style="width:auto;display:inline-block;margin-right:8px" ${d.notify ? 'checked' : ''}> 진행·수료 소식 받기</label>`);
  content.appendChild(chk);

  const b = el('<button class="primary" style="margin-top:14px">다음</button>');
  b.onclick = () => {
    if (!d.courseId) { toast('선물할 과정을 선택해 주세요'); return; }
    d.name = name.value; d.phone = phone.value; d.message = msg.value; d.notify = $('input', chk).checked;
    saveState();
    go('G-04');
  };
  content.appendChild(b);
}
function renderG04(content) {
  const d = APP.state.giftDraft;
  const c = COURSES.find(x => x.id === d.courseId);
  content.appendChild(el(`<div class="card">
    <p>받는 분: ${d.name} (${d.phone})</p>
    <p>과정: ${c.name} · ${c.priceLabel}</p>
    <p>메시지: ${d.message || '(없음)'}</p>
  </div>`));
  const b = el('<button class="primary">결제하고 카톡으로 보내기 (데모)</button>');
  b.onclick = () => {
    APP.state.gifts.sent.push({ id: 's' + Date.now(), to: d.name, courseName: c.name, status: '수락 대기' });
    APP.state.giftDraft = null;
    saveState();
    toast('카톡으로 선물권을 보냈어요');
    go('G-05');
  };
  content.appendChild(b);
}
function renderG05(content) {
  const sent = APP.state.gifts.sent;
  if (!sent.length) content.appendChild(el('<p>아직 보낸 선물이 없어요.</p>'));
  sent.forEach(g => content.appendChild(el(`<div class="list-item"><span>${g.to} · ${g.courseName}</span><span class="badge">${g.status}</span></div>`)));
}
function renderG06(content) {
  const recv = APP.state.gifts.received;
  if (!recv.length) content.appendChild(el('<p>받은 선물함이 비어있어요.</p>'));
  recv.forEach(g => {
    const item = el(`<div class="list-item"><span>${g.from} 님의 선물</span><span class="badge">${g.status}</span></div>`);
    item.onclick = () => { APP.state.selectedGiftId = g.id; saveState(); go('G-07'); };
    content.appendChild(item);
  });
}
function renderG07(content) {
  const g = APP.state.gifts.received.find(x => x.id === APP.state.selectedGiftId);
  if (!g) { content.appendChild(el('<p>선물을 찾을 수 없어요.</p>')); return; }
  const c = COURSES.find(x => x.id === g.courseId);
  content.appendChild(el(`<div class="card">
    <p>${g.from}님이 보낸 선물이에요.</p>
    <p>과정: ${c ? c.name : ''} · ${g.expiresLabel || ''}</p>
    <p>"${g.message || ''}"</p>
  </div>`));
  if (g.status === '수락완료') {
    content.appendChild(el('<p>이미 수락한 선물이에요. 내 수업에서 확인해 보세요.</p>'));
    const b = el('<button class="primary">내 수업 보기</button>'); b.onclick = () => go('M-01');
    content.appendChild(b);
    return;
  }
  const b1 = el('<button class="primary">지금 수락하기</button>');
  b1.onclick = () => { APP.state.order = { courseId: g.courseId, topics: [], mode: 'gift', giftId: g.id }; saveState(); go('B-04'); };
  const b2 = el('<button>나중에 받기</button>');
  b2.onclick = () => toast('나중에 다시 알려드릴게요 (' + (g.expiresLabel || '') + ')');
  content.append(b1, b2);
}

// ===== M: 수업 =====
function renderM01(content) {
  const list = APP.state.myClasses;
  if (!list.length) {
    content.appendChild(el('<p>신청한 수업이 없어요.</p>'));
    const b = el('<button class="primary">수강 신청하러 가기</button>'); b.onclick = () => go('B-01');
    content.appendChild(b);
    return;
  }
  list.forEach(c => {
    const item = el(`<div class="card">
      <h3>${c.courseName}</h3>
      <p>${c.institutionName} · ${c.slot}</p>
      <p>진행: ${c.completedSessions}/${c.totalSessions}회</p>
    </div>`);
    const b = el('<button class="primary">수업 안내 보기</button>');
    b.onclick = () => { APP.state.activeClassId = c.id; saveState(); go('M-02'); };
    item.appendChild(b);
    content.appendChild(item);
  });
}
function renderM02(content) {
  const c = activeClass();
  if (!c) { content.appendChild(el('<p>안내할 수업이 없어요.</p>')); return; }
  const inst = INSTITUTIONS.find(i => i.name === c.institutionName);
  content.appendChild(el(`<div class="card"><p><strong>${c.courseName}</strong></p><p>${c.institutionName}</p><p>${c.slot}</p></div>`));
  if (inst) {
    const link = el(`<a href="https://www.google.com/maps/search/?api=1&query=${inst.lat},${inst.lng}" target="_blank" rel="noopener"><button type="button"><span class="icon-inline">${icon('pin', { size: 18 })}</span>길찾기</button></a>`);
    content.appendChild(link);
  }
  const b = el('<button class="primary">출석 체크하러 가기</button>');
  b.onclick = () => go('M-03');
  content.appendChild(b);
}
function renderM04(content) {
  const order = APP.state.order;
  const topic = (order && order.topics && order.topics[0]) || '키오스크 주문';
  content.appendChild(el(`<div class="card"><h3>오늘의 실습: ${topic}</h3>
    <ol style="line-height:1.8">
      <li>화면을 한 번 터치해서 깨워요</li>
      <li>메뉴에서 먹고 싶은 것을 골라요</li>
      <li>결제 화면에서 카드를 넣어요</li>
    </ol></div>`));
  const b1 = el('<button>코치 도움 요청 (데모)</button>'); b1.onclick = () => toast('코치님이 천천히 다시 알려드릴게요');
  const b2 = el('<button class="primary">다 했어요</button>'); b2.onclick = () => go('M-05');
  content.append(b1, b2);
}
function renderM05(content) {
  const c = activeClass();
  content.appendChild(el('<div class="card"><label><input type="checkbox" checked style="width:auto;display:inline-block;margin-right:8px">오늘 실습 완료</label></div>'));
  const b = el('<button class="primary">완료하기</button>');
  b.onclick = () => {
    if (c) { c.completedSessions = Math.min(c.totalSessions, c.completedSessions + 1); saveState(); }
    if (c && c.completedSessions >= c.totalSessions) go('R-01');
    else go('M-07');
  };
  content.appendChild(b);
}
function renderM07(content) {
  content.appendChild(el('<div class="card"><p>오늘 배운 내용을 정리했어요.</p><p>키오스크는 "결제" 버튼을 누르기 전에 메뉴를 다시 확인하는 게 중요해요.</p></div>'));
  const b = el('<button class="primary">앱에서 연습하기</button>'); b.onclick = () => go('M-08');
  content.appendChild(b);
}
function renderM08(content) {
  let step = 0;
  const steps = ['화면 터치하기', '메뉴 고르기', '결제 버튼 누르기'];
  const box = el('<div class="card"></div>');
  content.appendChild(box);
  const b = el('<button class="primary">다음 단계</button>');
  content.appendChild(b);
  function draw() {
    box.innerHTML = step < steps.length ? `<p>${step + 1}단계: <strong>${steps[step]}</strong></p>` : '<p>잘 하셨어요! 연습을 마쳤어요.</p>';
    b.textContent = step < steps.length ? '다음 단계' : '학습 도우미에게 물어보기';
  }
  b.onclick = () => { if (step < steps.length) { step++; draw(); } else go('M-09'); };
  draw();
}
function renderM09(content) {
  const box = el('<div class="card" id="qaBox"><p>막히는 부분을 편하게 물어보세요.</p></div>');
  content.appendChild(box);
  const input = el('<input placeholder="예: 결제 버튼이 안 눌려요">');
  content.appendChild(input);
  const b1 = el('<button class="primary">물어보기 (데모 응답)</button>');
  b1.onclick = () => {
    if (!input.value) return;
    box.appendChild(el(`<p><strong>나:</strong> ${input.value}</p>`));
    box.appendChild(el('<p><strong>도우미:</strong> 화면을 손가락으로 2초 정도 꾹 눌러보시고, 안 되면 질문방에 사진을 올려주세요.</p>'));
    input.value = '';
  };
  const b2 = el('<button>질문방으로 넘기기</button>'); b2.onclick = () => go('M-10');
  content.append(b1, b2);
}
function renderM10(content) {
  APP.state.questions.forEach(q => content.appendChild(el(`<div class="list-item"><span>${q.q}</span><span class="badge">${q.a ? '답변완료' : '대기중'}</span></div>`)));
  const input = el('<input placeholder="사진·음성 대신 글로 질문을 남겨보세요">');
  content.appendChild(input);
  const b = el('<button class="primary">질문 남기기</button>');
  b.onclick = () => {
    if (!input.value) return;
    APP.state.questions.push({ q: input.value, a: null });
    saveState();
    pushNotif('질문을 남겼어요. 코치가 곧 답해드려요.');
    render();
  };
  content.appendChild(b);
}

// ===== R: 수료 =====
function renderR01(content) {
  const name = (APP.state.profile && APP.state.profile.name) || '회원';
  content.appendChild(el(`<div class="certificate"><div class="icon">${icon('award')}</div><h2>수료를 축하합니다</h2><p>${name}님, 8회 과정을 모두 마치셨어요.</p></div>`));
  const b = el('<button class="primary">만족도 평가하기</button>'); b.onclick = () => go('R-02');
  content.appendChild(b);
}
function renderR02(content) {
  let score = 0;
  const row = el('<div class="star-row"></div>');
  for (let i = 1; i <= 5; i++) {
    const s = el(`<span class="star">${icon('star', { filled: false })}</span>`);
    s.onclick = () => {
      score = i;
      [...row.children].forEach((c, idx) => { c.classList.toggle('on', idx < i); c.innerHTML = icon('star', { filled: idx < i }); });
    };
    row.appendChild(s);
  }
  content.appendChild(row);
  content.appendChild(el('<textarea placeholder="한 줄 후기를 남겨주세요"></textarea>'));
  const b = el('<button class="primary">제출하기</button>');
  b.onclick = () => { pushNotif('만족도 조사에 참여해 주셔서 감사해요.'); go('R-03'); };
  content.appendChild(b);
}
function renderR03(content) {
  const name = (APP.state.profile && APP.state.profile.name) || '회원';
  content.appendChild(el(`<div class="certificate"><div class="icon">${icon('award')}</div><h2>수료증</h2><p>${name}</p><p>디지털 생활 코칭 과정을 수료하였습니다.</p></div>`));
  const b1 = el('<button>사진첩에 저장 (데모)</button>'); b1.onclick = () => toast('수료증을 저장했어요');
  const b2 = el('<button class="primary">다음 과정 보러가기</button>'); b2.onclick = () => go('B-01');
  const b3 = el('<button>지인에게 소개하기</button>'); b3.onclick = () => go('R-04');
  content.append(b1, b2, b3);
}
function renderR04(content) {
  content.appendChild(el('<p>아래 링크를 지인·자녀에게 공유해 보세요.</p>'));
  const link = location.href.split('#')[0] + '#/A-01';
  content.appendChild(el(`<div class="card">${link}</div>`));
  const b = el('<button class="primary">초대 링크 복사 (데모)</button>');
  b.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {}); toast('링크를 복사했어요'); };
  content.appendChild(b);
  const b2 = el('<button>홈으로</button>'); b2.onclick = () => go('H-01');
  content.appendChild(b2);
}

// ===== Y: 마이페이지 =====
function renderY01(content) {
  const name = (APP.state.profile && APP.state.profile.name) || '회원';
  content.appendChild(el(`<p>${name}님</p>`));
  [['내 신청 내역', 'Y-02'], ['내 기록 보관', 'Y-06'], ['글씨 크기 설정', 'S-01']].forEach(([label, to]) => {
    const b = el(`<button>${label}</button>`); b.onclick = () => go(to);
    content.appendChild(b);
  });
  const logoutBtn = el('<button>로그아웃</button>');
  logoutBtn.onclick = () => logout();
  content.appendChild(logoutBtn);
}
function renderY02(content) {
  const list = APP.state.myClasses;
  if (!list.length) content.appendChild(el('<p>신청 내역이 없어요.</p>'));
  list.forEach(c => {
    const card = el(`<div class="card"><p>${c.courseName} · ${c.slot}</p><p>${c.institutionName}</p></div>`);
    const row = el('<div class="row"></div>');
    const b1 = el('<button>일정 변경</button>'); b1.onclick = () => { APP.state.selectedClassId = c.id; saveState(); go('Y-03'); };
    const b2 = el('<button>취소·환불</button>'); b2.onclick = () => { APP.state.selectedClassId = c.id; APP.state.cancelTargetId = c.id; saveState(); go('Y-04'); };
    row.append(b1, b2);
    card.appendChild(row);
    content.appendChild(card);
  });
}
function renderY03(content) {
  const c = APP.state.myClasses.find(x => x.id === APP.state.selectedClassId);
  if (!c) { content.appendChild(el('<p>선택된 신청이 없어요.</p>')); return; }
  const row = el('<div></div>');
  TIME_SLOTS.forEach(s => {
    const chip = el(`<span class="chip ${c.slot === s ? 'on' : ''}">${s}</span>`);
    chip.onclick = () => { c.slot = s; saveState(); render(); };
    row.appendChild(chip);
  });
  content.appendChild(row);
  const b = el('<button class="primary">변경 완료</button>');
  b.onclick = () => { pushNotif('일정이 변경됐어요.'); go('Y-05'); };
  content.appendChild(b);
}
function renderY06(content) {
  const done = APP.state.myClasses.filter(c => c.completedSessions >= c.totalSessions);
  if (!done.length) content.appendChild(el('<p>아직 모아둔 기록이 없어요.</p>'));
  done.forEach(c => content.appendChild(el(`<div class="list-item"><span>${c.courseName} 수료증</span><span class="badge">완료</span></div>`)));
}

// ===== S: 상시 기능 =====
function renderS03(content) {
  const list = APP.state.notifications;
  if (!list.length) content.appendChild(el('<p>새 알림이 없어요.</p>'));
  list.forEach(n => content.appendChild(el(`<div class="list-item"><span>${n.text}</span><span class="badge">${n.time}</span></div>`)));
  if (list.some(n => !n.read)) {
    list.forEach(n => { n.read = true; });
    saveState();
  }
}

// ===== 부팅 =====
// 로그인 상태에 따른 초기 화면 전환은 js/auth.js의 onAuthStateChanged가 담당합니다.
// 파이어베이스 스크립트가 로드되지 않았을 때만 이 fallback이 로컬 상태로 부팅합니다.
function boot() {
  applyFontScale();
  CURRENT = APP.state.profile ? 'H-01' : 'A-01';
  render();
}
document.addEventListener('DOMContentLoaded', () => {
  if (typeof firebase === 'undefined') boot();
});
