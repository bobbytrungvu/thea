import type { Metadata } from "next";
import { AssistantBox } from "@/components/assistant-box";

export const metadata: Metadata = {
  title: "Ask Thea demo",
  description: "Type a request in plain English and see the change Thea proposes.",
};

// A separate page for the Ask Thea demo, so the home page stays about the app.
export default function AskTheaDemoPage() {
  return (
    <main style={{ padding: "2rem" }}>
      <AssistantBox />
    </main>
  );
}
