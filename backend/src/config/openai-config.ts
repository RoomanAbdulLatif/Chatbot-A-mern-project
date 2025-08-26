// import { Configuration } from "openai";

// export function configureOpenAI(){
//   const config=new Configuration(
//     {
//       apiKey:process.env.OPEN_AI_SECRET,
//       organization:process.env.OPENAI_ORGANIZATION_ID,
//     }
//   )
//   console.log(config);
//   return config;
// }
// config/openai-config.js
// config/openai-config.js
// config/openai-config.ts
import OpenAI from "openai";

export function configureOpenAI() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("Missing OPENROUTER_API_KEY in environment variables.");
  }

  const client = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    defaultHeaders: {
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost",
      "X-Title": process.env.OPENROUTER_SITE_NAME || "My App",
    },
  });

  return client;
}
