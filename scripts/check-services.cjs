/* eslint-disable @typescript-eslint/no-require-imports */
require("@next/env").loadEnvConfig(process.cwd());
(async () => {
  for (const url of ["https://api.groq.com/openai/v1/models", "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap"]) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000), headers: url.includes("groq") ? { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } : {} });
      console.log(new URL(url).hostname, r.status);
      if (url.includes("groq")) { const j = await r.json(); console.log(JSON.stringify(j.data?.map(m => m.id) || { error: j.error?.type })); }
    } catch (e) { console.log(new URL(url).hostname, e.message); }
  }
})();
