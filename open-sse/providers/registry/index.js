// Registry = pure-data providers kept as plain modules, plus moved-to-JSON providers
// Pure-data providers live in open-sse/config/provider-entries.js (edit that file directly).
// Code-bearing modules (import/function at module scope) stay as files. Order preserved.
import DATA from "../../config/provider-entries.js";

import p0 from "./alicode-intl.js";
import p1 from "./cloudflare-ai.js";
import p2 from "./commandcode.js";
import p3 from "./firecrawl.js";
import p4 from "./huggingface.js";
import p5 from "./jina-reader.js";
import p6 from "./kimchi.js";
import p7 from "./kiro.js";
import p8 from "./mimo-free.js";
import p9 from "./nvidia.js";
import p10 from "./ollama-local.js";
import p11 from "./opencode.js";
import p12 from "./qoder.js";
import p13 from "./tavily.js";
import p14 from "./alims-intl.js";
import p15 from "./api-airforce.js";
import p16 from "./agnes.js";
import p17 from "./deeprelay.js";
import p18 from "./desearch.js";
import p19 from "./google-ai-plan.js";
import p20 from "./gemini.js";
import p21 from "./chatgpt.js";
import p22 from "./kimi.js";
import p23 from "./deepseek.js";
import p24 from "./xiaomi-mimo.js";
import p25 from "./glm.js";
import p26 from "./qwencloud.js";
import p27 from "./byteplus.js";
import p28 from "./antigravity.js";
import p29 from "./codex.js";
import p30 from "./claude.js";
import p31 from "./gemini-cli.js";
import p32 from "./minimax.js";
import p33 from "./searxng.js";
import p34 from "./xiaomi-tokenplan.js";
import p35 from "./grok-cli.js";
import p36 from "./opencode-go.js";
import p37 from "./minimax-cn.js";
import p38 from "./nous.js";
import p39 from "./opencode-zen.js";
import p40 from "./alitp-intl.js";

const DATA_BY_ID = new Map(DATA.map((e) => [e.id, e]));
const FILE_BY_ID = new Map([
  ["alicode-intl", p0],
  ["cloudflare-ai", p1],
  ["commandcode", p2],
  ["firecrawl", p3],
  ["huggingface", p4],
  ["jina-reader", p5],
  ["kimchi", p6],
  ["kiro", p7],
  ["mimo-free", p8],
  ["nvidia", p9],
  ["ollama-local", p10],
  ["opencode", p11],
  ["qoder", p12],
  ["tavily", p13],
  ["alims-intl", p14],
  ["api-airforce", p15],
  ["agnes", p16],
  ["deeprelay", p17],
  ["desearch", p18],
  ["google-ai-plan", p19],
  ["gemini", p20],
  ["chatgpt", p21],
  ["kimi", p22],
  ["deepseek", p23],
  ["xiaomi-mimo", p24],
  ["glm", p25],
  ["qwencloud", p26],
  ["byteplus", p27],
  ["antigravity", p28],
  ["codex", p29],
  ["claude", p30],
  ["gemini-cli", p31],
  ["minimax", p32],
  ["searxng", p33],
  ["xiaomi-tokenplan", p34],
  ["grok-cli", p35],
  ["opencode-go", p36],
  ["minimax-cn", p37],
  ["nous", p38],
  ["opencode-zen", p39],
  ["alitp-intl", p40],
]);

export default ["alicode-intl","alicode","anthropic","antigravity","assemblyai","aws-polly","azure","black-forest-labs","blackbox","brave-search","byteplus","cartesia","cerebras","chutes","claude","cline","clinepass","cloudflare-ai","codebuddy-cn","codex","cohere","comfyui","commandcode","coqui","cursor","deepgram","deepseek","edge-tts","elevenlabs","exa","fal-ai","featherless","firecrawl","fireworks","gemini-cli","gemini","github","gitlab","glm-cn","glm","google-pse","google-tts","grok-cli","grok-web","groq","huggingface","hyperbolic","iflow","inworld","jina-ai","jina-reader","kilocode","kimchi","kimi","kiro","linkup","local-device","mimo-free","minimax-cn","minimax","mistral","mmf","nanobanana","nebius","nvidia","ollama-local","ollama","ollama-search","qoder-cn","openai","opencode-go","opencode-zen","opencode","openrouter","perplexity-web","perplexity","perplexity-agent","playht","qoder","recraft","runwayml","sdwebui","searchapi","searxng","serper","siliconflow","sensenova","stability-ai","tavily","together","topaz","tortoise","venice","vercel-ai-gateway","vertex-partner","vertex","volcengine-ark","voyage-ai","xai","xiaomi-mimo","xiaomi-tokenplan","youcom","alims-intl","codebuddy-intl","zed","api-airforce","baidu","bazaarlink","bluesminds","kilo-gateway","llm7","sambanova","tencent","morph","poolside","tokenrouter","selfhosted-stt","selfhosted-tts","selfhosted-embedding","fish-audio","alitp-intl","xquik","tokenharbor","dahl","atria","agnes","bai","tinyfish","v1m","muse","minimax-code","minimax-code-global","bedrock","bedrock-xai","nous","deepseek-web","gemini-web","muse-web","chatgpt-web","veoaifree-web","uc-web","runcrate","nace","sensenova-intl","synthetic","opendesign-go","deeprelay","qwencloud","desearch","google-ai-plan","chatgpt"].map((id) => FILE_BY_ID.get(id) || DATA_BY_ID.get(id)).filter(Boolean);
