## PokerNow GPT

<a id="readme-top"></a>

**English** | [简体中文](README.zh-CN.md)

> **Fork notice** — This repository is forked from [linghaoyang/pokernow-gpt](https://github.com/linghaoyang/pokernow-gpt), which is based on the original [pokernow-gpt](https://github.com/csong2022/pokernow-gpt) by [Chen Song](https://github.com/csong2022). Original MIT license and copyright notices are preserved.

![Demo](assets/demo.png)

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#modes">Modes: Auto-play vs Assistant</a></li>
        <li><a href="#why-llm">Why an LLM over GTO?</a></li>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#configuration">Configuration</a></li>
        <li><a href="#running">Running</a></li>
      </ul>
    </li>
    <li><a href="#supported-models">Supported Models</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#acknowledgements">Acknowledgements</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>



<!-- ABOUT THE PROJECT -->
## About The Project

An AI-powered poker assistant for [PokerNow](https://www.pokernow.club) that uses LLMs (ChatGPT, Gemini, etc.) to analyse live games and suggest — or automatically execute — actions.

The bot scrapes the live game page and fetches game logs from PokerNow, building a real-time model of the table:

- Stakes (blinds, game type)
- Your hole cards
- Every player's position, stack size, and actions
- Community cards and current street
- Pot size

This information is structured into a prompt and sent to the configured LLM. The response is parsed into a concrete action (`fold`, `call`, `check`, `raise`, `bet`, or `all-in`). Query history is maintained across a single hand so the model can "remember" previous actions (e.g. who was the preflop aggressor).

A per-session cache tracks opponent stats (VPIP, PFR) and persists them in a local SQLite database. These stats are fed back into future queries to enable personalised exploitative adjustments.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<a id="modes"></a>
### Modes: Auto-play vs Assistant

| | **Auto-play mode** | **Assistant mode** |
|---|---|---|
| Who clicks | The bot | **You** |
| AI role | Makes decisions and executes them | Displays a suggestion; you decide |
| Browser | Headless (hidden) | Visible — connects to your Chrome |
| How to enable | `bot_config.json` → `"assistant_mode": false` | `bot_config.json` → `"assistant_mode": true` |

**Assistant mode overlay** — when it is your turn, a floating widget appears in the top-right corner of the game page:

```
● AI Suggestion (this turn) · hover for reason
🤖  RAISE  8 BB
    (= 16 chips)
```

Hover over the widget to see the one-sentence reasoning. After your turn the widget dims to indicate it is from the previous round.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<a id="why-llm"></a>
### Why an LLM over GTO?

GTO (Game Theory Optimal) strategies are mostly solved for heads-up play and become harder to apply in multi-way pots, which are common at casual online tables.

GTO solvers also cannot incorporate live opponent statistics. By feeding each player's VPIP and PFR into the prompt, the LLM can make exploitative adjustments — for example, widening a call range against a known fish or folding more often against a nit.

As LLMs continue to improve, their poker reasoning will naturally improve alongside them.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

### Built With

* [Node.js][Node-url]
* [Puppeteer][Puppeteer-url]
* [OpenAI SDK][OpenAI-url]
* [Google Generative AI SDK][Google-url]
* [SQLite][SQLite-url]
* [Express][Express-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- GETTING STARTED -->
## Getting Started

<a id="prerequisites"></a>
### Prerequisites

- **Node.js** v18 or higher
- **Google Chrome** — required for assistant mode (default install path on Windows; `/Applications/Google Chrome.app` on macOS)
- An API key for your chosen AI provider: OpenAI, Google AI, a New API gateway, or a Chinese LLM platform (DeepSeek, Qwen, Zhipu, Moonshot, Doubao, …)

---

<a id="installation"></a>
### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/your-username/pokernow-gpt.git
   cd pokernow-gpt
   ```

2. Install dependencies
   ```sh
   npm install
   ```

3. Create a `.env` file in the project root and fill in the key(s) for your provider
   ```env
   # OpenAI / New API gateway
   OPENAI_API_KEY=your_openai_key_here
   NEWAPI_API_KEY=your_newapi_key_here          # provider: NewAPI
   OPENAI_BASE_URL=https://your-gateway/v1      # e.g. New API

   # Chinese LLM platforms (provider: DeepSeek / Qwen / Zhipu / Moonshot / ...)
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
### Configuration

**`app/configs/ai-config.json`** — choose your AI provider and model

```json
{
  "provider": "OpenAI",
  "model_name": "gpt-4o-mini",
  "playstyle": "neutral",
  "base_url": ""
}
```

> `playstyle` options: `"neutral"` · `"aggressive"` · `"passive"` · `"pro"`
>
> `provider` accepts `OpenAI`, `Google`, `NewAPI`, and the Chinese platforms listed under [Supported Models](#supported-models). `base_url` overrides the provider's default endpoint (leave empty to use the default); for `NewAPI` it falls back to `OPENAI_BASE_URL`.

**`app/configs/bot-config.json`** — toggle auto-play vs assistant mode

```json
{
  "debug_mode": 1,
  "query_retries": 2,
  "assistant_mode": true
}
```

**`app/configs/webdriver-config.json`** — browser settings

```json
{
  "default_timeout": 5000,
  "headless_flag": true,
  "use_existing_browser": true,
  "debugging_port": 9222
}
```

> Set `"use_existing_browser": true` together with `"assistant_mode": true` to connect the bot to your own Chrome window instead of opening a hidden one.

---

<a id="running"></a>
### Running

#### Step 1 — Start everything

```sh
npm start                          # prompts for the game ID
npm start -- pgl-xxxxxxxxxxxx      # pass the game ID directly
npm run start:mac                  # macOS (start-chrome.sh)
```

This opens a dedicated Chrome window and starts the bot.

---

#### Step 2 — Provide the PokerNow game ID

Pick any of the following (listed by precedence, highest first):

1. **CLI argument** — `npm start -- pgl-xxxxxxxx`, `npx tsx app/index.ts --game-id=pgl-xxx`, or `-g pgl-xxx`
2. **Environment variable** — `POKERNOW_GAME_ID=pgl-xxx`
3. **Config file** — `app/configs/bot-config.json` → `"game_id": "pgl-xxx"`
4. **Interactive prompt** — when none of the above is set, the terminal asks for the ID

Enter **only the ID part** of the URL — not the full link. For example:

| Full URL | What to type |
|----------|-------------|
| `https://www.pokernow.com/games/pgl-3YEOMYb8pdkfOtoGwyHPQ` | `pgl-3YEOMYb8pdkfOtoGwyHPQ` |

---

#### Step 3 — Sit down in the Chrome window (first time only)

In the Chrome window that opened:
1. Navigate to your PokerNow game URL
2. Click an empty seat → enter your **name** and **stack size** → submit
3. Wait for the host to approve your seat request

> **You only need to do this once per session.** Once you are seated and the host approves, the AI starts monitoring automatically. On your turn, a suggestion appears in the **top-right corner** of the page.

---

#### Option B — Manual steps (advanced)

```sh
# Step 1: open Chrome with the debug port
./start-chrome.sh

# Step 2 (in a new terminal): start the bot
npx tsx app/index.ts
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- SUPPORTED MODELS -->
## Supported Models

`ai-config.json` selects the platform via `provider`; `model_name` picks the model. All Chinese platforms use the OpenAI-compatible protocol, so they share the same code path and accept any model name available on your account.

| Provider | Default endpoint | Key env var(s) | Example models |
|----------|------------------|----------------|----------------|
| `OpenAI` | official | `OPENAI_API_KEY` | `gpt-3.5-turbo` · `gpt-4-turbo` · `gpt-4o` · `gpt-4o-mini` |
| `Google` | official | `GOOGLEAI_API_KEY` | `gemini-1.5-flash` · `gemini-1.0-pro` · `gemini-1.5-pro` |
| `NewAPI` | `OPENAI_BASE_URL` | `NEWAPI_API_KEY` | any model on your gateway |
| `DeepSeek` | `https://api.deepseek.com/v1` | `DEEPSEEK_API_KEY` | `deepseek-chat` · `deepseek-reasoner` |
| `Qwen` | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `DASHSCOPE_API_KEY` · `QWEN_API_KEY` | `qwen-max` · `qwen-plus` · `qwen-turbo` |
| `Zhipu` | `https://open.bigmodel.cn/api/paas/v4` | `ZHIPU_API_KEY` · `GLM_API_KEY` | `glm-4-plus` · `glm-4-air` · `glm-4-flash` |
| `Moonshot` | `https://api.moonshot.cn/v1` | `MOONSHOT_API_KEY` | `moonshot-v1-8k` · `moonshot-v1-32k` · `moonshot-v1-128k` |
| `Doubao` | `https://ark.cn-beijing.volces.com/api/v3` | `ARK_API_KEY` · `DOUBAO_API_KEY` | `doubao-pro-32k` · `doubao-pro-128k` |
| `Hunyuan` | `https://api.hunyuan.cloud.tencent.com/v1` | `HUNYUAN_API_KEY` | `hunyuan-pro` · `hunyuan-turbo` · `hunyuan-standard` |
| `Baichuan` | `https://api.baichuan-ai.com/v1` | `BAICHUAN_API_KEY` | `Baichuan4` · `Baichuan3-Turbo` |
| `Spark` | `https://spark-api-open.xf-yun.com/v1` | `SPARK_API_KEY` | `4.0Ultra` · `generalv3.5` · `lite` |
| `MiniMax` | `https://api.minimax.chat/v1` | `MINIMAX_API_KEY` | `MiniMax-Text-01` · `abab6.5s-chat` |
| `SiliconFlow` | `https://api.siliconflow.cn/v1` | `SILICONFLOW_API_KEY` | `deepseek-ai/DeepSeek-V3` · `Qwen/Qwen2.5-72B-Instruct` |
| `StepFun` | `https://api.stepfun.com/v1` | `STEPFUN_API_KEY` | `step-2-16k` · `step-1-8k` |

> **Recommended:** `gpt-4o-mini` or `deepseek-chat` — best balance of speed, cost, and quality for in-game decisions.

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- ACKNOWLEDGEMENTS -->
## Acknowledgements

This project is based on the original [pokernow-gpt](https://github.com/csong2022/pokernow-gpt) by [Chen Song](https://github.com/csong2022).

Key additions in this fork:
- **Assistant mode** — AI suggestions displayed as an in-page overlay instead of auto-clicking
- **Connect to existing Chrome** — attach to your own browser via Chrome DevTools Protocol
- Hover-to-reveal reasoning on the suggestion widget
- Chip equivalent displayed alongside BB amounts
- Performance improvements (parallel log/hand fetching, removed unnecessary delays)
- Bug fixes for mid-hand join and log failure edge cases

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under the MIT License. See `LICENSE` for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

Project Link: [https://github.com/linghaoyang/pokernow-gpt](https://github.com/linghaoyang/pokernow-gpt)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS -->
[Node-url]: https://nodejs.org/en
[Express-url]: https://expressjs.com/
[Puppeteer-url]: https://pptr.dev/
[SQLite-url]: https://www.sqlite.org/
[OpenAI-url]: https://platform.openai.com/docs
[Google-url]: https://ai.google.dev/
