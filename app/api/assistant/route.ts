import { MAX_MESSAGE_LENGTH } from "@/core/assistant/limits";
import { interpretRequest } from "@/lib/assistant";
import { DEMO_PASSWORD_HEADER, isDemoAccessAllowed } from "@/lib/demo-access";

// Reads a therapist's message and returns the action the assistant understood.
// It does not change any booking. The page shows the result and waits for a confirm.
export async function POST(request: Request) {
  // Check the password first, so a stranger's request never reaches the model.
  if (!isDemoAccessAllowed(request.headers.get(DEMO_PASSWORD_HEADER))) {
    return Response.json({ error: "Wrong or missing demo password." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Send JSON like {"message": "..."}.' }, { status: 400 });
  }

  const message =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message: unknown }).message
      : undefined;
  if (typeof message !== "string" || message.trim() === "") {
    return Response.json({ error: "Write a message first." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: `Keep the message under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const result = await interpretRequest(message);

  if (!result.ok) {
    // The real reason goes to the server log. The page gets a short, safe message.
    console.error(`assistant: ${result.reason}: ${result.error}`);
    if (result.reason === "unavailable") {
      return Response.json(
        { error: "The assistant is busy. Please try again in a moment." },
        { status: 503 },
      );
    }
    return Response.json(
      { error: "The assistant could not understand that. Please rephrase." },
      { status: 502 },
    );
  }

  return Response.json({ action: result.action });
}
