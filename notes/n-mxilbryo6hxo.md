---
title: 논문 5. Theoretical Analysis
category: Flow Matching/Flow Matching Based Wireless Video Transmission With Late Information Integration
tags: []
status: 정리중
source: 
created: 2026-12-11T06:13:59.760Z
updated: 2026-12-11T06:13:59.760Z
---

# 5. Theoretical Analysis 정리

## 5.0 섹션 구성

Section V는 IV절 수신기가 내리는 **두 가지 결정**에 이론적 근거를 제공한다.

| 소절 | 답하는 질문 | 핵심 결과 | 연결되는 IV절 결정 |
|---|---|---|---|
| A | **어느 checkpoint에서 replay할까?** | Theorem 1: 궤적 오차 상한 $U_{k,j}(\tau_r)$ | "실행 가능한 가장 이른 $\tau_r$" 규칙 |
| B | **Late data가 고칠 시간 안에 도착할 확률은?** | Proposition 1: timely correction 확률 $P_{adm}$ | 식 (22) deadline 조건 |

- A절은 **정확도(얼마나 잘 고치나)**, B절은 **타이밍(고칠 수 있나)**을 다루고, 마지막에 둘을 묶어 replay trade-off를 설명한다.

---

## 5.1 (A) Flow Discrepancy and Replay Depth

### 5.1.1 1단계: Attention 수준의 변화 (식 24)

Cached feature를 고치면 attention에서 두 가지가 바뀐다.
1. Attention이 **읽어오는 내용** (value)
2. 각 token에 주는 **가중치** (key를 통해)

**설정:** 현재 상태 $z_k(\tau)$, flow 좌표 $\tau$, query $Q_i$, mask $\Gamma_{i\ell}$는 고정한다. $\mathcal{J}_j$는 unit $j$ repair로 바뀐 cached token 인덱스 집합이며, 연쇄적으로 바뀐 unit $j+1, \dots, k-1$의 token도 포함한다.

작은 변화 $(\delta K_\ell, \delta V_\ell)$에 대해 다음이 성립한다.

$$\delta H_i = \underbrace{\sum_{\ell \in \mathcal{J}_j} a_{i\ell}\,\delta V_\ell}_{\text{Value 항: 내용 변화}} + \underbrace{\sum_{\ell \in \mathcal{J}_j} a_{i\ell}(V_\ell - H_i)\frac{Q_i^\top \delta K_\ell}{\sqrt{d_h}}}_{\text{Key 항: 가중치 변화}} + O(\|\delta\|^2) \tag{24}$$

| 항 | 의미 |
|---|---|
| **Value 항** | 가중치는 그대로 두고, 읽어오는 **값 자체가 바뀐 효과** |
| **Key 항** | 값은 그대로 두고, **어느 token을 얼마나 볼지가 바뀐 효과** |

**Key 항 해석:** $(V_\ell - H_i)$는 token $\ell$의 값이 현재 attention 출력(가중평균)과 얼마나 다른지를 나타낸다. Key가 바뀌어 token $\ell$의 logit이 커지면, 출력이 **평균에서 $V_\ell$ 쪽으로 끌려간다**. 이미 평균과 비슷한 token은 가중치가 바뀌어도 출력에 거의 영향을 주지 않는다.

**유도 (Appendix B):** Logit 변화는 $\delta g_\ell = Q_i^\top \delta K_\ell / \sqrt{d_h}$이고, softmax의 1차 전개는 다음과 같다.

$$\delta a_{i\ell} = a_{i\ell}\Big(\delta g_\ell - \sum_m a_{im}\delta g_m\Big) + O(\|\delta\|^2)$$

이를 $\delta H_i = \sum_\ell a_{i\ell}\delta V_\ell + \sum_\ell V_\ell\,\delta a_{i\ell}$에 대입하고 $H_i = \sum_\ell a_{i\ell}V_\ell$를 쓰면 식 (24)가 된다.

> **실험 검증 (Table III, 섭동 크기 η = 0.01):**
>
> | 예측에 쓴 항 | 상대 오차 |
> |---|---|
> | Value 항만 | 51.19% |
> | Key 항만 | 66.92% |
> | **두 항 모두** | **1.36%** |
>
> → **두 항이 모두 필요**하다. 두 항을 함께 쓴 예측은 측정된 변화와 방향 cosine 유사도가 0.99996이다. 다만 1차 근사이므로 η = 0.1에서 13.7%, η = 1에서 112.6%로 오차가 커진다 (큰 수정에는 비선형 효과가 큼).

### 5.1.2 2단계: 비교할 세 궤적

현재 상태 $z_k(\tau_a)$에는 이미 예전 memory $\mathcal{M}^-_k$의 영향이 들어 있다. Replay가 이 영향을 얼마나 지우는지 보기 위해, 같은 시작점 $\tau_0$에서 출발하는 궤적들을 비교한다. 전체 복원이면 $\tau_0 = \tau^\star_k$이다.

| 궤적 | 사용하는 memory | 의미 |
|---|---|---|
| $z^{ref}_k$ (기준) | 처음부터 $\mathcal{M}^+_k$ | "처음부터 올바른 memory였다면" 얻었을 이상적인 결과 |
| $z^{late}_k$ | $\tau_a$까지 $\mathcal{M}^-_k$, 이후 $\mathcal{M}^+_k$ | 실제로 일어난 상황 |
| $z^{replay}_k$ | $\tau_r$까지는 $z^{late}_k$를 따르고, 이후 $\mathcal{M}^+_k$ | $\tau_r$로 rollback해서 다시 계산한 결과 |

### 5.1.3 Assumption 1: 상태 민감도와 memory 민감도

궤적들이 지나는 공통 영역에서 ODE 해가 유일하고 초기 상태에 연속적으로 의존한다고 가정한다. 또한 적분 가능한 비음 함수 $L_k(u)$, $b_{k,j}(u)$가 존재해 다음이 성립한다고 가정한다.

$$\|v_\theta(z, u; \mathcal{M}) - v_\theta(\tilde{z}, u; \mathcal{M})\| \le L_k(u)\,\|z - \tilde{z}\| \tag{25}$$

$$\|v_\theta(z, u; \mathcal{M}^-_k) - v_\theta(z, u; \mathcal{M}^+_k)\| \le b_{k,j}(u) \tag{26}$$

| 함수 | 역할 | 직관 |
|---|---|---|
| $L_k(u)$ | **상태** 차이가 얼마나 증폭되나 (Lipschitz 상수) | 이미 생긴 오차가 커지는 속도 |
| $b_{k,j}(u)$ | **Memory** 차이가 velocity를 얼마나 바꾸나 | 틀린 memory가 매 순간 만드는 새 오차 |

- 식 (25)는 $\mathcal{M}^-_k$와 $\mathcal{M}^+_k$ **둘 다**에 대해 성립한다고 가정한다.

**증폭 계수:** 좌표 $u$에서 생긴 오차가 $\tau$까지 커지는 배율은 다음과 같다.

$$\Phi_k(\tau, u) = \exp\left(\int_u^\tau L_k(\sigma)\,d\sigma\right) \tag{27}$$

### 5.1.4 Theorem 1: Checkpoint replay의 궤적 오차 상한

> Assumption 1 아래에서, checkpoint $\tau_r \in [\tau_0, \tau_a]$의 상태 $z^{late}_k(\tau_r)$를 복원하고 $\mathcal{M}^+_k$로 $\tau_r$에서 1까지 식 (9)를 풀면, replay 궤적은 다음을 만족한다.
>
> $$\|z^{replay}_k(1) - z^{ref}_k(1)\| \le U_{k,j}(\tau_r) := \int_{\tau_0}^{\tau_r} \Phi_k(1, u)\, b_{k,j}(u)\, du \tag{28}$$

**식 읽는 법:**

| 부분 | 의미 |
|---|---|
| 적분 구간 $[\tau_0, \tau_r]$ | **예전 memory로 계산한 구간**에서만 오차가 쌓임 |
| $b_{k,j}(u)$ | 그 순간 틀린 memory가 만든 velocity 오차 |
| $\Phi_k(1, u)$ | 그 오차가 끝점 $\tau=1$까지 증폭되는 배율 |

**특수한 경우:**

| 선택 | $\tau_r$ | 상한 |
|---|---|---|
| Full restart | $\tau_0$ | $U = 0$ → 기준 궤적을 정확히 복원 |
| Partial replay | $\tau_0 < \tau_r < \tau_a$ | Continuation 상한에서 $[\tau_r, \tau_a]$ 구간의 기여를 제거한 값 |
| Continuation | $\tau_a$ | $U_{k,j}(\tau_a)$ |

**왜 "가장 이른 checkpoint"인가:** 피적분 함수가 비음이므로 $U_{k,j}(\tau_r)$는 $\tau_r$에 대해 **단조 증가**한다. 따라서 후보 중 **가장 작은 $\tau_r$이 상한을 최소화**하고, 이것이 Algorithm 1 선택 규칙의 근거이다.

> **추가 해석:** Late data를 아예 무시하는 경우는 $\tau=1$까지 전부 $\mathcal{M}^-_k$로 계산한 것이므로, 같은 논리로 상한이 $U_{k,j}(1)$ (전체 구간 적분)이 된다고 볼 수 있다. 즉 **무시 → continuation → partial replay → full restart** 순으로 상한이 줄어든다.

**증명 스케치 (Appendix C):**
1. 오차 $e(\tau) = \|z^{replay}_k(\tau) - z^{ref}_k(\tau)\|$, $e(\tau_0) = 0$로 둔다.
2. $\tau < \tau_r$ 구간에서는 두 궤적의 memory가 다르다. Velocity 차이에 $v_\theta(z^{replay}, \tau; \mathcal{M}^+_k)$를 더하고 빼서 두 부분으로 나눈다.
   - Memory 차이 → 식 (26) → $b_{k,j}$
   - 상태 차이 → 식 (25) → $L_k \cdot e$
   - 결과: $D^+ e(\tau) \le L_k(\tau)e(\tau) + b_{k,j}(\tau)$ ($D^+$: upper right Dini derivative)
3. **Grönwall 부등식**으로 $e(\tau_r) \le \int_{\tau_0}^{\tau_r}\Phi_k(\tau_r, u)\,b_{k,j}(u)\,du$를 얻는다.
4. $\tau \ge \tau_r$에서는 두 궤적 모두 $\mathcal{M}^+_k$를 쓰므로 새 오차는 생기지 않고 증폭만 된다: $e(1) \le \Phi_k(1, \tau_r)\,e(\tau_r)$
5. $\Phi_k(1, \tau_r)\Phi_k(\tau_r, u) = \Phi_k(1, u)$를 이용하면 식 (28)이 된다.

**$b_{k,j}(u)$ 구성 (식 34):** Memory를 블록 $m_\ell$로 나누고, unit $j$ repair로 바뀐 블록 집합을 $\mathcal{A}_{j,k}$라 하면, 블록을 하나씩 교체하며 triangle inequality를 적용해 다음을 얻는다.

$$b_{k,j}(u) = \sum_{\ell \in \mathcal{A}_{j,k}} B_{k,\ell}(u)\,\|m^+_\ell - m^-_\ell\| \tag{34}$$

- $B_{k,\ell}(u)$: 블록 $\ell$에 대한 velocity의 Lipschitz 상수 (블록이 velocity에 주는 영향력)
- $\|m^+_\ell - m^-_\ell\|$: 블록이 실제로 바뀐 크기
- → **영향력이 큰 블록이 많이 바뀔수록** 오차 상한이 커진다.

> **실험 검증:**
> - **Velocity 변화 (Fig. 7(a)):** RMS velocity 변화가 distance 1, 2, 4 unit에서 0.211, 0.066, 0.041 → **가까운 unit의 repair일수록 $b_{k,j}$가 큼**
> - **끝점 오차 (Fig. 7(b), distance 1·2·4 평균):**
>
> | 동작 | 끝점 오차 (RMS) |
> |---|---|
> | Late data 무시 | 0.0220 |
> | Continuation | 0.0181 |
> | 2-step replay | 0.0137 |
> | 3-step replay | 0.0082 |
> | Full restart | 0 (기준과 동일) |
>
> → Replay가 깊어질수록 오차가 줄어 Theorem 1의 경향과 일치한다. 측정값으로 계산한 a posteriori Euler envelope도 같은 감소 추세를 보인다.

---

## 5.2 (B) Packet Completion and Timely Correction

A절은 "replay가 얼마나 잘 고치나"를 다뤘다면, B절은 **"late data가 고칠 수 있을 만큼 일찍 도착하나"**를 다룬다.

### 5.2.1 Latest useful arrival time

Late observation $Y_j$로 아직 재생되지 않은 unit $k > j$를 고칠 때의 총 처리 비용은 다음과 같다.

$$C_{j,k}(\tau_r; \mathcal{H}) = C_{hist}(j,k; \mathcal{H}) + C_{active}(\tau_r; \mathcal{H}) \tag{29}$$

- $\mathcal{H}$: 조건 정보 (유효 채널 분산, 전송 종료 시각, 처리 비용을 고정)
- **Latest useful arrival time:**

$$T_r = d^{play}_k - C_{j,k}(\tau_r; \mathcal{H})$$

→ $Y_j$가 이 시각보다 늦게 완성되면 고칠 시간이 부족하다.

- $t_{min}$: $Y_j$가 불완전해서 unit $j$를 concealed 처리한 이후 시각
- **Timely correction 조건** (유효한 checkpoint가 있고 수신기 처리 자원이 예약된 경우):

$$t_{min} < A_j \le T_r$$

### 5.2.2 Complete-arrival CDF (식 30)

$F_{A_j}(a \mid \mathcal{H})$는 unit $j$의 $M_j$개 그룹이 **모두** 시각 $a$까지 도착할 확률이다.

그룹 $p$에 대해:
- $p_{j,p}(\mathcal{H})$: erasure 확률
- $e_{j,p}$: 전송 종료 시각
- $F_{j,p}(\cdot \mid \mathcal{H})$: 성공 전달($D_{j,p}=1$) 조건부 추가 지연 $L_{j,p}$의 CDF

그룹들의 전달과 지연이 조건부 독립이면 다음과 같다.

$$F_{A_j}(a \mid \mathcal{H}) = \prod_{p=1}^{M_j}\left[1 - p_{j,p}(\mathcal{H})\right] F_{j,p}(a - e_{j,p} \mid \mathcal{H}) \tag{30}$$

- 각 인수는 "그룹 $p$가 손실되지 않고, 시각 $a$까지 지연이 끝났을 확률"이다 (식 15의 정의에서 바로 나옴).
- $A_j = \max_p A_{j,p}$이므로 **모든 그룹이 도착해야** 하고, 그래서 곱이 된다.
- 그룹 간 의존성이 있으면 곱 대신 **결합 확률**을 쓴다.

> **해석 몇 가지:**
> - $a \to \infty$여도 $F_{A_j} \to \prod_p (1 - p_{j,p}) < 1$이다. 손실이 있으면 **아무리 기다려도 완성되지 않을 확률**이 남는다.
> - 독립 전달에서는 그룹 수 $M_j$가 늘수록 곱하는 항이 많아져 완성 확률이 낮아진다.
> - 그룹들이 지연과 손실을 **함께** 겪는 common-shock 구조에서는 오히려 완성 확률이 올라간다 (Fig. 8(a)).

### 5.2.3 Proposition 1: Timely-correction opportunity

> $R_j \le R_{max}$이고 $C_{extra}(\tau_r) \le B^{rep}_k$라고 하자 (관측값이 복원 가능하고 예산 조건도 만족). Unit $j$ 직전의 유효한 checkpoint가 있고 correction용 처리 자원이 예약되어 있으면, $Y_j$가 $t_{min}$ 이후 완성되고 correction이 $d^{play}_k$ 전에 끝날 확률은 다음과 같다.
>
> $$P_{adm}(\tau_r \mid \mathcal{H}) = \left[F_{A_j}(T_r \mid \mathcal{H}) - F_{A_j}(t_{min} \mid \mathcal{H})\right]_+ \tag{31}$$

- CDF의 차이는 완성 시각 $A_j$가 **도착 창 $(t_{min}, T_r]$**에 들어올 확률이다.
- $T_r \le t_{min}$이면 창이 비어 있으므로 $[\cdot]_+$가 0을 준다.
- **추가 (Appendix D):** "$A_j > t_{min}$"이라는 사실(이미 concealed 시점에 도착하지 않았음)을 조건으로 두면, $P_{adm}$을 $1 - F_{A_j}(t_{min} \mid \mathcal{H})$로 나눈 값이 된다.

> **실험 검증 (Fig. 8):**
> - 54가지 설정 (그룹 4/16/64개, erasure 0/1/5%, 평균 지수 지연 0.5/2/6초), 각 $10^5$회 Monte Carlo
> - 완성 확률: 분석과 시뮬레이션의 최대 절대 차이 0.00414
> - 16 그룹, erasure 1%, 평균 지연 2초, 가용 시간 12초에서 timely-correction 확률: **독립 43.31%, common shock 65.37%**
> - 영상별 분석과 시뮬레이션의 최대 차이 0.00506

---

## 5.3 두 결과를 합친 Replay Trade-off

식 (28)과 (31)이 함께 replay trade-off를 설명한다.

| $\tau_r$를 앞당기면 (더 깊은 replay) | 결과 |
|---|---|
| 오차 상한 $U_{k,j}(\tau_r)$ | **감소** ✅ (더 정확) |
| 복원 비용 $C_{active}(\tau_r)$ | **증가** |
| Latest useful arrival time $T_r$ | **앞당겨짐** |
| 도착 창 $(t_{min}, T_r]$ | **좁아짐** |
| Timely correction 확률 $P_{adm}$ | **감소** ❌ (제때 못 고칠 위험) |

- Repair 비용 $C_{hist}$가 커져도(예: 더 먼 unit을 고쳐야 할 때) $T_r$가 앞당겨진다.
- 결국 checkpoint 선택은 **"이전 flow step을 얼마나 바로잡을지"**와 **"무선 전달이 그 수정을 끝낼 시간을 남겨 주는지"**를 함께 고려해야 한다.

---

## 💡 Section V 핵심 요약

> 1. **Attention 수준 (식 24):** Cached KV 수정의 효과는 **value 항(내용 변화) + key 항(가중치 변화)**의 1차 근사로 잘 설명되며, 두 항이 모두 필요하다.
> 2. **궤적 수준 (Theorem 1):** Replay 결과의 오차는 **예전 memory로 계산한 구간 $[\tau_0, \tau_r]$**에서 쌓인 velocity 오차를 끝점까지의 증폭 계수로 가중해 적분한 값으로 상한이 정해진다. 피적분 함수가 비음이므로 **이른 checkpoint일수록 상한이 작다.**
> 3. **타이밍 수준 (Proposition 1):** Timely correction 확률은 **완성 시각 $A_j$가 $(t_{min}, T_r]$에 들어올 확률**이고, 그룹별 손실 확률과 지연 CDF의 곱(독립인 경우)으로 계산된다.
> 4. **종합:** 깊은 replay는 정확하지만 $T_r$를 앞당겨 제때 고칠 확률을 낮춘다. 그래서 IV절은 **"실행 가능한 것 중 가장 이른" checkpoint**를 고른다.

### 추가 기호 정리

| 기호 | 의미 |
|---|---|
| $\mathcal{J}_j$ | Unit $j$ repair로 바뀐 cached token 인덱스 |
| $\delta K_\ell$, $\delta V_\ell$ | Key / value 변화량 |
| $z^{ref}_k$, $z^{late}_k$, $z^{replay}_k$ | 기준 / 실제 / replay 궤적 |
| $L_k(u)$, $b_{k,j}(u)$ | 상태 Lipschitz 상수, memory 민감도 |
| $\Phi_k(\tau, u)$ | 오차 증폭 계수 |
| $U_{k,j}(\tau_r)$ | 궤적 오차 상한 |
| $\mathcal{H}$ | 조건 정보 (채널 분산, 전송 종료 시각, 처리 비용) |
| $T_r$, $t_{min}$ | Latest useful arrival time, concealment 이후 시각 |
| $F_{A_j}$, $P_{adm}$ | 완성 시각 CDF, timely correction 확률 |
