# 실제 공공데이터로 교체하기

지금 `js/data.js`의 `INSTITUTIONS`는 서울 25개 구 + 6대 광역시의 **대표 좌표 샘플**입니다.
실제 주민센터·노인복지관 데이터로 바꾸고 싶다면 아래 순서대로 하세요. (전부 **내 컴퓨터에서 한 번 실행**하는
방식이라 서비스키가 외부에 노출되지 않고, 깃허브 페이지는 그 결과(JSON)만 받아서 보여줍니다.)

## 1. 공공데이터포털에서 서비스키 발급받기

1. https://www.data.go.kr 가입 후 로그인
2. 아래 중 필요한 데이터셋 검색 → "활용신청"
   - 행정안전부 전국 행정복지센터(주민센터) 표준데이터
   - 보건복지부 노인복지시설 현황 / 전국사회복지시설표준데이터
3. 승인 후 **일반 인증키(Encoding/Decoding)** 를 복사해둡니다. (바로 승인되는 경우가 많아요)
4. 활용신청이 승인된 "상세설명" 페이지에서 **실제 요청 URL과 파라미터**를 확인하세요.
   데이터셋마다 엔드포인트가 다르기 때문에, 아래 스크립트의 `ENDPOINT`/`SERVICE_KEY`를
   그 페이지에 나온 값으로 바꿔야 합니다.

## 2. 스크립트 실행

Node.js가 설치되어 있으면 (이 프로젝트 터미널에서):

```
node scripts/fetch-institutions.mjs
```

실행 전에 `scripts/fetch-institutions.mjs` 상단의 `SERVICE_KEY`와 `ENDPOINT`를
1번에서 확인한 값으로 바꿔주세요. 실행하면 `js/data.generated.js` 파일이 생깁니다.

## 3. 반영하기

생성된 파일 내용을 확인해보고 문제없으면, `js/data.js`의 `INSTITUTIONS = buildInstitutions();` 줄을
`js/data.generated.js`에서 내보낸 실제 데이터로 바꿔치기 하세요. (배열 구조는 동일하게
`{ id, name, type, city, region, addr, lat, lng, tel }` 형태를 맞추면 코드 수정 없이 그대로 동작합니다.)

그 다음 평소처럼 `git add`, `commit`, `push` 하면 깃허브 페이지에 실제 데이터가 반영돼요.
