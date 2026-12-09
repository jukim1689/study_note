---
title: 논문 3. System model and video LTT formulation
category: Flow Matching/Flow Matching Based Wireless Video Transmission With Late Information Integration
tags: []
status: 정리중
source: 
created: 2026-12-09T04:50:20.110Z
updated: 2026-12-09T05:12:56.559Z
---

# 3. System Model and Video LTT Formulation 정리

## 3.0 섹션 구성

Section III은 Video LTT의 처리 과정 전체(causal 비디오 인코딩 → 무선 전송 → 이전 unit의 cached feature를 조건으로 하는 flow 복원)를 수식으로 정의한다. 섹션은 A~E 다섯 부분으로 구성된다.

| 소절 | 내용 |
|---|---|
| A | Causal 비디오 인코딩 |
| B | 전송 payload와 채널 관측 모델 |
| C | 채널 보정 Landing과 조건부 Transport |
| D | Video time과 flow time에 걸친 causal memory |
| E | 패킷 타이밍, 재생 제약, 최적화 문제 |

---


## 3.1 (A) Causal Video Encoding

### Video unit 정의
- 시각 $n\Delta$에 높이 $H$, 너비 $W$인 RGB 프레임 $I_n$을 촬영한다. ($n$: 프레임 인덱스, $\Delta$: 프레임 간격)
- Video unit $V_k$는 함께 인코딩·복원되는 연속 프레임 $q_k$개의 묶음이다.

$$V_k = (I_{m_k}, \dots, I_{m_k+q_k-1}), \quad m_{k+1} = m_k + q_k \tag{1}$$

- $m_k$: unit $k$의 첫 프레임 인덱스
- $q_k = 1$이면 단일 프레임 unit, $q_k > 1$이면 여러 프레임 unit

### Causal 인코더

$$(X_k, \xi^E_k) = E_\phi(V_k, \xi^E_{k-1}), \quad X_k \in \mathbb{R}^{d_k} \tag{2}$$

- 인코더 $E_\phi$는 현재 unit $V_k$와 **이전 인코더 상태 $\xi^E_{k-1}$**를 받아 latent $X_k$와 갱신된 상태 $\xi^E_k$를 낸다.
- 인코더 상태가 이전 unit 정보를 담고 있으므로 **causal**하다 (미래 unit은 보지 않음).
- $d_k$는 complex 심볼로 매핑하기 위해 **짝수**로 정한다.
- **정규화:** 실수 좌표당 평균 전력이 1이 되도록 맞춘다. $\mathbb{E}\|X_k\|^2/d_k = 1$

---


## 3.2 (B) Transmitted Payload and Channel Observation

### 그룹 분할과 심볼 매핑
- $X_k$를 서로 겹치지 않는 $M_k$개 그룹 $X_{k,p} \in \mathbb{R}^{d_{k,p}}$로 나눈다. ($\sum_p d_{k,p} = d_k$)
- 실수 좌표 두 개를 묶어 complex 심볼 하나를 만든다.

$$S_{k,p,\ell} = \sqrt{\frac{P_{tx}}{2}}\left(X_{k,p,2\ell-1} + iX_{k,p,2\ell}\right) \tag{3}$$

- $P_{tx}$: payload 심볼의 평균 전력
- **각 그룹은 하나의 burst로 한 번만 전송**된다 → 그룹 단위로 지연·손실이 생기는 구조이며, 이후 E절의 패킷 모델과 연결된다.

### 채널 모델

$$Y^{ch}_{k,p,\ell} = h_k S_{k,p,\ell} + N_{k,p,\ell}, \quad N_{k,p,\ell} \sim \mathcal{CN}(0, N_0) \tag{4}$$

| 채널 | $h_k$ |
|---|---|
| AWGN | $h_k = 1$ |
| Block Rayleigh fading | $h_k \sim \mathcal{CN}(0,1)$, **unit $k$의 모든 심볼이 같은 값 공유** |

- 페이딩은 소스와 독립이고, 노이즈는 심볼끼리, 그리고 소스·페이딩과 독립이다.

### 등화 후 latent 관측 모델 (핵심 식)
수신기는 CSI $h_k$를 알고 있다고 가정하고, 각 수신 심볼을 $h_k\sqrt{P_{tx}/2}$로 나눈 뒤 실수부·허수부를 분리한다. 모든 그룹이 도착하면 이를 이어 붙여 다음을 얻는다.

$$Y_k = X_k + \sqrt{R_k}\,\epsilon_k, \quad R_k = \frac{N_0}{P_{tx}|h_k|^2}, \quad \epsilon_k \sim \mathcal{N}(0, I_{d_k}) \tag{5}$$

- $R_k$: 정규화된 latent 좌표당 **유효 노이즈 분산**
- 페이딩이 깊으면($|h_k|^2$이 작으면) $R_k$가 커진다.
- 이 식 덕분에 채널 관측값이 **"깨끗한 latent + 가우시안 노이즈"** 형태가 되고, 이것이 flow matching 경로와 바로 맞물린다 (C절).
- **Outage:** $R_k > R_{max}$이면 flow 복원을 하지 않고 decoding outage로 처리한다.

### Channel use 수
각 burst에는 payload 외에 pilot 심볼 $n^{pil}_{k,p}$개와 $b^{hdr}_{k,p}$비트 헤더(unit 번호, 촬영 시각, 그룹, 매핑 정보)가 들어간다.

$$n_k = \sum_{p=1}^{M_k}\left(\frac{d_{k,p}}{2} + n^{pil}_{k,p} + \left\lceil \frac{b^{hdr}_{k,p}}{r^{hdr}} \right\rceil\right) \tag{6}$$

- 이 값이 이후 최적화 문제의 **전송 자원 제약**에 쓰인다. 실험에서 모든 방법을 같은 심볼 수로 비교할 때 헤더·패딩까지 포함하는 이유이기도 하다.

---

## 3.3 (C) Channel-calibrated Landing and Conditional Transport

Image LTT [9]의 두 단계를 비디오로 가져온 부분이다.
- **Landing:** 관측값 $Y_k$를 유효 노이즈 분산 $R_k$에 맞는 flow 좌표에 초기화
- **Transport:** 이전 unit의 cached feature를 조건으로 깨끗한 latent 쪽으로 이동

### 학습 경로

$$Z_k(\tau) = \alpha(\tau)X_k + \beta(\tau)\epsilon_k, \quad \tau \in [0,1] \tag{7}$$

- $\alpha(1)=1,\ \beta(1)=0$ → $\tau=1$이 깨끗한 끝점
- 지원 범위에서 $\alpha > 0$이고, $\beta/\alpha$는 $\tau$에 대해 **단조 감소** → 노이즈 수준과 $\tau$가 일대일 대응
- 표기 구분: $Z_k(\tau)$는 **학습 경로 위의 확률 변수**, $z_k(\tau)$는 **수신기의 복원 상태**

### Landing 규칙

$$\frac{\beta(\tau^\star_k)}{\alpha(\tau^\star_k)} = \sqrt{R_k}, \quad z_k(\tau^\star_k) = \alpha(\tau^\star_k)Y_k \tag{8}$$

**왜 맞는가:** $\alpha Y_k = \alpha X_k + \alpha\sqrt{R_k}\,\epsilon_k = \alpha X_k + \beta\,\epsilon_k$이므로, 착지한 상태가 학습 경로의 $Z_k(\tau^\star_k)$와 **같은 조건부 분포**를 가진다 (Appendix A, Lemma 1).

- $R_k$가 작을수록(채널이 좋을수록) $\tau^\star_k$가 1에 가까워지고 → **남은 flow 구간이 짧아진다.**

### 두 가지 경로 예시

| 경로 | $\alpha(\tau)$ | $\beta(\tau)$ | $\tau^\star_k$ | $z_k(\tau^\star_k)$ |
|---|---|---|---|---|
| Additive (Image LTT) | 1 | $\beta(\tau)$ | $\beta(\tau^\star_k)=\sqrt{R_k}$ | $Y_k$ |
| **Linear rectified flow** | $\tau$ | $1-\tau$ | $\dfrac{1}{1+\sqrt{R_k}}$ | $\tau^\star_k Y_k$ |

> **직접 계산해 본 예시** (AWGN, $P_{tx}=1$ 가정 → $R_k = 10^{-\text{SNR}/10}$):
> - 0 dB: $R=1$ → $\tau^\star = 0.50$
> - 10 dB: $R=0.1$ → $\tau^\star \approx 0.76$
> - 20 dB: $R=0.01$ → $\tau^\star \approx 0.91$
>
> 즉 SNR이 높을수록 flow 중간 이후에서 시작한다.

### Transport (ODE)

$$\frac{dz_k}{d\tau} = v_\theta(z_k, \tau; \mathcal{M}_k), \quad \hat{X}_k = z_k(1) \tag{9}$$

- Velocity field $v_\theta$는 **flow memory $\mathcal{M}_k$** (이전 unit 정보)를 조건으로 받는다. → late data로 $\mathcal{M}_k$가 바뀌면 velocity가 바뀌는 구조이며, 이것이 IV·V절의 핵심 문제로 이어진다.

### 디코딩

$$(\hat{V}_k, \xi^D_k) = G_\phi(\hat{X}_k, \xi^D_{k-1}) \tag{10}$$

- 디코더 역시 이전 상태 $\xi^D_{k-1}$를 쓰는 causal 구조이다 → late data가 오면 **decoder state도 repair 대상**이 된다.
- 코덱($E_\phi, G_\phi$) 파라미터, 정규화 상수, latent 좌표 순서는 송수신 양쪽이 알고 있다.

### 학습: Conditional Flow Matching

$$\mathcal{L}_{CFM} = \mathbb{E}\left[w(\tau)\|v_\theta(Z_k(\tau), \tau; \mathcal{M}_k) - U_k(\tau)\|^2\right], \quad U_k(\tau) = \alpha'(\tau)X_k + \beta'(\tau)\epsilon_k \tag{12}$$

- $w(\tau) > 0$: 가중 함수
- Rectified flow에서는 $U_k(\tau) = X_k - \epsilon_k$
- 참고로 실험에서는 Wan2.1 backbone을 **frozen**으로 쓰므로, 이 식은 모델이 어떤 목적으로 학습되었는지를 정의하는 역할이다.

---

## 3.4 (D) Causal Memory Across Video and Flow Time

### 토큰과 두 개의 시간 좌표
- 네트워크는 latent를 **token**(attention layer가 처리하는 feature 벡터)으로 표현한다.
- 각 token은 **자기 video 위치를 유지**하면서 **별도의 flow 좌표**를 가진다 (Diffusion Forcing [22] 방식).
  - 이전 unit ($j < k$) 토큰: flow 좌표 **1** (이미 깨끗함)
  - 현재 unit 토큰: 현재 진행 중인 좌표 **$\tau$**

### Flow memory $\mathcal{M}_k$에 저장되는 것
1. 이전 unit들의 **latent token**
2. 이전 unit들의 **KV feature** (유한한 window 범위)
3. **신뢰도 표시(reliability indicator)**: 재생 전에 복원하지 못한 unit은 대체 latent를 **concealed**로 표시 → 나중에 late data가 오면 repair 대상이 된다.

### Attention

$$a_{i\ell} = \text{softmax}_\ell\left(\frac{Q_i^\top K_\ell}{\sqrt{d_h}} + \Gamma_{i\ell}\right), \quad H_i = \sum_\ell a_{i\ell}V_\ell \tag{13}$$

- 현재 token $i$는 cached token(이전 unit)과 현재 unit token 모두에 attend한다.
- 마스크 $\Gamma_{i\ell}$: **미래 unit은 차단**하고, 이미 다 받은 **현재 unit 내부는 허용**한다.
- 이 식은 V-A절에서 KV가 바뀔 때 attention 출력이 얼마나 변하는지 분석(식 24)하는 출발점이다.

### 연산 방식 (KV cache 재사용)
| 시점 | 동작 |
|---|---|
| 각 flow step | 이전 unit의 K, V는 **재사용** / 현재 unit의 Q, K, V는 $z_k(\tau)$에 따라 **매 step 재계산** |
| 끝점 도달 ($\tau = 1$) | $\hat{X}_k$를 $\tau=1$로 네트워크에 한 번 더 통과시켜 unit $k$의 **KV feature 추출** → memory에 추가 |
| 동시에 | 갱신된 decoder state $\xi^D_k$ 저장 |

- **Cached states** = flow memory + decoder states
- 이 cached states의 **checkpoint**가 late data 도착 시 repair에 쓰인다.

---

## 3.5 (E) Packet Timing and Playback Constraints

### 송신 준비 시각
Unit의 마지막 프레임까지 촬영하고 인코딩해야 전송할 수 있다.

$$r_k = (m_k + q_k - 1)\Delta + T^{enc}_k \tag{14}$$

- 각 burst는 $X_k$가 준비되고 채널이 비어 있을 때 시작하며, 그룹 $p$의 전송 종료 시각은 $e_{k,p}$이다.

### 도착 시각 모델
- $D_{k,p} = 1$: 헤더 복원과 동기화에 성공 → payload를 $Y_k$에 포함
- $D_{k,p} = 0$: 해당 그룹은 **erasure** (손실)
- $L_{k,p} \ge 0$: 전송 종료 후 추가 지연

$$A_{k,p} = \begin{cases} e_{k,p} + L_{k,p}, & D_{k,p}=1 \\ \infty, & D_{k,p}=0 \end{cases}, \qquad A_k = \max_p A_{k,p} \tag{15}$$

- **$Y_k$는 마지막 그룹이 도착해야 완성**된다. 그룹이 하나라도 손실되면 $A_k = \infty$이다.
- 이 정의가 V-B절의 complete-arrival CDF (식 30)의 기반이다.

### 재생 deadline
- 촬영에서 재생까지 고정 지연 $B^{play}$를 둔다. 프레임 $I_n$은 $n\Delta + B^{play}$에 재생된다.
- Unit 안의 프레임은 함께 복원되므로 **deadline = 첫 프레임 재생 시각**이다.

$$d^{play}_k = m_k\Delta + B^{play} \tag{16}$$

- 나머지 $q_k - 1$개 프레임을 촬영하는 데 $(q_k-1)\Delta$의 시간이 소모된다.

> **정리해 보면** (식 14, 16에서 직접 유도): 송신 준비부터 deadline까지 남는 시간은
> $d^{play}_k - r_k = B^{play} - (q_k-1)\Delta - T^{enc}_k$
> 이므로, unit을 크게 잡을수록($q_k$ 증가) 전송·복원에 쓸 시간이 줄어든다.

### 순차 복원 타이밍 (late correction이 없는 기본 경우)

$$b_k = \max\{A_k, f_{k-1}\} \tag{17}$$

$$f_k = b_k + T^{front}_k + \sum_{\ell=1}^{N_k} c_{k,\ell} + T^{out}_k + T^{commit}_k \tag{18}$$

| 항 | 의미 |
|---|---|
| $b_k$ | 처리 시작: $Y_k$ 도착 **그리고** 이전 unit 처리 완료 |
| $T^{front}_k$ | 관측값 준비 + landing 초기화 |
| $c_{k,\ell}$ | $\ell$번째 flow step 시간 (총 $N_k$ step) |
| $T^{out}_k$ | latent → 비디오 디코딩 |
| $T^{commit}_k$ | flow memory와 decoder state 저장 |

- **Deadline 충족 조건:** $f_k \le d^{play}_k$
- 중요한 관찰: **대기 시간이나 cached state 재구성 시간은 flow 좌표 $\tau$를 전혀 진전시키지 않아도 deadline 전 시간을 소모**한다. → IV절에서 repair 비용을 따지는 이유이다.

### 최적화 문제

$$\min_\pi\ \mathbb{E}\sum_k D(V_k, \hat{V}^{play}_k) \quad \text{s.t.} \quad \sum_k n_k \le \mathcal{N}, \quad \sum_k C^{extra}_k \le \mathcal{B} \tag{19}$$

| 기호 | 의미 |
|---|---|
| $\pi$ | 각 결정 시점에 그때까지 얻은 정보만 쓰는 **causal 정책** |
| $\hat{V}^{play}_k$ | **실제로 재생된 프레임** (복원 실패 시 대체 프레임 포함) |
| $D$ | 원본과 재생 프레임 사이의 distortion |
| $\mathcal{N}$ | 총 complex channel use 상한 |
| $\mathcal{B}$ | late correction에 쓰는 **총 추가 처리 시간** 상한 (초) |
| $C^{extra}_k$ | unit $k$에 부과된 추가 처리 시간 |

- **전송 payload가 고정된 상태에서**, 수신기는 deadline과 추가 처리 시간 한도 안에서 **어떤 cached state를 갱신하고 어느 checkpoint에서 replay할지**를 고른다.
- 즉 실질적인 최적화 변수는 **수신기 쪽 결정**이고, 이를 푸는 방법이 IV절의 Algorithm 1이다.

---

## 💡 Section III 핵심 요약

> 1. **채널 → flow 연결:** 등화 후 관측 $Y_k = X_k + \sqrt{R_k}\epsilon_k$가 flow 경로 $Z_k(\tau)$와 같은 형태이므로, $\beta/\alpha = \sqrt{R_k}$인 지점 $\tau^\star_k$에 착지시키면 별도 학습 없이 사전학습된 flow 모델로 복원할 수 있다.
> 2. **두 시간 축의 결합:** Velocity $v_\theta(z, \tau; \mathcal{M}_k)$가 flow time $\tau$와 video time의 정보 $\mathcal{M}_k$(KV cache)에 함께 의존한다. 그래서 late data로 $\mathcal{M}_k$가 바뀌면 이미 진행한 flow 궤적이 "틀린 memory"로 계산된 셈이 된다.
> 3. **시간 제약의 정식화:** 그룹 단위 도착 모델(손실 시 $A_k=\infty$), 첫 프레임 기준 deadline, 단계별 처리 시간을 정의하고, 채널 사용량과 추가 처리 시간 두 가지 예산 아래에서 재생 distortion을 최소화하는 문제로 묶는다.

### 주요 기호 정리

| 기호 | 의미 |
|---|---|
| $k$ / $\tau$ | Video time / Flow time |
| $V_k$, $X_k$, $\hat{X}_k$, $\hat{V}_k$ | 원본 unit, latent, 복원 latent, 복원 unit |
| $Y_k$, $R_k$ | 등화된 관측, 유효 노이즈 분산 |
| $\tau^\star_k$ | Landing 좌표 |
| $\mathcal{M}_k$ | Flow memory (latent token + KV + 신뢰도 표시) |
| $\xi^E_k$, $\xi^D_k$ | 인코더 / 디코더 상태 |
| $A_k$, $d^{play}_k$ | 완전 도착 시각, 재생 deadline |
| $f_k$ | 처리 완료 시각 |
| $\mathcal{N}$, $\mathcal{B}$ | 채널 사용량 예산, 추가 처리 시간 예산 |
