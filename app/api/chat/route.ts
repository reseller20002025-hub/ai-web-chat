import axios from "axios";
import OpenAI from "openai";

export const runtime = "edge";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  const { message } = await req.json();

  const searchRes = await axios.get("https://serpapi.com/search.json", {
    params: {
      q: message,
      api_key: process.env.SERPAPI_KEY,
    },
  });

  const results = (searchRes.data.organic_results || [])
    .slice(0, 5)
    .map((r: any) => ({
      title: r.title,
      snippet: r.snippet,
      link: r.link,
    }));

  const stream = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    stream: true,
    messages: [
      {
        role: "system",
        content: `Use these web results:\n${JSON.stringify(results)}`,
      },
      {
        role: "user",
        content: message,
      },
    ],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });

  return new Response(readable);
}
