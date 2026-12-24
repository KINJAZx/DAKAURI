import { jsonError, jsonOk } from "@/lib/http/responses";
import { getAssistantKnowledge } from "@/lib/services/assistantData";

export const dynamic = "force-dynamic";

/** Read only. The question stays in the browser, so this route takes no input. */
export async function GET() {
  try {
    return jsonOk(await getAssistantKnowledge());
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat data chatbot.");
  }
}
