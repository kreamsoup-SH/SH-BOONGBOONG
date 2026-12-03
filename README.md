# SH-BOONGBOONG · 원형 헤드램프 차량 정리

취향(원형 헤드램프)에 맞는 차량 후보를 사진과 함께 정리하는 저장소.

**사이트:** https://kreamsoup-sh.github.io/SH-BOONGBOONG/

## 구성

| 경로 | 내용 |
| --- | --- |
| `data/cars.json` | 차량 목록 데이터 (요약, 그룹, 차량, 메모, 출처) |
| `index.html` | 카드형 목록 페이지 |
| `assets/` | 스타일과 스크립트 |
| `images/` | 직접 넣는 차량 사진 (선택) |

## 차량 추가·수정

`data/cars.json` 의 `cars` 배열에 항목을 추가하면 사이트에 바로 반영됨.

```json
{
  "group": "import",
  "name": "차량 이름",
  "years": "2020~",
  "lamp": "원형",
  "status": "현행",
  "wiki": "English_Wikipedia_문서_제목",
  "image": "images/파일명.jpg",
  "link": "https://참고-링크",
  "note": "추가 메모"
}
```

- `group`: `domestic-current`, `domestic-discontinued`, `import` 중 하나 (새 그룹은 `groups` 에 추가)
- `status`: `현행` 또는 `단종` (상단 필터에 쓰임)
- 사진 우선순위: `image` (직접 지정) > `wiki` (위키백과 대표 이미지) > 사진 검색 링크
- 위키백과 사진은 해당 문서의 대표 이미지라 세대가 다를 수 있음. 정확한 사진이 필요하면 `images/` 에 넣고 `image` 로 지정

## 현재 목록 요약

- 국산 현행: 캐스퍼, 캐스퍼 일렉트릭
- 국산 단종: 오피러스, 마티즈 (1·2세대), 코란도 (2세대), 칼리스타
- 수입: MINI, 포르쉐 911, 랭글러, G클래스, 디펜더, 브롱코, 피아트 500, 짐니, 벤츠 W211·W210·W220, 재규어 XJ, 비틀, 혼다 e

## 메모

- 단종 모델 연식은 대략적인 값이라 세대 구분이 조금 다를 수 있음
- 수입차 국내 판매 여부와 트림은 시점마다 바뀌므로 구매 시 딜러 확인 필요
