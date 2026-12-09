## PokerNow GPT（简体中文）

<a id="readme-top"></a>

[English](README.md) | **简体中文**

> **Fork 说明** —— 本项目 fork 自 [linghaoyang/pokernow-gpt](https://github.com/linghaoyang/pokernow-gpt)，其原始项目为 [Chen Song](https://github.com/csong2022) 的 [pokernow-gpt](https://github.com/csong2022/pokernow-gpt)。原始 MIT 协议与版权声明均予保留。

![Demo](assets/demo.png)

<!-- 目录 -->
<details>
  <summary>目录</summary>
  <ol>
    <li>
      <a href="#about-the-project">项目简介</a>
      <ul>
        <li><a href="#modes">两种模式：自动操作 vs 助手模式</a></li>
        <li><a href="#why-llm">为什么用 LLM 而不是 GTO？</a></li>
        <li><a href="#built-with">技术栈</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">快速开始</a>
      <ul>
        <li><a href="#prerequisites">环境要求</a></li>
        <li><a href="#installation">安装</a></li>
        <li><a href="#configuration">配置</a></li>
        <li><a href="#running">运行</a></li>
      </ul>
    </li>
    <li><a href="#supported-models">支持的模型</a></li>
    <li><a href="#license">开源协议</a></li>
    <li><a href="#acknowledgements">致谢</a></li>
    <li><a href="#contact">联系方式</a></li>
  </ol>
</details>



<!-- 项目简介 -->
## <a id="about-the-project"></a>项目简介

一个基于 AI 的 [PokerNow](https://www.pokernow.club) 德州扑克助手，使用 LLM（ChatGPT、Gemini、通义千问、DeepSeek 等）分析实时牌局，给出操作建议——或者自动执行操作。

Bot 会抓取实时游戏页面并从 PokerNow 拉取牌局日志，构建桌面的实时模型：

- 注额（盲注、游戏类型）
- 你的手牌
- 每位玩家的位置、筹码量和动作
- 公共牌与当前街
- 底池大小

这些信息会被组织成提示词发送给所配置的 LLM，模型的回复会被解析为具体操作（`fold`、`call`、`check`、`raise`、`bet` 或 `all-in`）。同一手牌内的查询历史会被保留，让模型能够"记住"之前的动作（例如谁是翻前加注者）。

每个会话的缓存会跟踪对手统计（VPIP、PFR）并持久化到本地 SQLite 数据库，这些统计会反馈到后续查询中，用于个性化的针对性调整。

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

---

<a id="modes"></a>
### 两种模式：自动操作 vs 助手模式

| | **自动操作模式** | **助手模式** |
|---|---|---|
| 谁点击按钮 | Bot | **你** |
| AI 的角色 | 做决策并自动执行 | 只显示建议，由你决定 |
| 浏览器 | 无头模式（隐藏） | 可见——连接到你的 Chrome |
| 如何启用 | `bot_config.json` → `"assistant_mode": false` | `bot_config.json` → `"assistant_mode": true` |

**助手模式浮窗** —— 轮到你行动时，游戏页面右上角会出现一个浮动组件：

```
● AI Suggestion (this turn) · hover for reason
🤖  RAISE  8 BB
    (= 16 chips)
```

将鼠标悬停在浮窗上可查看一句话的决策理由。你的回合结束后，浮窗会变暗，表示它来自上一轮。

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

---

<a id="why-llm"></a>
### 为什么用 LLM 而不是 GTO？

GTO（博弈论最优）策略大多只针对单挑局面求解，在多人底池中很难直接套用，而休闲线上牌桌恰恰以多人底池为主。

GTO 求解器也无法纳入实时的对手统计数据。通过把每位玩家的 VPIP 和 PFR 喂给提示词，LLM 可以做出针对性调整——例如对已知的"鱼"玩家放宽跟注范围，或对"岩石"玩家更频繁地弃牌。

随着 LLM 的持续进步，它们的扑克推理能力也会自然而然地随之提升。

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

---

### <a id="built-with"></a>技术栈

* [Node.js][Node-url]
* [Puppeteer][Puppeteer-url]
* [OpenAI SDK][OpenAI-url]
* [Google Generative AI SDK][Google-url]
* [SQLite][SQLite-url]
* [Express][Express-url]

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>



<!-- 快速开始 -->
## <a id="getting-started"></a>快速开始

<a id="prerequisites"></a>
### 环境要求

- **Node.js** v18 或更高版本
- **Google Chrome** —— 助手模式必需（Windows 为默认安装路径；macOS 为 `/Applications/Google Chrome.app`）
- 你所选 AI 平台的 API Key：OpenAI、Google AI、New API 网关，或国内大模型平台（DeepSeek、通义千问、智谱、Moonshot、豆包等）

---

<a id="installation"></a>
### 安装

1. 克隆仓库
   ```sh
   git clone https://github.com/your-username/pokernow-gpt.git
   cd pokernow-gpt
   ```

2. 安装依赖
   ```sh
   npm install
   ```

3. 在项目根目录创建 `.env` 文件，填入对应平台的 Key
   ```env
   # OpenAI / New API 网关
   OPENAI_API_KEY=your_openai_key_here
   NEWAPI_API_KEY=your_newapi_key_here          # provider: NewAPI
   OPENAI_BASE_URL=https://your-gateway/v1      # 例如 New API 网关

   # 国内大模型平台（provider: DeepSeek / Qwen / Zhipu / Moonshot / ...）
   DEEPSEEK_API_KEY=
   DASHSCOPE_API_KEY=
   ZHIPU_API_KEY=
   MOONSHOT_API_KEY=
   ARK_API_KEY=
   HUNYUAN_API_KEY=
   BAICHUAN_API_KEY=
   SPARK_API_KEY=
   MINIMAX_API_KEY=
   SILICONFLOW_API_KEY=
   STEPFUN_API_KEY=

   # Google AI
   GOOGLEAI_API_KEY=your_google_key_here
   ```

---

<a id="configuration"></a>
### 配置

**`app/configs/ai-config.json`** —— 选择 AI 平台与模型

```json
{
  "provider": "OpenAI",
  "model_name": "gpt-4o-mini",
  "playstyle": "neutral",
  "base_url": ""
}
```

> `playstyle` 可选值：`"neutral"` · `"aggressive"` · `"passive"` · `"pro"`
>
> `provider` 支持 `OpenAI`、`Google`、`NewAPI` 以及[支持的模型](#supported-models)中列出的国内平台。`base_url` 会覆盖平台的默认端点（留空则使用默认值）；对 `NewAPI` 而言，留空时回退到 `OPENAI_BASE_URL`。

**`app/configs/bot-config.json`** —— 切换自动操作 / 助手模式

```json
{
  "debug_mode": 1,
  "query_retries": 2,
  "assistant_mode": true
}
```

**`app/configs/webdriver-config.json`** —— 浏览器设置

```json
{
  "default_timeout": 5000,
  "headless_flag": true,
  "use_existing_browser": true,
  "debugging_port": 9222
}
```

> 同时设置 `"use_existing_browser": true` 与 `"assistant_mode": true`，Bot 会连接到你自己打开的 Chrome 窗口，而不是另开一个隐藏窗口。

---

<a id="running"></a>
### 运行

#### 第 1 步 —— 启动

```sh
npm start                          # 交互输入游戏 ID
npm start -- pgl-xxxxxxxxxxxx      # 直接传入游戏 ID
npm run start:mac                  # macOS（start-chrome.sh）
```

该命令会打开一个专用 Chrome 窗口并启动 Bot。

---

#### 第 2 步 —— 提供 PokerNow 游戏 ID

任选以下方式（按优先级从高到低）：

1. **命令行参数** —— `npm start -- pgl-xxxxxxxx`、`npx tsx app/index.ts --game-id=pgl-xxx` 或 `-g pgl-xxx`
2. **环境变量** —— `POKERNOW_GAME_ID=pgl-xxx`
3. **配置文件** —— `app/configs/bot-config.json` → `"game_id": "pgl-xxx"`
4. **交互输入** —— 以上都未设置时，终端会提示输入 ID

只输入 URL 中的 **ID 部分**，不要输入完整链接。例如：

| 完整 URL | 应输入的内容 |
|----------|-------------|
| `https://www.pokernow.com/games/pgl-3YEOMYb8pdkfOtoGwyHPQ` | `pgl-3YEOMYb8pdkfOtoGwyHPQ` |

---

#### 第 3 步 —— 在 Chrome 窗口中坐下（仅首次需要）

在打开的 Chrome 窗口中：
1. 进入你的 PokerNow 游戏页面
2. 点击空座位 → 输入**名字**和**筹码量** → 提交
3. 等待主持人批准你的入座申请

> **每个会话只需执行一次。** 入座并被主持人批准后，AI 会自动开始监控。轮到你行动时，页面**右上角**会出现操作建议。

---

#### 方式 B —— 手动分步（进阶）

```sh
# 第 1 步：用调试端口打开 Chrome
./start-chrome.ps1    # Windows
./start-chrome.sh     # macOS

# 第 2 步（在新终端中）：启动 Bot
npx tsx app/index.ts
```

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>



<!-- 支持的模型 -->
## <a id="supported-models"></a>支持的模型

`ai-config.json` 通过 `provider` 选择平台，通过 `model_name` 选择模型。所有国内平台均使用 OpenAI 兼容协议，走同一条代码路径，并接受你账号下可用的任意模型名。

| Provider | 默认端点 | Key 环境变量 | 示例模型 |
|----------|----------|--------------|----------|
| `OpenAI` | 官方 | `OPENAI_API_KEY` | `gpt-3.5-turbo` · `gpt-4-turbo` · `gpt-4o` · `gpt-4o-mini` |
| `Google` | 官方 | `GOOGLEAI_API_KEY` | `gemini-1.5-flash` · `gemini-1.0-pro` · `gemini-1.5-pro` |
| `NewAPI` | `OPENAI_BASE_URL` | `NEWAPI_API_KEY` | 网关上任意模型 |
| `DeepSeek` | `https://api.deepseek.com/v1` | `DEEPSEEK_API_KEY` | `deepseek-chat` · `deepseek-reasoner` |
| `Qwen`（通义千问） | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `DASHSCOPE_API_KEY` · `QWEN_API_KEY` | `qwen-max` · `qwen-plus` · `qwen-turbo` |
| `Zhipu`（智谱） | `https://open.bigmodel.cn/api/paas/v4` | `ZHIPU_API_KEY` · `GLM_API_KEY` | `glm-4-plus` · `glm-4-air` · `glm-4-flash` |
| `Moonshot`（Kimi） | `https://api.moonshot.cn/v1` | `MOONSHOT_API_KEY` | `moonshot-v1-8k` · `moonshot-v1-32k` · `moonshot-v1-128k` |
| `Doubao`（豆包） | `https://ark.cn-beijing.volces.com/api/v3` | `ARK_API_KEY` · `DOUBAO_API_KEY` | `doubao-pro-32k` · `doubao-pro-128k` |
| `Hunyuan`（混元） | `https://api.hunyuan.cloud.tencent.com/v1` | `HUNYUAN_API_KEY` | `hunyuan-pro` · `hunyuan-turbo` · `hunyuan-standard` |
| `Baichuan`（百川） | `https://api.baichuan-ai.com/v1` | `BAICHUAN_API_KEY` | `Baichuan4` · `Baichuan3-Turbo` |
| `Spark`（讯飞星火） | `https://spark-api-open.xf-yun.com/v1` | `SPARK_API_KEY` | `4.0Ultra` · `generalv3.5` · `lite` |
| `MiniMax` | `https://api.minimax.chat/v1` | `MINIMAX_API_KEY` | `MiniMax-Text-01` · `abab6.5s-chat` |
| `SiliconFlow`（硅基流动） | `https://api.siliconflow.cn/v1` | `SILICONFLOW_API_KEY` | `deepseek-ai/DeepSeek-V3` · `Qwen/Qwen2.5-72B-Instruct` |
| `StepFun`（阶跃星辰） | `https://api.stepfun.com/v1` | `STEPFUN_API_KEY` | `step-2-16k` · `step-1-8k` |

> **推荐：** `gpt-4o-mini` 或 `deepseek-chat` —— 在速度、成本与牌局决策质量之间平衡最佳。

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>



<!-- 致谢 -->
## <a id="acknowledgements"></a>致谢

本项目基于 [Chen Song](https://github.com/csong2022) 的原始项目 [pokernow-gpt](https://github.com/csong2022/pokernow-gpt)。

本分支的主要新增内容：
- **助手模式** —— AI 建议以页面浮窗形式展示，而不是自动点击
- **连接已有 Chrome** —— 通过 Chrome DevTools Protocol 附着到你自己的浏览器
- 建议浮窗支持悬停查看决策理由
- 在 BB 金额旁同时显示筹码等效值
- 性能优化（并行拉取日志/手牌，移除不必要的延迟）
- 修复了中途加入牌局和日志拉取失败等边界情况的问题

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

<!-- 开源协议 -->
## <a id="license"></a>开源协议

本项目基于 MIT 协议发布，详见 `LICENSE` 文件。

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

<!-- 联系方式 -->
## <a id="contact"></a>联系方式

项目链接：[https://github.com/linghaoyang/pokernow-gpt](https://github.com/linghaoyang/pokernow-gpt)

<p align="right">(<a href="#readme-top">返回顶部</a>)</p>

<!-- MARKDOWN LINKS -->
[Node-url]: https://nodejs.org/en
[Express-url]: https://expressjs.com/
[Puppeteer-url]: https://pptr.dev/
[SQLite-url]: https://www.sqlite.org/
[OpenAI-url]: https://platform.openai.com/docs
[Google-url]: https://ai.google.dev/
