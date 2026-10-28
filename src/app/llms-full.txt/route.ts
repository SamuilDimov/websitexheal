import { buildLlmsFull } from "@/lib/llms";
import { getLlmsSource } from "@/lib/llms-source";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsFull(getLlmsSource()), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
