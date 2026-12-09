---
title: 논문 1. introduction ~ 2. related works
category: Flow Matching/Flow Matching Based Wireless Video Transmission With Late Information Integration
tags: []
status: 완료
source: 
created: 2026-12-09T02:12:09.467Z
updated: 2026-12-09T04:51:10.348Z
---

# 1. Introduction 정리

**논문:** *Flow-matching Based Wireless Video Transmission With Late-information Integration* (Fu, Xiao, Skoglund, 김동인)

---


## 1.1 연구 배경: 실시간 무선 비디오 전송

- **목표:** 정해진 재생 시간(playback time) 안에 비디오를 정확하게 복원하는 것. 
- **채널 문제:** 무선 채널의 노이즈와 페이딩 때문에 수신 신호가 손상됨.
- **송신과 복원이 동시에 진행됨:** 연속 스트리밍에서는 송신기가 새 프레임 데이터를 보내는 동안 수신기는 이미 받은 신호로 프레임을 복원. 두 과정이 시간상 겹친다는 점이 이 논문 문제 설정의 출발점.


## 1.2 생성형 AI 수신기와 Flow Matching

- 생성형 AI 기반 수신기는 노이즈가 섞인 무선 관측값에서 시각적 디테일을 되살리는 방법으로 쓰여 왔다.
- **Flow matching**은 velocity field를 학습해서 노이즈 섞인 표현을 깨끗한 콘텐츠로 점진적으로 옮긴다.
- **비디오에 적용하면:**
  - 연속 프레임 사이에 공유되는 정보도 함께 활용한다 (Wan 모델).
  - **Causal generation**에서는 앞서 복원한 프레임이 현재 프레임의 context가 된다 [8] (Self-forcing).
  - 따라서 flow matching 기반 비디오 수신기는 **① 현재 수신 관측값**과 **② 이전 프레임의 cached feature(KV cache 등)** 를 함께 써서 현재 프레임을 복원한다.


## 1.3 핵심 개념: 두 개의 시간 축 (Fig. 1)

cached feature를 써서 복원할 때는 시간 좌표가 두 개 생긴다.

| 시간 축 | 기호 | 의미 |
|---|---|---|
| **Video time** | k | 연속된 video unit의 순서 인덱스 |
| **Flow time** | τ | 한 unit 안에서 복원이 얼마나 진행됐는지. 수신 관측값 위치 τ\*에서 시작해 τ = 1(복원 완료)까지 |

- **Video unit:** 함께 인코딩·복원되는 하나 이상의 연속 프레임 묶음.
- 정리하면 **video time은 "몇 번째 묶음인가"**, **flow time은 "그 묶음을 얼마나 깨끗하게 만들었는가"** 를 나타낸다.


## 1.4 문제 정의: Late data

1. **지연이 생기는 원인:** 큐잉이나 전송 스케줄링 때문에 어떤 video unit의 데이터 도착이 늦어질 수 있다.
2. **결과:** 완전한 관측값이 해당 unit의 **재생 deadline이 지난 뒤** 도착할 수 있고, 이때 수신기는 이미 다음 unit을 복원하고 있다.
3. **그래도 쓸모가 있음 (Fig. 2):** 자기 프레임에는 늦었더라도, 이후 unit 복원을 개선하는 데 쓸 수 있으므로 cache해 둔다.
4. **딜레마:** 현재 복원 상태는 **예전(부정확한) 프레임 추정치**를 바탕으로 계산된 것이다. 갱신된 cached feature를 반영하려면 다음을 결정해야 한다.
   - 현재 상태를 **그대로 유지할지**
   - flow의 **일부를 다시 계산할지**
   - 이 결정을 내리면서도 **재생 전에 복원을 끝낼 시간이 남아 있어야** 한다.


![스크린샷 2026-12-09 132024|80%](images/20261209-132059-kup7.png)


**Fig. 2 요약:**
- (a) 인코딩된 비디오가 노이즈, 페이딩, 지연, 손실이 있는 물리 채널을 지나고, 일부 데이터는 늦게 도착한다.
- (b) 자기 deadline을 놓친 관측값으로 **이전 context를 repair**하고, 아직 재생되지 않은 현재 unit의 flow를 guide한다. **이미 재생된 프레임은 고치지 않는다.**


## 1.5 제안 방법: Video LTT (Video Land-Then-Transport)

저자들의 이전 이미지 전송 연구인 **Image LTT**를 비디오로 확장한 방법이다.

**기본 복원 구조:**
1. **Land:** 수신 표현을 채널 노이즈 수준에 맞는 flow 위치(τ\*)에 착지시킨다.
2. **Transport:** 이전 video unit의 cached feature를 조건으로 써서 깨끗한 비디오 쪽으로 이동시킨다.

**Late observation이 도착했을 때:**
- 이전 video unit의 **cached feature와 decoder state를 갱신**한다 (video time 상의 repair).
- 갱신된 feature를 현재 unit 복원의 context로 사용한다.
- 수신기가 고를 수 있는 동작은 두 가지이다.
  - **Continuation:** 현재 복원 상태에서 그대로 이어서 진행
  - **Flow replay:** 저장해 둔 **이전 상태(checkpoint)로 되돌아가** 수정된 context로 이후 flow step을 다시 계산
- **선택 기준:** cached state repair 비용과 현재 unit 복원 비용을 합친 값이 **① 재생 deadline**과 **② 추가 처리 시간 한도**를 만족하는지.


## 1.6 주요 기여 (Contributions)

**① Video time과 flow time을 조율하는 무선 비디오 전송 프레임워크**
- 저자들은 flow matching 기반 무선 비디오 수신기에서 late information을 반영하려고 두 시간 축을 조율한 **첫 연구**라고 주장한다.
- 채널에 맞춰 보정한 flow 복원과 이전 unit의 cached feature를 결합한다.
- **전송 complex symbol 수 제한**과 **추가 수신 처리 시간 제한** 아래에서 전송과 재생을 함께 다루는 문제를 정식화한다.

**② Cached state repair와 flow replay를 통한 late information 반영**
- 의존 관계에 있는 cached state를 video 순서대로 repair한다.
- 갱신된 feature를 **continuation / partial replay / full restart** 중 하나로 진행 중인 flow에 반영한다.
- 비용을 따져 실행 가능한 correction을 골라, late observation을 재생 전에 허용 처리 시간 안에서 활용한다.

**③ Replay 선택과 적시 수정(timely correction)에 대한 이론**
- cached feature 갱신이 일으키는 **trajectory discrepancy의 상한(bound)**을 유도하고, replay가 이 상한을 어떻게 줄이는지 보인다.
- 이 결과를 근거로 **"실행 가능한 가장 이른 checkpoint를 선택"**하는 규칙을 정당화한다.
- 패킷 완료 통계와 repair·복원 비용을 결합해 **timely correction 확률**을 분석한다.

**④ 실험 검증**
- AWGN과 Rayleigh fading 채널에서 **같은 전송 symbol 수로 더 좋은 perceptual 품질**을 보인다.
- 이론 분석을 검증하고, late information을 반영했을 때의 품질 이득을 보인다.


## 1.7 논문 구성

| Section | 내용 |
|---|---|
| II | Related Work |
| III | System Model |
| IV | Receiver 설계 |
| V | 이론 분석 |
| VI | 실험 |
| VII | 결론 |
| Appendix | 상세 증명 |

---

## 💡 Introduction 핵심 한 줄 요약

> **"늦게 도착해서 자기 프레임에는 못 쓴 데이터를 버리지 말고, 과거 context(KV cache)를 고치는 데 써서 아직 재생되지 않은 현재 프레임 복원을 개선하자. 대신 deadline과 연산 예산 안에서 flow를 어디서부터 다시 계산할지(continuation vs. replay) 잘 골라야 한다."**

기존 생성형 무선 비디오 연구(WVSC-D, AdaGenCom 등)가 "받은 관측값으로 잘 복원하기"에 집중했다면, 이 논문은 **"복원이 이미 진행 중일 때 뒤늦게 들어온 정보를 어떻게 반영하느냐"**라는 **시간 조율 문제**를 새로 제기했다는 점이 차별점이다.

---

<br>

# 2. Related Work 정리

Related Work는 **A. 생성형 무선 영상 전송**, **B. Causal 비디오 생성**, **C. Deadline을 고려한 수신**의 세 갈래로 구성된다. 각 갈래는 Video LTT의 한 축에 대응한다.

| 갈래 | Video LTT에서 대응하는 부분 |
|---|---|
| A. Generative Wireless Visual Transmission | **무엇으로** 복원하나 (생성형 수신기, LTT) |
| B. Causal Video Generation | **어떻게** 이전 unit을 활용하나 (KV cache, flow time) |
| C. Deadline-Aware Reception | **언제까지** 고칠 수 있나 (재생 deadline, 처리 시간) |

---

## 2.1 Generative Wireless Visual Transmission

### (1) 학습 기반 통신: DeepJSCC 계열

| 연구 | 핵심 |
|---|---|
| **DeepJSCC [10]** | 이미지를 채널 심볼로 직접 매핑하는 방식을 학습 (JSCC의 출발점) |
| DeepJSCC-f [11] | Feedback 활용 |
| Bandwidth-agile [12] | 대역폭 변화에 적응 |
| Attention 기반 [13] | SNR 변화에 적응 |

### (2) 비디오 JSCC: 시간 의존성 활용

- **DeepWiVe [1], DVST [2], MDVSC [14]**는 프레임 간 시간 의존성(temporal dependence)을 이용해 코딩 효율을 높인다.
- 이 중 **DeepWiVe는 Section VI 실험에서 baseline**으로 쓰인다.

### (3) 생성형 수신기: 시각적 prior를 복원에 반영

**이미지 전송:**

| 연구 | 방식 |
|---|---|
| Generative JSCC [3] | 사전학습된 이미지 prior 사용 |
| CDDM [15] | Diffusion으로 채널 노이즈 제거 |
| DiffJSCC [16], SGD-JSCC [17] | 복원된 feature로 생성 과정을 guide |

**Flow 기반 디코딩 (이 논문과 가장 가까운 계열):**

| 연구 | 방식 |
|---|---|
| **Image LTT [9]** | 채널 노이즈 수준에 맞는 위치에서 flow 시작 (Video LTT의 직접적인 기반) |
| Realization-coupled bridge FM [18] | 채널이 만든 상태에서 출발하는 transport를 학습 |
| DriftDecode [5] | 효율적인 디테일 복원으로 inference 비용 절감 |

**비디오 전송:**

| 연구 | 방식 |
|---|---|
| **WVSC-D [4]** | 생성 모델로 multi-frame 보상 (**실험 baseline**) |
| Goal-oriented [19] | Keyframe 복원 + 보간(interpolation) |
| AdaGenCom [20] | 채널에 적응하는 긴 비디오 생성 |

### 이 논문과의 차이

> 기존 방법들은 **받은 관측값으로 복원하는 것**에 집중했다. Video LTT는 여기에 더해 **이후 unit의 복원이 이미 시작된 뒤에 도착한 관측값**까지 다룬다.

---


## 2.2 Causal Video Generation

복원 진행 상황을 표현하고 이전 unit의 feature를 재사용하는 메커니즘을 제공하는 생성 모델 연구들이다.

| 연구 | 핵심 | Video LTT에서의 역할 |
|---|---|---|
| **Flow Matching [6]** | 노이즈에서 데이터로 가는 연속 transport | Flow time τ의 이론적 기반 |
| **Rectified Flow [21]** | 직선 경로 transport | 실제로 쓰는 경로 (α(τ)=τ, β(τ)=1−τ) |
| **Wan [7]** | Flow 기반 비디오 생성 모델 | **실험 backbone** (Wan2.1 1.3B, frozen) |
| **Diffusion Forcing [22]** | 시퀀스 위치마다 서로 다른 denoising 상태 허용 | 이전 unit 토큰은 τ=1, 현재 unit은 τ로 따로 지정하는 근거 |
| **Self-Forcing [8]** | Causal KV cache로 autoregressive 생성 | 이전 unit의 KV feature를 cache해 재사용하는 구조 |

### 이 논문과의 차이

> Video LTT는 이 메커니즘들을 바탕으로, **cached feature 갱신(video time)**과 **flow 궤적 위의 continuation/replay(flow time)**를 조율한다. 기존 causal 생성 모델은 cache가 **나중에 수정되는** 상황을 고려하지 않는다.

---


## 2.3 Deadline-Aware Reception

수신 deadline에 따라 어떤 정보가 아직 재생되지 않은 비디오를 개선할 수 있는지가 정해진다.

| 연구 | 핵심 |
|---|---|
| **Late retransmission [23]** (Rhee, 1998) | 늦게 재전송된 데이터로 **reference frame**을 개선 (전통 코덱에서 late data를 쓰는 아이디어) |
| **RD-optimized streaming [24]** (Chou & Miao) | 패킷 의존성, deadline, 전달 통계를 고려한 rate-distortion 최적화 |
| Latency-aware generative SemCom [25] | 생성형 semantic 통신에서 전송·복원 지연을 고려한 전송 및 전력 할당 |
| Computation-efficient transceivers [26][27] | Semantic/task-oriented 송수신기의 연산 요구량 절감 |

### 이 논문과의 차이

> Video LTT는 **late data가 도착한 뒤 수신기 쪽 correction**에 집중한다.
> - 남은 재생 시간과 허용된 추가 처리 시간 안에서 **cached state 갱신 + flow replay를 함께 선택**한다.
> - **Timely correction 확률**을 분석한다.

---

## 💡 Related Work 핵심 요약

> Video LTT는 세 분야의 교집합에 있다.
> - **생성형 JSCC** (특히 Image LTT)에서 → 채널 보정 flow 복원
> - **Causal 비디오 생성** (Self-Forcing, Diffusion Forcing)에서 → KV cache와 토큰별 flow 좌표
> - **Deadline-aware 스트리밍** (late retransmission, RD streaming)에서 → late data 활용과 deadline 제약
>
> 각 분야는 따로 연구되어 왔지만, **"생성형 수신기가 복원 중일 때 late data로 cache를 고치고 flow를 어디서부터 다시 계산할지"**를 다룬 연구는 없었다는 것이 저자들의 포지셔닝이다.

**참고 (실험과 연결):** Related Work에 나온 연구 중 **DeepWiVe [1]**, **WVSC-D [4]**가 baseline으로, **Wan [7]**이 backbone으로 실험에 쓰인다. 나머지 baseline인 H.265 [29]는 Related Work가 아니라 실험 섹션에서 소개된다.
