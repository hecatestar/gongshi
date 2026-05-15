# 图片转公式代码提取器

一个本地运行的公式识别工具，支持上传、拖拽或直接粘贴截图，将图片中的数学公式转换为 MathType 兼容代码和 LaTeX 代码，方便复制到 Word、MathType 或 LaTeX 编辑器中使用。

![项目界面截图](assets/screenshot.png)

## 功能特点

- 支持上传图片、拖拽图片和粘贴截图
- 同时生成 MathType 兼容代码和 LaTeX 代码
- 支持选择不同模型服务商
- 支持 Google Gemini、OpenAI、Anthropic Claude、豆包、通义千问、智谱、SiliconFlow、OpenRouter、DeepSeek 和自定义 OpenAI 兼容接口
- 可自定义模型名称和 OpenAI 兼容接口地址
- API Key 只在本机使用，`.env` 会被 Git 忽略

## 使用前准备

你需要先准备：

- Node.js 18 或更高版本
- 至少一个支持图像输入的模型服务商 API Key

## 安装依赖

```bash
npm install
```

## 启动项目

```bash
npm start
```

默认会打开：

```text
http://localhost:3000
```

## 使用方法

1. 在页面中选择模型服务商。
2. 确认或修改模型名称。
3. 如果选择 `OpenAI 兼容接口`，填写对应服务商的接口地址，例如 `https://api.example.com/v1`。
4. 输入所选服务商对应的 API Key。
5. 上传、拖拽或粘贴包含数学公式的截图。
6. 点击 `开始转换`。
7. 在 `MathType` 和 `LaTeX` 之间选择需要的结果并复制。

## 支持的服务商

| 服务商 | 默认模型 | 接口类型 |
| --- | --- | --- |
| Google Gemini | `gemini-2.5-flash` | Gemini `generateContent` |
| OpenAI | `gpt-4.1-mini` | OpenAI Responses API |
| Anthropic Claude | `claude-sonnet-4-5` | Anthropic Messages API |
| 豆包 / 火山方舟 | `doubao-seed-1-6-vision-250815` | OpenAI 兼容 Chat Completions |
| 通义千问 / DashScope | `qwen-vl-plus` | OpenAI 兼容 Chat Completions |
| 智谱 GLM | `glm-4v-flash` | OpenAI 兼容 Chat Completions |
| SiliconFlow | `Qwen/Qwen2.5-VL-72B-Instruct` | OpenAI 兼容 Chat Completions |
| OpenRouter | `openai/gpt-4o-mini` | OpenAI 兼容 Chat Completions |
| DeepSeek | `deepseek-chat` | OpenAI 兼容 Chat Completions |
| 自定义 OpenAI 兼容接口 | 自行填写 | OpenAI 兼容 Chat Completions |

不同服务商的模型名称可能会变化。如果默认模型不可用，请在页面中换成你账号可用的视觉模型。DeepSeek 官方 API 通常是文本模型，截图识别需要模型或兼容接口支持图片输入，否则会失败。

## API Key 配置

推荐直接在页面输入 API Key，这样不会写入代码文件。

如果你希望在本机固定配置，也可以复制 `.env.example` 为 `.env`：

```powershell
Copy-Item .env.example .env
```

然后按需填写：

```env
AUTO_OPEN=true

API_KEY=

GEMINI_MODEL=gemini-2.5-flash
GEMINI_API_KEY=

OPENAI_MODEL=gpt-4.1-mini
OPENAI_API_KEY=

ANTHROPIC_MODEL=claude-sonnet-4-5
ANTHROPIC_API_KEY=

DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
DOUBAO_MODEL=doubao-seed-1-6-vision-250815
DOUBAO_API_KEY=

DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-vl-plus
DASHSCOPE_API_KEY=

ZHIPU_BASE_URL=https://open.bigmodel.cn/api/paas/v4
ZHIPU_MODEL=glm-4v-flash
ZHIPU_API_KEY=

SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_MODEL=Qwen/Qwen2.5-VL-72B-Instruct
SILICONFLOW_API_KEY=

OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_API_KEY=

DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_API_KEY=

OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=
OPENAI_COMPATIBLE_API_KEY=
```

说明：

- `API_KEY` 是通用备用 Key，会用于当前选择的服务商。
- 更推荐使用服务商专属变量，例如 `GEMINI_API_KEY`、`OPENAI_API_KEY`、`ANTHROPIC_API_KEY`。
- `.env` 已经被 `.gitignore` 忽略，不会被提交到 GitHub。

## OpenAI 兼容接口

`OpenAI 兼容接口` 适合支持 Chat Completions 图像输入格式的服务商。豆包、通义千问、智谱、SiliconFlow、OpenRouter、DeepSeek 等预设也使用这一类接口格式。你需要填写：

- 接口地址：通常形如 `https://api.example.com/v1`
- 模型名称：使用该服务商提供的视觉模型名称
- API Key：该服务商的 Key

并不是所有 OpenAI 兼容服务商都支持图像输入。如果请求失败，请确认服务商是否支持带 `image_url` 的 Chat Completions 请求，以及所选模型是否为视觉模型。

## 安全说明

- 不要把自己的 API Key 写进公开代码。
- 不要上传包含隐私或敏感信息的截图。
- 页面输入的 API Key 会发送到本机后端，再由本机后端请求所选服务商。
- 如果把项目部署到公网，请重新设计密钥管理方式，不建议让公开页面直接收集用户 API Key。
- API 使用可能产生费用，费用由 API Key 所属账号承担。

## 常见问题

### 识别结果不准确怎么办？

尽量使用更清晰的截图，减少背景干扰，保证公式完整可见。复杂公式建议复制后再人工检查。

### 必须填写 `.env` 吗？

不必须。你可以只在页面中输入 API Key。`.env` 主要适合自己本机长期使用。

### 任何 API Key 都能用吗？

不是同一个输入框里“所有平台 Key 都混用”。你需要先选择对应服务商，再输入该服务商的 API Key。比如选择豆包就填火山方舟 Key，选择 DeepSeek 就填 DeepSeek Key，选择 Anthropic Claude 就填 Anthropic Key。

### MathType 和 LaTeX 结果为什么不完全一样？

两种格式的表达方式不同，模型会分别生成适合对应场景的代码。使用前建议检查关键符号、上下标和分式结构。

## 技术栈

- Node.js
- Express
- Google Gemini API
- OpenAI Responses API
- Anthropic Messages API
- HTML / CSS / JavaScript

---

# Formula Screenshot to Code

A locally running formula recognition tool that converts mathematical formulas from screenshots into MathType-compatible code and LaTeX code. It is designed for quickly copying recognized formulas into Word, MathType, or LaTeX editors.

## Features

- Upload, drag, or paste formula screenshots
- Generate both MathType-compatible output and LaTeX output
- Choose between multiple AI providers
- Supports Google Gemini, OpenAI, Anthropic Claude, Doubao, Qwen/DashScope, Zhipu GLM, SiliconFlow, OpenRouter, DeepSeek, and custom OpenAI-compatible endpoints
- Customize model names and OpenAI-compatible base URLs
- Keep API keys local with `.env` ignored by Git

## Requirements

- Node.js 18 or later
- At least one API key for a provider/model that supports image input

## Installation

```bash
npm install
```

## Run

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

## How To Use

1. Select a provider on the page.
2. Confirm or edit the model name.
3. If you choose `OpenAI Compatible`, enter the provider base URL.
4. Enter the API key for the selected provider.
5. Upload, drag, or paste a formula screenshot.
6. Click `开始转换`.
7. Choose `MathType` or `LaTeX`, then copy the result.

## Supported Providers

| Provider | Default model | API type |
| --- | --- | --- |
| Google Gemini | `gemini-2.5-flash` | Gemini `generateContent` |
| OpenAI | `gpt-4.1-mini` | OpenAI Responses API |
| Anthropic Claude | `claude-sonnet-4-5` | Anthropic Messages API |
| Doubao / Volcano Ark | `doubao-seed-1-6-vision-250815` | OpenAI-compatible Chat Completions |
| Qwen / DashScope | `qwen-vl-plus` | OpenAI-compatible Chat Completions |
| Zhipu GLM | `glm-4v-flash` | OpenAI-compatible Chat Completions |
| SiliconFlow | `Qwen/Qwen2.5-VL-72B-Instruct` | OpenAI-compatible Chat Completions |
| OpenRouter | `openai/gpt-4o-mini` | OpenAI-compatible Chat Completions |
| DeepSeek | `deepseek-chat` | OpenAI-compatible Chat Completions |
| Custom OpenAI Compatible | User-defined | OpenAI-compatible Chat Completions |

Provider model names may change. If a default model is unavailable, replace it with a vision-capable model available to your account. Official DeepSeek API models are usually text-only; screenshot recognition requires image input support.

## API Key Notes

You can enter the API key directly on the page. The key is not written to project files.

For local repeated use, copy `.env.example` to `.env` and fill in provider-specific keys:

```env
AUTO_OPEN=true

API_KEY=

GEMINI_MODEL=gemini-2.5-flash
GEMINI_API_KEY=

OPENAI_MODEL=gpt-4.1-mini
OPENAI_API_KEY=

ANTHROPIC_MODEL=claude-sonnet-4-5
ANTHROPIC_API_KEY=

DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
DOUBAO_MODEL=doubao-seed-1-6-vision-250815
DOUBAO_API_KEY=

DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-vl-plus
DASHSCOPE_API_KEY=

ZHIPU_BASE_URL=https://open.bigmodel.cn/api/paas/v4
ZHIPU_MODEL=glm-4v-flash
ZHIPU_API_KEY=

SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_MODEL=Qwen/Qwen2.5-VL-72B-Instruct
SILICONFLOW_API_KEY=

OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=openai/gpt-4o-mini
OPENROUTER_API_KEY=

DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_API_KEY=

OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=
OPENAI_COMPATIBLE_API_KEY=
```

The `.env` file is ignored by Git.

## Safety Notes

- Do not commit API keys to public repositories.
- Do not upload screenshots that contain private or sensitive information.
- The API key entered on the page is sent to the local backend and then used to call the selected provider.
- If you deploy this project publicly, redesign the key management flow first.
- API usage may incur costs on the account that owns the selected API key.
