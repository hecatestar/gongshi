const express = require("express");
const path = require("path");
const dotenv = require("dotenv");

if (process.pkg) {
  process.chdir(path.dirname(process.execPath));
}

const envPath = path.join(process.cwd(), ".env");
dotenv.config({ path: envPath });

const GENERIC_API_KEY = process.env.API_KEY || "";
const PROVIDER_CONFIG = {
  gemini: {
    label: "Google Gemini",
    kind: "gemini",
    defaultModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    apiKey: process.env.GEMINI_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  openai: {
    label: "OpenAI",
    kind: "openai-responses",
    defaultModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    apiKey: process.env.OPENAI_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  anthropic: {
    label: "Anthropic Claude",
    kind: "anthropic",
    defaultModel: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5",
    apiKey: process.env.ANTHROPIC_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  doubao: {
    label: "豆包 / 火山方舟",
    kind: "openai-compatible",
    defaultModel: process.env.DOUBAO_MODEL || "doubao-seed-1-6-vision-250815",
    defaultBaseUrl: process.env.DOUBAO_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3",
    apiKey: process.env.DOUBAO_API_KEY || process.env.ARK_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  qwen: {
    label: "通义千问 / DashScope",
    kind: "openai-compatible",
    defaultModel: process.env.QWEN_MODEL || process.env.DASHSCOPE_MODEL || "qwen-vl-plus",
    defaultBaseUrl: process.env.QWEN_BASE_URL || process.env.DASHSCOPE_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
    apiKey: process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  zhipu: {
    label: "智谱 GLM",
    kind: "openai-compatible",
    defaultModel: process.env.ZHIPU_MODEL || "glm-4v-flash",
    defaultBaseUrl: process.env.ZHIPU_BASE_URL || "https://open.bigmodel.cn/api/paas/v4",
    apiKey: process.env.ZHIPU_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  siliconflow: {
    label: "SiliconFlow",
    kind: "openai-compatible",
    defaultModel: process.env.SILICONFLOW_MODEL || "Qwen/Qwen2.5-VL-72B-Instruct",
    defaultBaseUrl: process.env.SILICONFLOW_BASE_URL || "https://api.siliconflow.cn/v1",
    apiKey: process.env.SILICONFLOW_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  openrouter: {
    label: "OpenRouter",
    kind: "openai-compatible",
    defaultModel: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
    defaultBaseUrl: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  },
  deepseek: {
    label: "DeepSeek",
    kind: "openai-compatible",
    defaultModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    defaultBaseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
    apiKey: process.env.DEEPSEEK_API_KEY || GENERIC_API_KEY,
    supportsImages: false,
    note: "DeepSeek 官方 API 通常为文本模型；截图识别需要其模型/接口支持图片输入。"
  },
  "openai-compatible": {
    label: "OpenAI Compatible",
    kind: "openai-compatible",
    defaultModel: process.env.OPENAI_COMPATIBLE_MODEL || "",
    defaultBaseUrl: process.env.OPENAI_COMPATIBLE_BASE_URL || "https://api.openai.com/v1",
    apiKey: process.env.OPENAI_COMPATIBLE_API_KEY || GENERIC_API_KEY,
    supportsImages: true
  }
};

const SUPPORTED_PROVIDERS = Object.keys(PROVIDER_CONFIG);
const PROMPT = `你是一个识别图像中数学公式的专家。请提取这张图片中的数学公式，并同时生成两种输出：

1. MathType：可直接兼容并粘贴到 Word 的 MathType 中的公式代码，优先输出干净、标准的 MathML；如果无法可靠生成 MathML，可输出 MathType 兼容的公式代码。
2. LaTeX：标准 LaTeX 数学公式代码，只输出公式本身，不要包裹美元符号，不要 Markdown，不要解释。

必须严格按照下面的标签格式输出，标签之外不要有任何文字：
<MATHTYPE>
MathType 代码
</MATHTYPE>
<LATEX>
LaTeX 代码
</LATEX>`;

function cleanCode(value) {
  return String(value || "")
    .trim()
    .replace(/^```(?:xml|html|latex|tex|mathml)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractTaggedValue(text, tagName) {
  const pattern = new RegExp(`<${tagName}>\\s*([\\s\\S]*?)\\s*<\\/${tagName}>`, "i");
  const match = String(text || "").match(pattern);
  return match ? cleanCode(match[1]) : "";
}

function parseConversionResult(text) {
  const raw = cleanCode(text);
  const mathType = extractTaggedValue(raw, "MATHTYPE");
  const latex = extractTaggedValue(raw, "LATEX");

  if (mathType || latex) {
    return { mathType, latex, raw };
  }

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const data = JSON.parse(jsonMatch[0]);
      return {
        mathType: cleanCode(data.mathType || data.mathtype || data.mathml || data.MathType),
        latex: cleanCode(data.latex || data.LaTeX || data.tex),
        raw
      };
    } catch (err) {
      // Fall back to the previous single-output behavior below.
    }
  }

  return {
    mathType: raw,
    latex: "",
    raw
  };
}

function normalizeProvider(provider) {
  return SUPPORTED_PROVIDERS.includes(provider) ? provider : "gemini";
}

function normalizeBaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function normalizeGeminiModel(model) {
  return String(model || "").trim().replace(/^models\//, "");
}

function getProviderSettings(body) {
  const provider = normalizeProvider(body?.provider);
  const config = PROVIDER_CONFIG[provider];
  const apiKey = String(body?.apiKey || config.apiKey || "").trim();
  const model = String(body?.model || config.defaultModel || "").trim();
  const baseUrl = config.kind === "openai-compatible"
    ? normalizeBaseUrl(body?.baseUrl || config.defaultBaseUrl)
    : "";

  return {
    provider,
    kind: config.kind,
    label: config.label,
    apiKey,
    model,
    baseUrl,
    supportsImages: config.supportsImages,
    note: config.note || ""
  };
}

function getOpenAIResponseText(data) {
  if (typeof data?.output_text === "string") {
    return data.output_text;
  }

  if (Array.isArray(data?.output)) {
    return data.output
      .flatMap((item) => Array.isArray(item.content) ? item.content : [])
      .map((content) => {
        if (typeof content?.text === "string") return content.text;
        if (typeof content?.content === "string") return content.content;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }

  return "";
}

function getChatCompletionText(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string") {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function getAnthropicText(data) {
  if (!Array.isArray(data?.content)) {
    return "";
  }
  return data.content
    .map((part) => part?.type === "text" ? part.text : "")
    .filter(Boolean)
    .join("\n");
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`${response.status} ${text}`);
  }

  return text ? JSON.parse(text) : {};
}

async function convertWithGemini({ apiKey, model, imageBase64, mimeType }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(normalizeGeminiModel(model))}:generateContent`;
  const data = await fetchJson(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: PROMPT },
            {
              inline_data: {
                mime_type: mimeType,
                data: imageBase64
              }
            }
          ]
        }
      ]
    })
  });

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function convertWithOpenAI({ apiKey, model, imageBase64, mimeType }) {
  const data = await fetchJson("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: PROMPT },
            {
              type: "input_image",
              image_url: `data:${mimeType};base64,${imageBase64}`,
              detail: "high"
            }
          ]
        }
      ]
    })
  });

  return getOpenAIResponseText(data);
}

async function convertWithAnthropic({ apiKey, model, imageBase64, mimeType }) {
  const data = await fetchJson("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mimeType,
                data: imageBase64
              }
            },
            { type: "text", text: PROMPT }
          ]
        }
      ]
    })
  });

  return getAnthropicText(data);
}

async function convertWithOpenAICompatible({ apiKey, model, baseUrl, imageBase64, mimeType }) {
  const data = await fetchJson(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
                detail: "high"
              }
            }
          ]
        }
      ],
      temperature: 0
    })
  });

  return getChatCompletionText(data);
}

async function convertFormula(settings, imageBase64, mimeType) {
  const request = {
    apiKey: settings.apiKey,
    model: settings.model,
    baseUrl: settings.baseUrl,
    imageBase64,
    mimeType
  };

  if (settings.kind === "gemini") {
    return convertWithGemini(request);
  }
  if (settings.kind === "openai-responses") {
    return convertWithOpenAI(request);
  }
  if (settings.kind === "anthropic") {
    return convertWithAnthropic(request);
  }
  if (settings.kind === "openai-compatible") {
    return convertWithOpenAICompatible(request);
  }

  throw new Error(`Unsupported provider: ${settings.provider}`);
}

const app = express();
const PORT = process.env.PORT || 3000;
const AUTO_OPEN = process.env.AUTO_OPEN !== "false";

app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  const providers = Object.fromEntries(
    Object.entries(PROVIDER_CONFIG).map(([id, config]) => [
      id,
      {
        label: config.label,
        kind: config.kind,
        defaultModel: config.defaultModel,
        defaultBaseUrl: config.defaultBaseUrl || "",
        hasServerKey: Boolean(config.apiKey),
        supportsImages: config.supportsImages,
        note: config.note || ""
      }
    ])
  );

  res.json({
    defaultProvider: "gemini",
    providers,
    acceptsClientKey: true
  });
});

app.post("/api/convert", async (req, res) => {
  const { imageBase64, mimeType } = req.body || {};
  const settings = getProviderSettings(req.body || {});

  if (!settings.apiKey) {
    return res.status(400).send(`Missing API key for ${settings.label}. Please enter it on the page or configure it in .env.`);
  }

  if (!settings.model) {
    return res.status(400).send(`Missing model for ${settings.label}. Please enter a model name.`);
  }

  if (settings.kind === "openai-compatible" && !settings.baseUrl) {
    return res.status(400).send("Missing base URL for OpenAI compatible provider.");
  }

  if (!imageBase64) {
    return res.status(400).send("Missing imageBase64");
  }

  try {
    const text = await convertFormula(settings, imageBase64, mimeType || "image/png");
    const result = parseConversionResult(text);
    return res.json({
      provider: settings.provider,
      model: settings.model,
      mathType: result.mathType,
      latex: result.latex,
      text: result.mathType || result.latex || result.raw
    });
  } catch (err) {
    return res.status(500).send(err?.message || "Server error");
  }
});

function openBrowser(url) {
  const { exec } = require("child_process");
  if (process.platform === "win32") {
    exec(`start "" "${url}"`);
  } else if (process.platform === "darwin") {
    exec(`open "${url}"`);
  } else {
    exec(`xdg-open "${url}"`);
  }
}

app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server running at ${url}`);
  if (AUTO_OPEN) {
    openBrowser(url);
  }
});


