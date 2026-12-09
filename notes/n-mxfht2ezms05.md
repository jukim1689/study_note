---
title: 논문 내용 처음부터 정리
category: Flow Matching/Flow Matching Based Wireless Video Transmission With Late Information Integration
tags: []
status: 정리중
source: 
created: 2026-12-09T02:12:09.467Z
updated: 2026-12-09T02:19:42.092Z
---

# 1. Introduction

---

**1.1 연구 배경: 실시간 무선 비디오 전송**
- **목표:** 정해진 재생 시간(playback time) 안에 비디오를 정확하게 복원하는 것.
- **채널 문제:** 무선 채널의 노이즈와 페이딩에 의해 수신 신호가 손상됨.
- **송신과 복원이 동시에 진행됨:** 연속 스트리밍에서는 송신기가 새 프레임 데이터를 보내는 동안 수신기는 이미 받은 신호로 프레임을 복원함. 두 과정이 시간상 겹친다는 점이 이 논문 문제 설정의 출발점.
