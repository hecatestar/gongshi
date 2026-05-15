const express = require("express");
const path = require("path");
const dotenv = require("dotenv");

if (process.pkg) {
  process.chdir(path.dirname(process.execPath));
}

const envPath = path.join(process.cwd(), ".env");
dotenv.config({ path: envPath });

const SERVER_API_KEY = process.env.API_KEY || process.env.GEMINI_API_KEY || "";
const MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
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

const app = express();
const PORT = process.env.PORT || 3000;
const AUTO_OPEN = process.env.AUTO_OPEN !== "false";

app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({
    provider: "google-gemini",
    model: MODEL,
    hasServerKey: Boolean(SERVER_API_KEY),
    acceptsClientKey: true
  });
});

app.post("/api/convert", async (req, res) => {
  const { imageBase64, mimeType, apiKey } = req.body || {};
  const requestApiKey = String(apiKey || SERVER_API_KEY).trim();

  if (!requestApiKey) {
    return res.status(400).send("Missing API key. Please enter any valid Gemini API key on the page or configure API_KEY.");
  }

  if (!imageBase64) {
    return res.status(400).send("Missing imageBase64");
  }

  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { text: PROMPT },
          {
            inline_data: {
              mime_type: mimeType || "image/png",
              data: imageBase64
            }
          }
        ]
      }
    ]
  };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": requestApiKey
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).send(text);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const result = parseConversionResult(text);
    return res.json({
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


