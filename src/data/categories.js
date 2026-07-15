// 서울 7종 데이터 레지스트리
// file 경로는 public/data/서울/ 기준이며, 원본 JSON은 표시 용도로만 사용한다.
export const categories = [
  {
    id: 'tourist',
    contentTypeId: '12',
    label: '관광지',
    shortLabel: '명소',
    file: '/data/서울/서울_관광지.json',
    description: '궁궐, 공원, 전망대 등 서울을 대표하는 명소',
  },
  {
    id: 'leports',
    contentTypeId: '28',
    label: '레포츠',
    shortLabel: '레포츠',
    file: '/data/서울/서울_레포츠.json',
    description: '도심에서 즐기는 스포츠와 체험 활동',
  },
  {
    id: 'culture',
    contentTypeId: '14',
    label: '문화시설',
    shortLabel: '문화',
    file: '/data/서울/서울_문화시설.json',
    description: '박물관, 미술관, 공연장 등 문화 공간',
  },
  {
    id: 'shopping',
    contentTypeId: '38',
    label: '쇼핑',
    shortLabel: '쇼핑',
    file: '/data/서울/서울_쇼핑.json',
    description: '전통시장부터 쇼핑 거리까지 다양한 쇼핑 정보',
  },
  {
    id: 'stay',
    contentTypeId: '32',
    label: '숙박',
    shortLabel: '숙박',
    file: '/data/서울/서울_숙박.json',
    description: '호텔, 게스트하우스 등 서울의 숙박 시설',
  },
  {
    id: 'course',
    contentTypeId: '25',
    label: '여행코스',
    shortLabel: '코스',
    file: '/data/서울/서울_여행코스.json',
    description: '테마별로 이어지는 서울 여행 동선',
  },
  {
    id: 'festival',
    contentTypeId: '15',
    label: '축제공연행사',
    shortLabel: '축제',
    file: '/data/서울/서울_축제공연행사.json',
    description: '서울 곳곳에서 열리는 축제와 공연 행사',
  },
]

export function getCategory(catId) {
  return categories.find((category) => category.id === catId) || null
}
