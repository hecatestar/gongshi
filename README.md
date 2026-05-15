# 图片转公式代码提取器

一个本地运行的公式识别工具，支持上传、拖拽或直接粘贴截图，将图片中的数学公式转换为 MathType 兼容代码和 LaTeX 代码，方便复制到 Word、MathType 或 LaTeX 编辑器中使用。

![项目界面截图](assets/screenshot.png)

## 功能特点

- 支持上传图片、拖拽图片和粘贴截图
- 同时生成 MathType 兼容代码和 LaTeX 代码
- 可在页面中切换输出格式并一键复制
- 支持在页面中临时输入任意账号的有效 Gemini API Key
- `.env` 会被 Git 忽略，避免把 API Key 上传到 GitHub

## 使用前准备

你需要先准备：

- Node.js 18 或更高版本
- 任意账号的有效 Gemini API Key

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

1. 在页面的 `API Key` 输入框中输入任意有效的 Gemini API Key。
2. 上传、拖拽或粘贴包含数学公式的截图。
3. 点击 `开始转换`。
4. 在 `MathType` 和 `LaTeX` 之间选择需要的结果。
5. 点击复制按钮，将代码粘贴到 Word、MathType 或 LaTeX 编辑器中。

## API Key 配置

推荐直接在页面输入 API Key，这样不会写入代码文件。当前版本使用 Google Gemini API，因此任意账号的有效 Gemini API Key 都可以使用，但其他服务商的 API Key 不能直接用于 Gemini 接口。

如果你希望在本机固定配置，也可以复制 `.env.example` 为 `.env`：

```powershell
Copy-Item .env.example .env
```

然后填写：

```env
AUTO_OPEN=true
GEMINI_MODEL=gemini-2.5-flash
API_KEY=your_api_key_here
```

`.env` 已经被 `.gitignore` 忽略，不会被提交到 GitHub。

## 安全说明

- 不要把自己的 API Key 写进公开代码。
- 不要上传包含隐私或敏感信息的截图。
- API Key 在页面输入后，会发送到本机后端，再由本机后端请求 Gemini API。
- 如果把项目部署到公网，请重新设计密钥管理方式，不建议让公开页面直接收集用户 API Key。
- Gemini API 可能产生费用，费用由 API Key 所属账号承担。

## 常见问题

### 识别结果不准确怎么办？

尽量使用更清晰的截图，减少背景干扰，保证公式完整可见。复杂公式建议复制后再人工检查。

### 必须填写 `.env` 吗？

不必须。你可以只在页面中输入 API Key。`.env` 主要适合自己本机长期使用。

### 任何 API Key 都能用吗？

任意账号的有效 Gemini API Key 都可以使用，项目不绑定作者自己的 Key，也不限制具体账号。OpenAI、Claude 等其他服务商的 API Key 不能直接用于当前 Gemini 接口。

### MathType 和 LaTeX 结果为什么不完全一样？

两种格式的表达方式不同，模型会分别生成适合对应场景的代码。使用前建议检查关键符号、上下标和分式结构。

## 技术栈

- Node.js
- Express
- Google Gemini API
- HTML / CSS / JavaScript

---

# Formula Screenshot to Code

A locally running formula recognition tool that converts mathematical formulas from screenshots into MathType-compatible code and LaTeX code. It is designed for quickly copying recognized formulas into Word, MathType, or LaTeX editors.

## Features

- Upload, drag, or paste formula screenshots
- Generate both MathType-compatible output and LaTeX output
- Switch between output formats and copy the selected result
- Enter any valid Gemini API key directly in the local web interface
- Keep local `.env` files out of GitHub with `.gitignore`

## Requirements

- Node.js 18 or later
- Any valid Gemini API key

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

1. Enter any valid Gemini API key in the `API Key` field.
2. Upload, drag, or paste a screenshot that contains a math formula.
3. Click `开始转换`.
4. Choose `MathType` or `LaTeX`.
5. Copy the generated code into Word, MathType, or a LaTeX editor.

## API Key Notes

You can enter the API key directly on the page. The key is not written to project files. This version uses the Google Gemini API, so any valid Gemini API key from any account can be used. API keys from other providers cannot be used directly with the Gemini endpoint.

For local repeated use, copy `.env.example` to `.env` and fill in your own key:

```env
AUTO_OPEN=true
GEMINI_MODEL=gemini-2.5-flash
API_KEY=your_api_key_here
```

The `.env` file is ignored by Git.

## Safety Notes

- Do not commit API Keys to public repositories.
- Do not upload screenshots that contain private or sensitive information.
- When entered on the page, the API Key is sent to the local backend and then used to call the Gemini API.
- If you deploy this project publicly, redesign the key management flow first.
- Gemini API usage may incur costs on the account that owns the API Key.
