# 《民国人生》内容创作 Schema、文本语法与去公文体写作指南

版本：`3.0.0 / design-v3.0.0 / schema-7`

用途：为全部内容创作者、脚本校验器与文字版/正式版引擎提供统一的数据结构契约、动态性别文本解析语法，以及**彻底根除“审校免责声明体”的民国写实写作标准**。

---

## 一、核心内容实体的标准 Schema

所有进入 `src/content/` 的数据模块必须遵守以下规范字段（由 `scripts/audit-content-quality.mjs` 自动校验）：

### 1.1 年度行动（`ActionDef`）

```js
{
  id: "f03-silk-grade-check",          // 全局唯一 kebab-case ID
  name: "挑拣新茧送行验级",              // 第一人称可执行动词短语，≤ 18 字，无括号元说明
  category: "livelihood",              // urgent | livelihood | people | growth | project
  spirit: 3,                           // 消耗精神（1..5）或恢复（-3..-1）
  families: ["jiangnansilkwater"],     // 可选作用域
  routes: ["jiangnan-silk-sideline"],  // 可选作用域
  domains: ["D03"],                    // 规范领域键
  minAge: 14, maxAge: 68,              // 显式年龄范围
  minYear: 1920, maxYear: 1949,        // 民国专属动作必须显式标 maxYear <= 1949！
  post1949Choices: null,               // 1949 后动作必须显式标地域数组
  gate: { craft: 20 },                 // 可选前置门槛
  delta: { craft: 2, money: 2, health: -1 },
  economyDelta: { cash: 1.4, grain: 0 }, // 可选精细账本变动
  contactEffects: { f03_lu_qiaoyun: { relation: 2 } },
  projectKind: "startup",              // 可选：同时推进同类个人企划进度
  channels: ["conversation"],          // 可选：开启信息渠道
  note: "茧行压价常见，挑净黄斑茧再称重，能多保住几分现钱，却也更耗眼力。", // 角色视角人话说明
  isSynthetic: true                    // 元数据标记，绝不拼进正文
}
```

### 1.2 关键抉择（`DecisionDef`）与选项（`OptionDef`）

```js
{
  id: "f03-water-dispute-1929",
  title: "圩田争水次，帮哪一头",
  prompt: "连旱半月，南埂两户为今夜放水先后吵到了水口。经手人拉你带着旧水册去作个见证。",
  year: 1929,                          // 或 yearByAge / minYear+maxYear / triggerCondition
  families: ["jiangnansilkwater"],
  urgency: "normal",                   // critical(不顺延) | normal(可顺延次年防堆叠)
  options: [
    {
      id: "verify-ledger",
      label: "搬出上轮旧水册，当场按次核对",
      delta: { mind: 2, fame: 2, relation: -1 },
      economyDelta: { cash: 0 },
      contactEffects: { f03_water_keeper: { relation: 6 } },
      credentialGrant: "f03-water-ledger-witness", // 授予跨领域转入凭据！
      careerApplication: {                         // 可选：触发通用跨领域申请队列
        targetDomainKey: "D06",
        targetRouteKey: "guanzhong-farmwater",
        introducerId: "f03_water_keeper"
      },
      workArrangementAction: null,                 // 可选：on-leave | awaiting-shift | reduced-hours | ended
      echo: "f03:water:verify",
      fact: "1929 年携旧水册到水口逐户核清轮次，得罪了抢水户，却让管水人记住了你的细心。",
      endingFact: true
    }
  ]
}
```

> **硬性反假抉择规则**：每个选项必须在 `delta / economyDelta / contactEffects / subjectEffects / route / workArrangementAction / careerApplication / enterpriseStart / projectStart / publicEffect / post1949Choice / relationshipEntry / credentialGrant` 中产生**实质可观察状态变更**；凡文案宣称“离岗/退出/停工/辞职/闭店”的选项，必须绑定 `workArrangementAction: "ended"` 或关闭企业/切换路线逻辑，绝不允许假退出。

### 1.3 生活场景与回响（`SceneDef`）

```js
{
  id: "f03-silk-rain-damage",
  title: "梅雨返潮，茧筐生斑",
  bucket: "livelihood",                // family | livelihood | region | post1949 | relation | health | era | enterprise | echo
  text: "...",                         // 男性或中性通用正文
  textByGender: { 女: "...", 男: "..." }, // 涉及性别处境差异时必须双写非换词变体
  families: ["jiangnansilkwater"],
  maxYear: 1949,                       // 民国场景强制声明 maxYear <= 1949
  priority: 22,
  delta: { craft: 1 },                 // 禁止大批量零状态变化模板
  economyDelta: { toolsAndStock: -1 },
  requiresEchoes: [],
  sourceIds: ["SRC-F03-SILK"],
  isSynthetic: true
}
```

### 1.4 时代锚点（`EraAnchorDef`）

```js
{
  id: "era-hk-marriage-reform-1971",
  year: 1971,
  eraScope: "香港",
  post1949Choices: ["hong-kong"],
  evidenceLevel: "A",                  // A(史实锚点) | B(研究性解释)
  title: "香港施行新婚姻制度改革",
  knownThrough: ["newspaper", "books", "conversation"],
  knownText: "报上连日登着新例细则，旧式纳妾与未登记婚约今后不再受新法承认，街坊茶楼里议论不休。",
  unknownText: "街坊几户人家忽然忙着去补办登记、重立家产字据，你一时说不清是哪条新例落了地。",
  economyShock: null,                  // 可选：触发当年通胀/物价波动
  decisionId: null,                    // 可选：挂接可交互应对抉择
  historySource: { label: "香港政府档案处：囍存档案", url: "https://www.grs.gov.hk/ws/online/wedding/sc/sec2/index.html" }
}
```

---

## 二、动态文本解析语法（根除性别与岗位错配）

任何需要按当前角色身份动态渲染的文案，统一通过 `resolveText(state, template)` 解析，禁止硬编码男性档案：

- `{role}` / `{workplace}` / `{employer}` / `{supervisor}` / `{colleague}` / `{publicPerson}`：自动读取 `routeCareerProfileFor(state, routeKey)`（严格按 `state.identity.gender` 先查 `routeCareerProfilesByGender[routeKey][gender]`）；
- `{name}` / `{place}` / `{mother}` / `{father}` / `{spouse}`：读取当前实际活着的或最后确认的具名实体；
- 若某段文本因性别存在不同入口、工资、社会阻力或身体处境，**禁止仅靠 `{role}` 槽位敷衍**，必须提供 `textByGender: { 男, 女 }` 写出不同细节。

---

## 三、正文彻底去“免责声明体”写作指南（核心文风红线）

### 3.1 为什么必须彻底清洗“公文免责体”？

早期原型为了自证合规，在玩家看得见的地名、单位名、选项提示与叙事正文里塞进了大量“向外部审核员喊话”的元文本，导致玩家读起来像在看一份《AI 伦理免责说明书》，瞬间出戏。

### 3.2 正文零容忍禁用词表（由 `audit-content-quality.mjs` 自动拦截）

以下词汇**只允许出现在后台元数据、开局弹窗声明和独立「史料与虚构声明」抽屉**，在玩家可见的**地名、组织名、行动名称与提示、抉择标题与选项、场景正文、内心独白与终局传记**中必须保持 **`0` 命中**：

- `合成`（如“苏北合成运河堤乡”“重庆合成诊疗点” → 改为自然民国地名/铺号“苏北运河堤乡”“重庆江北惠安诊疗点”）
- `（虚构）` / `虚构` / `本作合成`（如“地方公共事务社（虚构）” → 改为自然社团名“清河夜读互助社”“江城工友互济会”，在资料抽屉统一标注来源为虚构创作）
- `不提供现实` / `操作教程` / `诊断建议` / `非现实剂量` / `不构成建议`
- `系统不设置` / `系统不会` / `道德失败` / `终局标签` / `自动生成` / `游戏只记录` / `不冒充真实` / `不替代外部终审` / `未知仍为未知，未付款仍为欠付`（禁止把规则口号原封不动贴进故事结尾！）
- **策划文档腔与元规则说教禁用词（`v4.1.0` 真实试玩增补）**：`独立主体` / `具体主体` / `不同主体` / `任何主体` / `抽象数值` / `关系值` / `关系账`（统一称「人情」） / `补成戏剧` / `档案只证明` / `健康叙事` / `代签决定` / `不是必须获得的资源` / `主角` / `授权字段` / `不等于自动` / `不自动带来` / `不自动回答` / `不会自动赔偿` / `不自动等于` / `泛泛“陪家人”` / `成年以后会转入` / `保留未知`（一律改为自然写实的民国生活表达，绝不向玩家宣读策划规则）。

### 3.3 正反文风示范对照

| 场景类型 | ❌ 旧版“公文免责体”（禁止） | ✅ v3.0.0 民国写实叙事（标准） |
| --- | --- | --- |
| 地名与组织 | 汉口合成江汉河街 · 合成地方公共事务社（虚构） | 汉口江汉河街 · 汉皋夜读互助社 |
| 行动说明 | 核一班工作、工时、领用物与交接。只取得本次实际结果，不自动获得资格、付款或他人同意。 | 清点当班领料与工票，趁账房还没落锁把少算的两角夜班费问个明白。 |
| 医疗行动 | 这不是现实诊断建议；症状、请假、诊治和补交期限分别处理，不用意志力取消身体后果。 | 咳嗽拖了半月不见轻，揣上两个银元去街口诊所把个脉，大夫若叫歇班，也只好先向掌柜告假。 |
| 场景正文 | 你以“挡车工”身份在纱厂处理“拖欠工资的书面答复”。没有取得的工资、资格仍标为未取得；当年成本进入生活账。 | 发薪日过了三天，账房窗口依旧挂着“款未拨下”的木牌。你拉着同班阿巧把工票摊在窗台上，管事皱眉推说下月初一补齐，只肯在票背画个押。晚风凉得很，灶上的米缸已经见了底。 |
| 内心独白 | 我最担心的不是“健康少了几点”，而是这场病会不会让接下来的工钱断掉。 | 胸口闷得发紧，药铺那副抓药的价钱顶我四天工钱；要是真躺倒半个月，下月房东可不会听人讲情面。 |

### 3.4 情境化内心独白写作规范（告别 7 句复读）

`inner-voice.js` 按“**当年头号触动事件（丧亲 / 失联 / 金圆券暴贬 / 失业离岗 / 新婚或争执 / 企划突破 / 跨领域入行 / 重病 / 异地初抵 / 晚年交接）× 角色当下家计松紧 × 年龄阶段**”组合抽取，内置至少 **80+ 句**各具温度与克制感的民国口语内心独白，确保单局 80 年内心独白去重率 **`≥ 85%`**。
