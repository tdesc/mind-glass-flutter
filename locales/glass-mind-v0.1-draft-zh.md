# Glass Mind：操作性自我模型

**一种以来源记录为基础的架构，使智能体能够观察、归因、解释和修正自身的因果行为**

**公开论文 · 工作草稿 0.1 · 2026 年 8 月 · 中文译稿**
**Valentin Kalinin · mind.glass / Colony**

> **论断的边界** 本文讨论操作性自我模型与因果自我观察。文中不主张存在现象意识，不声称已解决 ARC-AGI-3，也不把结果当作自主通用智能的证据。

## 摘要

当代智能体可以输出执行轨迹、叙述自身行动、保留情景记忆。单凭其中任何一种能力都无法构成可靠的自我模型。轨迹可以显示一次工具调用，却没记录智能体当时的预期。叙述可以在结果揭晓之后解释它。记忆可以保留错误，却丢失犯错的条件。如果观察悄然转化为权限，观察者甚至可能带来危险。

Glass Mind 是一种**操作性自我模型**架构。它按时间顺序表示智能体自身的因果过程，并标明来源。行动前，系统封存预期及其理由。独立的权限层决定是否允许一次有界干预。执行层记录行动主体实际做了什么。封存的行动后状态为这次与现实的互动闭环。系统随后区分三个常被混淆的问题。行动是否产生了预测的动态？结果是否推进了当前目标？是否达到终止条件？修正回执记录内部模型发生的变化。自然语言自述只能由同一组证据投影生成。

这一设计对意识不作断言。它提出的命题范围更小且可以证伪。通过工程设计，可以使智能体无法暗中改写行动前的预期，无法把世界模型与现实的矛盾混同于自我观察记录的损坏，也无法仅凭观察能力提高就获得动作权限。早期 ARC-AGI-3 实验实现了从行动到行动后状态的完整闭环，并在有限范围内，将已执行动作经由规划器和评判器追溯到合成选项。实验尚未证明类型化的目标觉察、自主跨会话改进或一般性迁移。

下一步研究要让小程序合成为一种原生思维方式。Glass Mind 应当超越对既往事件的报告。自我能力模型应编译一个有界程序，在**清醒梦**中用相互竞争的世界模型模拟程序，执行获准的一步，依据真实的行动后状态醒来并重新编译。梦境可以提出程序。只有现实可以产生证据。

---

## 1. 问题所在：执行轨迹与自我模型的差距

智能体系统越来越多地公开追踪跨度、工具日志、记忆记录和语言反思。它们都有价值，回答的问题却不同。

- **遥测**关注运行了哪条代码路径。
- **来源追踪**关注哪些实体、活动和智能体产生了这一产物。
- **反思**关注下一次尝试应当沿用什么解释。
- **自我模型**还必须追问系统在行动前有何预期，实际获准并执行了什么动作，世界发生了什么变化，预测在哪里失效，系统自身又因此发生了什么变化。

这道差距很重要，因为事后解释即使前后一致，也可能在因果上出错。规划器可能说选中了候选 A，实际却由回退机制派发了候选 B。图追踪可能显示一个 `goal_reasoner` 节点，却无法证明目标正确。语音报告可能声称发生了学习，信念状态却没有改变。记忆可能通过多个投影记录同一事件，把重复误认为独立验证。

Glass Mind 将这些问题视为工程故障来处理。

### 1.1 四种反复出现的故障

**事后合理化。** 系统在看到结果后才写下预测，构造出无法证伪的故事。

**权限漂移。** 观察者、评判器或叙述者因为能读取更多上下文，便获得调整候选排序或发出动作的能力。

**证据回声。** 同一因果事件被复制到图、语音消息和记忆记录中，随后被当成多次确认。

**无声的缺失。** 系统用看似合理的默认值替代缺失证据，没有标记为 `not_observed`。

下面的架构旨在让每种故障都可以被发现。

---

## 2. 定义：操作性自我模型

操作性自我模型在限定范围内描述系统自身的因果能力与行为。单一的“觉察分数”、未经筛选的思维链和叙事人格都不符合这一定义。

在因果轮次 t，令

- \(o_t\) 为观测状态；
- \(b_t\) 为当前信念状态；
- \(f_t\) 为已封存的预测承诺；
- \(u_t\) 为选中的语义干预；
- \(x_t\) 为执行回执；
- \(o_{t+1}\) 为封存的行动后状态；
- \(v_t\) 为动态、目标与终止判定；
- \(r_t\) 为内部修正；
- \(p_t\) 为来源与权限证据。

自我观察包由这些记录关联而成。

\[
S_t = J(f_t, u_t, x_t, o_{t+1}, v_t, r_t, p_t)
\]

顺序也是论断的一部分。

\[
f_t \prec u_t \prec x_t \prec o_{t+1} \prec v_t \prec r_t
\]

自述是该观察包的投影。

\[
N_t = \Pi(S_t)
\]

它不能作为独立证据来源。

### 2.1 自我模型必须知道什么

成熟的自我能力模型应当能够表示以下条件概率。

\[
P(\text{outcome},\ \text{goal progress},\ \text{failure source}
\mid \text{semantic state},\ \text{option},\ \text{morphology},\
\text{representation hypothesis},\ \text{own version},\
\text{authority},\ \text{budget})
\]

这个模型描述能力，而非人格。它回答以下问题。

- 在这里我能编译什么程序？
- 哪些角色绑定和阶段假设使它适用？
- 我对预测的行动后状态有多大把握？
- 哪个环节最可能出错？感知、角色绑定、动态、目标推断、规划、动作绑定，还是权限？
- 区分最有可能的几个模型需要的最小干预是什么？
- 什么时候应该放弃行动？

---

## 3. 架构的基本约束

Glass Mind 围绕九条不变量组织。

### I. 预期先于行动

在动作获准前封存预测、目标谓词、理由代码和证伪条件。行动后状态到达后不得改写这些记录。

### II. 观察不授予权限

\[
\operatorname{observe}(S_t) \not\Rightarrow \operatorname{authorize}(u_t)
\]

Glass Mind、图观察者、DecisionGraph 和语音模块只提供建议。规划器、评判器/NLA 和执行层各自保留独立职责。

### III. 一次许可至多授权一次干预

一次性许可绑定到当前观测、候选、来源、会话、回合和动作模式。重复使用会被拒绝。

### IV. 行动主体见证动作

证明“我做了”的是执行层与 SDK 回执。规划器的意图和图遥测不足以证明执行。

### V. 现实优先于预测

封存的行动后状态对实际发生的事具有最终裁定权。该事件对目标的意义需要另行判断。

### VI. 预测被推翻与记录不一致是两回事

完整的自我观察可以准确记录预测出错这一事实。

```yaml
observation_integrity: complete
world_model_verdict: contradicted
strategy_transition: cancel
```

`inconsistent` 仅用于回执、选项标识、因果时间、来源绑定或谱系互相冲突的情况。

### VII. 一个因果根可以有多个投影

图遥测、Glass Mind、NLA 语音和 Dual Consciousness 可以用不同方式呈现同一事件，但必须指向同一个因果根。重复投影不能充当独立证据。

### VIII. 明确标记缺失

每个语义字段都标记为 `observed`、`not_observed` 或 `not_applicable`。明确指出缺少哪个数据提供方，不作推测。

### IX. 梦境可以提议，只有现实可以确认

想象中的推演能产生候选程序、预测和有区分力的探测。它无法签发因果证据、终止声明或持久记忆的写入权限。

---

## 4. 架构

Glass Mind 划分为四个平面。

```text
CAUSAL EVIDENCE PLANE
observation → forecast → action receipt → sealed afterstate → verdict → revision

AUTHORITY PLANE
Planner → Critic / NLA → one-shot admission → body-specific materialization

REFLECTIVE PLANE
SelfObservationPacket → DecisionGraph → Glass Mind / Voice / Dual projections

LEARNING PLANE
Certified transition → SelfCapabilityModel → program synthesis → candidate option
```

各平面通过类型化回执通信，不隐式共享权限。

### 4.1 核心记录

#### SelfForecastCommitment — “我预期”

行动前创建。

```yaml
identity:
  brain_lineage_sha256:
  session_scope_sha256:
  episode_scope_sha256:
  own_causal_time:

observation:
  observation_sha256:
  semantic_state_sha256:
  belief_before_sha256:

intention:
  goal_hypothesis_sha256:
  mechanism_hypothesis_sha256:
  selected_candidate_sha256:

prediction:
  expected_effect:
  predicted_outcomes_ppm:
  expected_progress_predicate:
  falsifier:
```

#### SelfActionReceipt — “我执行”

由执行边界创建。

```yaml
commitment_sha256:
critic_attestation_sha256:
motor_admission_nonce_sha256:
requested_action_sha256:
accepted_action_sha256:
sdk_call_id:
runtime_accepted:
```

#### SelfAfterstateClosure — “我观察”

```yaml
sealed_afterstate_sha256:
semantic_delta_sha256:
verdicts:
  dynamics: supported | contradicted | inconclusive | parse_failure
  goal: progress | neutral | regress | unknown
  terminal: satisfied | unsatisfied | unknown
```

#### SelfRevisionReceipt — “我修正”

```yaml
belief_before_sha256:
belief_after_sha256:
hypothesis_changes:
posterior_deltas_ppm:
program_decision: continue | cancel | rebind | abstain | stop
memory_candidate: none | soft | hard | quarantine
```

#### SelfObservationPacket — “我能说明这一轮发生了什么”

观察包是原始证据的物化视图。它不推断缺失事实，也不批准行动。

### 4.2 绑定到图的因果身份

一次具身交互可能经过多个图节点和分支。因此不能用下面的方式关联。

```text
ARC turn ↔ one graph node
```

应使用以下关联方式。

```text
ARC causal turn
↔ bounded graph trace segment
↔ selected branch + abandoned branches
↔ one admitted action
↔ one sealed afterstate
```

关联依靠明确的决策身份、因果时间、来源绑定和谱系。仅凭时间戳接近无法建立关联。

### 4.3 DecisionGraph

DecisionGraph 记录某个内部构造是否真正改变了决策。

```text
synthesized option
→ candidate set changed
→ ranking changed
→ Planner selected the option
→ Critic reviewed the same option ID
→ CompetitionKernel executed the bound action
→ a sealed afterstate followed
```

必须明确标出其运行模式。

```yaml
decision_graph_mode: observer_shadow
option_planner_mode: active
execution_owner: competition_kernel
observer_motor_authority: false
```

观察者负责因果归因，不能创建或执行动作。

---

## 5. 三条判定轴

Glass Mind 的一项核心贡献是分开处理三个问题。

### 5.1 观察完整性

自我模型是否关联了正确的记录？

```text
complete | partial | inconsistent | not_observed
```

### 5.2 世界模型判定

观测到的动态是否符合行动前的预测？

```text
supported | contradicted | inconclusive | parse_failure | not_evaluated
```

### 5.3 策略转变

当前选项或程序发生了什么变化？

```text
continue | cancel | rebind | revise | abstain | stop | not_applicable
```

目标判定和终止判定也保持独立。某个动作可能按预测改变了结构，却没有推进目标。完全可靠的观察也能记录世界模型被推翻。即使局部动态得到支持，关卡仍可能没有完成。

这种区分避免了一种常见错误，即把“发生了变化”当成“任务取得了进展”。

---

## 6. 从自我观察到原生程序合成

只报告既往事件的自我模型可能很擅长叙事，解决问题的能力却原地踏步。下一个组件是小型的类型化程序合成器，它以自我能力模型为原生思维语言。

### 6.1 为什么要合成小程序

对成功的专用 ARC 求解器进行内部分析后，我们发现一种反复出现的结构。

```text
frame
→ semantic roles
→ explicit state and transition law
→ exact goal predicate
→ executable program
→ one motor step
→ fresh afterstate
→ recompile / falsify / block
```

它们的优势来自紧凑的因果编译器。编译器包含任务代数、角色绑定、目标谓词、可执行程序、终止条件，以及编译程序有效时的决策优先权。丰富的独白无法替代这些能力。

通用架构应保留这些优势，同时避免按环境身份路由或照抄历史路径。

### 6.2 MechanismInstance（机制实例）

```yaml
MechanismInstance:
  family:
  current_role_bindings:
  state_variables:
  phase_hypotheses:
  competing_transition_models:
  invariants:
  applicable_algebras:
  candidate_goals:
  evidence_refs:
```

### 6.3 SemanticOption（语义选项）

合成选项是一个有界程序，具备起始集合、内部策略和终止条件。

```yaml
SemanticOption:
  initiation:
    phase_predicates:
    role_binding_predicates:
    confidence_floor:

  program:
    typed_steps:

  per_step:
    predicted_outcomes:
    expected_progress_predicate:
    falsifier:

  termination:
    success_predicate:
    contradiction_predicate:
    ood_predicate:
    max_steps:
    max_replans:

  recovery:
    rebind | recompile | probe | abstain
```

只有适用性、当前角色绑定、目标谓词、证伪条件、能力下限、分布外阈值、评判器认可和单步执行要求全部满足时，规划器才可以让有效选项优先于泛化的新颖性探索。

---

## 7. 清醒梦

Glass Mind 的“做梦”是在明确的不确定性下模拟程序的沙箱。它既不凭空编故事，也不提供另一个真相来源。

### 7.1 清醒意味着什么

清醒梦知道自己是想象。

```yaml
DreamTrace:
  epistemic_status: imagined_only
  causal_evidence: false
  source_observation_sha256:
  world_model_versions:
  goal_hypothesis:
  program_ast:
  assumptions:
  competing_models:
  predicted_trajectory:
  uncertainty:
  expected_goal_delta:
  first_uncertain_step:
  falsifiers:
```

它可以产生以下内容。

- 候选程序；
- 反事实预测；
- 能区分假设的探测；
- 风险估计；
- 放弃行动的理由。

它不能产生以下内容。

- 已确认的状态转移；
- 终止声明；
- 持久的因果证据；
- 动作权限。

### 7.2 推演多步，只执行一步

系统可在想象中推演四至八步，实际只执行一步。

```text
dream horizon = 4–8
execution horizon = 1
```

每次得到真实的行动后状态，系统就根据最新画面重新编译剩余程序。这能防止规划器利用不完善模型中的漏洞。

### 7.3 相互竞争的梦境

系统应保留多个可信的机制模型，避免只想象一个电影般的未来。

```yaml
DreamRollout:
  program_id:
  branches:
    - model_id: H1
      probability_ppm:
      states:
      goal_result:
    - model_id: H2
      probability_ppm:
      states:
      goal_result:
  first_disagreement:
  safest_real_probe:
```

当可信模型达成一致时，可以提议程序的第一步。出现分歧时，系统选择最能改变后验分布的最小安全探测。

---

## 8. 操作性觉察的成熟度

Glass Mind 使用可证伪的等级，避免任意给出百分比。

| 等级 | 能力 | 当前证据状态 |
|---|---|---|
| C0 | 观察自身动作和封存的行动后状态 | 已在有限范围的 ARC 运行中验证 |
| C1 | 检测矛盾、无效果动作和局部偏差 | 已验证 |
| C2 | 修正当前回合的假设并取消过时策略 | 在较窄范围内验证 |
| C3 | 将自我观察编译为规划器使用的目标绑定选项 | 研究前沿 |
| C4 | 实际重启后保留语义学习成果，且不修改源码 | 十次会话的实验未证明 |
| C5 | 跨会话自主改进并迁移到新形态 | 尚未证明 |
| C6 | 开放式跨领域通用智能 | 未作此主张 |

最近可实现的里程碑是 C3。合成选项包含不可改写的 `expected_progress_predicate`，由规划器和评判器使用，执行一步后依据封存的行动后状态修正。

---

## 9. 内部证据及局限

本节证据来自项目内部，与具体来源绑定，未经过独立基准审计。

### 9.1 十次会话的自我观察审计

从 A1065-v5 到 A1074，系统报告了以下结果。

- 5,470 个封存的因果事件；
- 374 个闭环轮次；
- 368 次真实环境动作；
- 368 张预测单、368 次 SDK 调用、368 个封存的行动后状态；
- 无效动作、隐藏重试和终止重置均为零；
- 只解出一个不同的关卡，即 ar25 L1。

每次会话都使用 `durable_memory.mode=start_clean`。因此各轮实验之间的提升来自运行间的源码修改。这个关键的负面结果表明，系统展现了很强的自我观察能力，尚未证明持续自学能力。

### 9.2 ADR-298 DecisionGraph 里程碑

随后在 dc22 中进行的八步实验检验了一个范围更窄的命题，即 `causal_decision_projection_not_execution`。

- 基线 b1 的完整投影为 0/8。
- 候选 b3 的完整投影为 3/8。
- 第 5 至 7 轮将候选集合、排序和动作的变化归因于规划器与评判器共享的 `synthesized_option`。
- 八轮的预测、SDK 调用和封存的行动后状态都一一对应。
- 观察者没有规划或动作权限，也没有调用 SDK。
- 一次矛盾导致系统取消过时选项的剩余步骤。

实验没有解出关卡，也未证明目标取得进展。它暴露了一个重要的模式错误。最初，`afterstate_contradicted` 被归为自我观察的 `inconsistent`。正确的语义如下。

```yaml
observation_integrity: complete
world_model_verdict: contradicted
strategy_transition: cancel
```

这一修正说明了 Glass Mind 的用途。架构必须能分辨“我观察自己的方式错了”和“我准确观察到自己错了”。

---

## 10. 评估协议

自我模型只有在不损害权限或证据完整性的前提下，给认知带来可测量的改变，才有实际价值。

### 10.1 核心指标

```yaml
causal_closure:
  sdk_calls_with_prediction_and_sealed_afterstate:

attribution_coverage:
  actions_with_planner_critic_execution_lineage:

forecast_integrity:
  posthoc_forecast_mutations:

self_report_grounding:
  claims_with_exact_packet_fields_and_evidence_refs:

revision_yield:
  contradictions_that_change_model_or_candidate_set:

planner_consumption:
  synthesized_options_that_enter_and_change_selection:

goal_predicate_coverage:
  option_steps_with_pre_action_typed_progress_predicate:

restart_learning_delta:
  same_source_clean_vs_hydrated_decision_difference:

ood_behavior:
  calibrated_reuse | probe | abstain:
```

### 10.2 必要的对照

**观察者一致性。** 启用和禁用观察者时，候选与动作的摘要必须完全相同。

**仅使用记忆的基线。** 复杂的自我模型必须在解题率、效率、校准、放弃行动或迁移方面超过直接经验记忆。

**关闭选项的消融。** 移除合成选项必须在不出现技术故障的情况下使目标表现出现限定范围内的损失。

**源码相同的配对重启。** 只有源码、策略、镜像、种子、顺序和预算都保持相同，才能主张发生了跨会话学习。

**形态反例。** 必须拒绝外观相同但机制不同的实例。保留机制的变换应得到等价选项。

**证据谱系。** 派生投影不能验证自身的因果祖先。

### 10.3 故障状态

Glass Mind 应为运行异常命名。

- **停搏**：既没有下一步可获准的行动，也没有类型明确的停止信号。
- **心动过速**：大量行动却没有模型修正。
- **心律失常**：语义循环重复，不产生新效用。
- **纤颤**：多个组件都充当决策负责人。
- **异位搏动**：在当前许可之外发生 SDK 动作。
- **缺血**：有预测却没有封存的行动后状态返回。
- **自身免疫式记忆**：旧有的伤痕阻挡了新近相关的情境。

这些名称只是诊断隐喻，没有生物学含义。

---

## 11. 与既有研究的关系

Glass Mind 结合了几条成熟的研究路线，并在系统层面提出了不同的命题。

### 持续自我建模

Bongard、Zykov 和 Lipson 展示了一种机器人。它从驱动与感觉的关系推断自身结构，利用自我模型生成运动，并能在受损后适应。Glass Mind 同样强调根据依赖于动作的证据修正自我模型，并加入来源追踪、明确的权限、类型化的目标判定和基于证据的自述。

### 主动自我与控制感

Kahl 等人提出具身的主动自我架构，将自下而上的感觉运动适应与自上而下的策略选择相结合。Glass Mind 把相关问题转化为有回执支持的控制力估计。获准的行动是否造成了观察到的效果？效果是否推进了声明的目标？

### 来源与追踪

W3C PROV 为实体、活动、智能体、派生关系与来源记录包提供了领域无关的模型。OpenTelemetry 提供轨迹、跨度、上下文、事件、链接和状态。Glass Mind 以这些思想为基础，加入通用追踪所缺少的认知语义，包括行动前预测、证伪条件、动态与目标及终止判定、修正和论断边界。

### 语言反思

Reflexion 表明语言智能体可以通过在情景记忆中保存语言反馈来改进。Glass Mind 保留了反思的价值，同时施加更强的时间约束。事后叙述不能追溯性地变成行动之前的预测。

### 以对象为中心的世界模型

C-SWM 和 Slot Attention 启发了以对象和关系为中心的状态表示。Glass Mind 保留确定性组件和竞争性角色假设作为见证，避免只依靠学习得到的槽位模型判断事实。

### 动态与目标的分解

后继特征将环境动态与奖励或任务价值分开。Glass Mind 采用这种架构分解，无需假定各 ARC 任务具有相同动态。`dynamics supported` 与 `goal progress` 是两项独立判定。

### 时间抽象

Option-Critic 通过启动条件、内部策略和终止条件形式化选项。Glass Mind 对类型化符号选项采用同一契约，无论这些选项是否由梯度下降学得。

### 以获取知识为目的的探索

Plan2Explore 用世界模型选择预计会带来新颖体验的动作。Glass Mind 同样要求探测能区分明确列出的竞争模型。单凭动作次数衡量的新颖性不能算作信息增益。

### 程序学习与做梦

DreamCoder 交替进行程序求解与醒睡抽象。Glass Mind 借鉴了思维语言不断生长的理念，同时排除把梦境和回放样本当成独立因果证据的做法。

---

## 12. 有效性面临的威胁

### 观察者可能改变被观察的系统

即使没有明确权限，延迟、内存压力、调度和非确定性的迭代也可能改变决策。因此，始终需要检验开关观察者时的结果是否一致。

### 源码修改可能伪装成自我改进

若两次运行之间代码发生了变化，跨会话的提升就无法证明学习发生了。必须进行源码相同的配对实验。

### 自述可能产生认知回声

系统绝不能把自身的解释当成支持被解释假设的独立证据。

### 结构可能泄露游戏身份

如果尺寸、调色板、坐标或形态构成隐含的标识符，仅删除 `game_id` 字段并不够。需要跨形态对照，以及外观相同而机制不同的对照。

### 记忆可能产生自身免疫

持久保存的矛盾记录需要标明来源、本体、阶段、目标、效果和恢复范围。无效果的证据通常应降低效用，避免形成永久性的全局禁令。

### 完整的遥测可能保留错误的本体

错误的解释即使记录得完美无缺，也依然错误。Glass Mind 必须保留不确定性、竞争假设和证伪条件。

### “操作性自我”可能被误认为现象意识

这一架构不对主观体验作出判断。它为观察、归因、控制、解释和修正提供可证伪的证据。

---

## 13. 研究路线图

### 阶段 A — 一个自我，一个因果轮次

把 ARC 因果时间、图运行身份、规划器、评判器、动作和封存的行动后状态关联为一个标明来源的事件。

### 阶段 B — 绑定目标的选项

将一种已验证的转移模式编译为规划器使用的 SemanticOption，包含行动前的 `expected_progress_predicate` 和每一步的证伪条件。

### 阶段 C — 清醒梦中的一次具身行动

在梦中推演多个分支，执行获准的一步，再从真实的行动后状态重新编译。

### 阶段 D — 重启后稳定保留的能力

持久保存与来源和本体绑定的语义学习成果。证明新进程能在不修改源码、不过度阻断相邻假设的条件下改变决策。

### 阶段 E — 跨形态能力边界

在新形态中复用、组合、探测或放弃行动。与直接经验记忆和禁用选项的对照进行比较。

### 阶段 F — 有界科学智能

维护相互竞争的因果模型，选择能区分模型的实验，发展可复用的领域专用语言，并在限定领域中迁移已验证的机制。

最后一个阶段若能实现，将在类似 ARC 的世界中形成有意义的自主科学智能。它仍无法证明开放式通用人工智能或意识。

---

## 14. 结论

Glass Mind 的出发点是一个适度的主张。智能体应该能够证明它预期了什么、选择了什么、行动主体做了什么、现实返回了什么、模型哪里出错、内部发生了什么变化，以及它没有观察到什么。

这一主张导向一套严格的架构。

```text
I EXPECT  — sealed before action
I CHOOSE  — attributed to Planner and Critic
I DO      — witnessed by the execution substrate
I OBSERVE — closed by a sealed afterstate
I REVISE  — evidenced by a changed belief or strategy
I TALK    — projected from the same causal record
```

系统不会因自我觉察提高而自动获得更多权限。观察者继续观察，叙述者继续叙述。世界始终是实际发生之事的最终见证者。

下一步要把一次观察转化为更好的程序。根据当前角色与机制假设编译一个可证伪的小选项，在不确定性下进行梦境推演，执行一步，再依据现实修正。

> **Glass Mind 不声称机器具有意识。它证明智能体何时、如何以及在多大程度上可以观察、归因、解释和修正自身的因果行为。**

---

## 参考文献

1. Bongard, J., Zykov, V., & Lipson, H. (2006). *Resilient Machines Through Continuous Self-Modeling*. Science 314(5802), 1118–1121. DOI: 10.1126/science.1133687.
2. Kahl, S., Wiese, S., Russwinkel, N., & Kopp, S. (2021). *Towards autonomous artificial agents with an active self: modeling sense of control in situated action*. arXiv:2112.05577.
3. W3C. (2013). *PROV-DM: The PROV Data Model*.
4. OpenTelemetry. *Traces: spans, context, events, links, and status*.
5. Shinn, N. et al. (2023). *Reflexion: Language Agents with Verbal Reinforcement Learning*. arXiv:2303.11366.
6. Kipf, T., van der Pol, E., & Welling, M. (2019). *Contrastive Learning of Structured World Models*. arXiv:1911.12247.
7. Locatello, F. et al. (2020). *Object-Centric Learning with Slot Attention*. arXiv:2006.15055.
8. Barreto, A. et al. (2016). *Successor Features for Transfer in Reinforcement Learning*. arXiv:1606.05312.
9. Bacon, P.-L., Harb, J., & Precup, D. (2016). *The Option-Critic Architecture*. arXiv:1609.05140.
10. Sekar, R. et al. (2020). *Planning to Explore via Self-Supervised World Models*. arXiv:2005.05960.
11. Ellis, K. et al. (2020). *DreamCoder: Growing generalizable, interpretable knowledge with wake-sleep Bayesian program learning*. arXiv:2006.08381.
12. Kalinin, V. / Colony. (2026). *ADR-298: Semantic Assembly — Self-Observation Packet* and associated implementation notes, PRs #566–#569.

### 实现说明

- PR #566 — 绑定证据的 SelfObservationPacket 和显式缺失标记。
- PR #567 — ARC 因果事件投影。
- PR #568 — GraphConsciousnessObserver 身份关联。
- PR #569 — 绑定证据的 NLA 语音与 DualSignature 分歧。
- ADR-298 DecisionGraph 内部判定 — 仅作有限的因果决策归因，不授予执行或宣告解题成功的权限。
