# 공부 노트

Claude와 공부한 내용을 마크다운 노트로 정리하는 개인 사이트입니다. GitHub Pages로 배포됩니다.

## 구조

```
index.html                    사이트 (보기·검색·편집·수식 가이드)
notes/*.md                    노트 하나 = 파일 하나 (맨 위에 --- 머리말)
scripts/build.mjs             notes/*.md → _site/notes.json 생성
.github/workflows/pages.yml   main에 푸시하면 빌드 후 Pages에 배포
```

## 처음 설정

1. GitHub에서 **공개(Public)** 저장소를 새로 만듭니다. 예: `study-notes`
2. 이 폴더의 파일을 모두 올립니다. `.github` 폴더도 꼭 포함해야 합니다.
3. 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
4. **Actions** 탭에서 배포가 끝나면 `https://<사용자이름>.github.io/study-notes/`로 접속합니다.
5. 사이트에서 노트를 편집하려면 토큰을 만듭니다.
   GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
   - Repository access: **Only select repositories**에서 이 저장소만 선택
   - Permissions: **Contents → Read and write**
6. 사이트의 **GitHub 연결** 버튼을 누르고 토큰을 붙여 넣습니다. 사용자 이름과 저장소 이름은 주소에서 자동으로 채워집니다.

## 노트 파일 형식

```markdown
---
title: Flow Matching의 학습 목표
category: 머신러닝/생성모델
tags: [flow-matching, ODE]
status: 정리중        # 정리중 | 복습필요 | 이해함
source: Claude 대화 (2026-12-08)
created: 2026-12-08T11:30:00Z
updated: 2026-12-08T11:30:00Z
---

본문 (마크다운, $수식$, [[다른 노트 제목]])
```

파일은 `notes` 폴더 바로 아래에 둡니다. 하위 폴더는 읽지 않습니다. 사이트 밖에서 파일을 직접 추가하거나 수정해도 되고, 파일 이름이 노트 주소가 됩니다.

## 참고

- 노트는 공개 저장소에 저장되므로 누구나 볼 수 있습니다. 개인 정보나 연구실 내부 자료는 넣지 마세요.
- 토큰은 그 브라우저의 localStorage에만 저장됩니다. 공용 컴퓨터에서는 다 쓰고 **연결 해제**를 눌러 주세요.
