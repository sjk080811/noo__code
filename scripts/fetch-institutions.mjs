// 공공데이터포털(data.go.kr) 표준데이터를 받아서 js/data.generated.js 로 저장하는 스크립트.
// 브라우저가 아니라 "내 컴퓨터에서 node로 직접 실행"하는 용도라, 서비스키가 외부에 노출되지 않습니다.
//
// 사용법: scripts/fetch-institutions.md 참고 후
//   node scripts/fetch-institutions.mjs

import { writeFile } from 'node:fs/promises';

// 1) data.go.kr에서 승인받은 "일반 인증키(Decoding)"로 교체하세요.
const SERVICE_KEY = 'YOUR_DATA_GO_KR_SERVICE_KEY';

// 2) 활용신청 상세 페이지에 안내된 실제 요청 URL로 교체하세요.
//    (데이터셋마다 다릅니다. 아래는 표준데이터 공통 패턴 예시입니다.)
const ENDPOINT = 'https://api.data.go.kr/openapi/tn_pubr_public_cmmn_facility_api';

const TYPE_MAP = {
  '주민센터': '주민센터',
  '행정복지센터': '주민센터',
  '노인복지관': '노인복지관'
};

async function fetchPage(pageNo) {
  const url = `${ENDPOINT}?serviceKey=${SERVICE_KEY}&pageNo=${pageNo}&numOfRows=100&type=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
  return res.json();
}

function mapRow(row, idx) {
  // 데이터셋 응답 필드명이 다를 수 있어요. 실제 응답을 콘솔에 찍어보고 필드명을 맞춰주세요.
  const name = row.fcltyNm || row.facilityName || row.bizPlcNm || `기관${idx}`;
  const lat = parseFloat(row.latitude || row.lat || row.ycrdnt);
  const lng = parseFloat(row.longitude || row.lng || row.xcrdnt);
  if (!lat || !lng) return null;
  return {
    id: 'I' + idx,
    name,
    type: TYPE_MAP[row.fcltyTy] || '주민센터',
    city: row.ctpvNm || '',
    region: row.sggNm || '',
    addr: row.rdnmadr || row.lnmadr || '',
    lat, lng,
    tel: row.telno || ''
  };
}

async function main() {
  if (SERVICE_KEY.startsWith('YOUR_')) {
    console.error('SERVICE_KEY를 먼저 data.go.kr에서 발급받은 값으로 바꿔주세요.');
    process.exit(1);
  }
  const all = [];
  let page = 1;
  while (true) {
    const data = await fetchPage(page);
    const rows = data?.response?.body?.items ?? data?.items ?? [];
    if (!rows.length) break;
    rows.forEach((row, i) => {
      const m = mapRow(row, all.length + i + 1);
      if (m) all.push(m);
    });
    if (rows.length < 100) break;
    page++;
  }
  const out = `// 자동 생성됨 (${new Date().toISOString()}) — scripts/fetch-institutions.mjs\nexport const INSTITUTIONS_REAL = ${JSON.stringify(all, null, 2)};\n`;
  await writeFile(new URL('../js/data.generated.js', import.meta.url), out, 'utf8');
  console.log(`${all.length}건 저장 완료 → js/data.generated.js`);
}

main().catch(err => { console.error(err); process.exit(1); });
