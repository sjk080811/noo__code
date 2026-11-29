// Mapbox 공개 토큰 (.env의 MAP_BOX_KEY 값을 반영함)
// 깃허브 페이지는 정적 사이트라 .env를 읽을 수 없어서, 배포되는 이 파일에 직접 넣습니다.
// Mapbox public token(pk.)은 원래 프론트엔드에 노출되는 용도지만,
// mapbox.com 계정 > Tokens 에서 이 토큰에 "URL restriction"으로
// 배포할 깃허브 페이지 주소(예: https://아이디.github.io/*)를 등록해두면 더 안전해요.
const MAPBOX_TOKEN = 'pk.eyJ1IjoiYmV0b21hdG8iLCJhIjoiY214MXhnZW1pMG90cDJ6czl4YWpjc2M0dSJ9.m94zPYIjXmkab6z5CMR4xA';
