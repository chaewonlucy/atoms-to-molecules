# Chae's Math & Science | 채쌤의 수학·과학

영어권에 사는 한국 어린이와 청소년이 과학과 기하를 영어와 한국어로 함께 배우는 웹앱이에요.
로그인, 서버, 광고, 개인정보 수집이 없어요. 학습 기록은 쓰는 기기에만 저장돼요.

## 내 컴퓨터에서 열기

1. [Node.js](https://nodejs.org) 22 이상을 설치해요.
2. 이 폴더에서 아래 명령을 차례로 실행해요.

```
npm install
npm run dev
```

3. 화면에 나온 주소(보통 http://localhost:5173)를 브라우저에서 열어요.

## 인터넷에 올리기 (Vercel)

가장 쉬운 방법은 GitHub를 거치는 거예요.

1. GitHub에 새 저장소를 만들고 이 폴더를 올려요. `node_modules`와 `dist`는 올리지 않아도 돼요.
2. https://vercel.com 에 GitHub 계정으로 로그인해요.
3. **Add New → Project**를 누르고 저장소를 골라요.
4. 설정은 `vercel.json`에 있으니 바꾸지 말고 **Deploy**를 눌러요.
5. 잠시 뒤에 나오는 주소를 아이패드나 휴대폰에서 열면 돼요.

그다음부터는 GitHub에 새 내용을 올릴 때마다 앱도 저절로 바뀌어요.

GitHub 없이 하려면 이 폴더에서 `npx vercel`을 실행하고 안내를 따라 하면 돼요.

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 버튼, 안내 문구 | `src/locales/en/ui.json`, `src/locales/ko/ui.json` |
| 원소 이름과 쓰임 | `src/locales/*/elements.json` |
| 원소 종류별 공통 특징 | `src/locales/*/groups.json`, 이름의 한자는 `src/data/groups.json` |
| 불꽃색, 분류 같은 사실 | `src/data/elements.json` |
| 중성자 수 (가장 흔한 동위 원소의 질량수) | `src/data/isotopes.json` |
| 원자 구조, 단계 설명 | `atom.*`, `shell.*`, `join.*`, `lv.*` (`src/locales/*/ui.json`) |
| 분자 이름과 설명 | `src/locales/*/molecules.json` |
| 안전 표시, 분자식 | `src/data/molecules.json` |
| 단어, 문장, 낱말의 비밀 | `src/locales/*/korean.json`, `src/data/korean.json` |
| 한자어 가족 | 글자 묶음과 단어는 `src/data/hanja.json`, 뜻은 `src/locales/en/hanja.json`과 `src/locales/ko/hanja.json` |
| 만든 사람 소개 | `teacher.*` (`src/locales/*/ui.json`), 인스타그램 주소는 `src/screens/Teacher.tsx` |
| 기하 | `content/geometry/*.json`을 고친 뒤 `npm run import:geometry` |

영어와 한국어는 항상 함께 고쳐 주세요. 한쪽이 빠지면 테스트가 알려 줘요.

## 검사하기

```
npm test
```

원소 118개, 분자 64개, 번호 중복, 분자식과 3D 모형의 원자 개수, 분자 모양, 빠진 문구, 퀴즈 문제를 검사해요.

## 자료

- 원소 수치: Python 패키지 `mendeleev`. 전기음성도는 자료마다 값이 다른 71번 이후 원소와 테크네튬에는 넣지 않았어요.
- 동위 원소: `mendeleev`의 자연 존재 비율. 전자 껍질은 전자 배치에서, 분자의 단계 이유는 3D 모형의 원자와 결합에서 자동으로 세요.
- 3D 모형: 작은 분자는 측정된 결합 길이와 각도, 나머지는 RDKit 계산(`scripts/build_structures.py`), C60은 코드로 생성. `npm run fetch:pubchem`으로 PubChem 자료를 받을 수 있지만 지금은 쓰지 않아요.
- 불꽃색: 두 자료(Wikipedia Flame test, webmineral.com)의 내용이 같은 원소만 넣었어요.
- 한자: libhangul 한자어 목록과 Unicode Unihan으로 확인했어요.
- 글꼴: Pretendard (SIL OFL 1.1). 3D: 3Dmol.js (BSD-3-Clause).
