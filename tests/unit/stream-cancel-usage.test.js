import { describe, it, expect, vi } from "vitest";
import { pipeWithDisconnect, createStreamController } from "../open-sse/utils/streamHandler.js";
import { createPassthroughStreamWithLogger } from "../open-sse/utils/stream.js";

function sse(chunks) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(c) { for (const x of chunks) c.enqueue(enc.encode(x)); c.close(); },
  });
}

describe("stream usage survives an early client cancel", () => {
  it("finalizes on cancel when the consumer stops reading before [DONE]", async () => {
    const onComplete = vi.fn();
    const ts = createPassthroughStreamWithLogger("deep", null, "m", "conn", { messages: [] }, onComplete);
    const providerResponse = {
      body: sse([
        'data: {"choices":[{"delta":{"content":"hello"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":" world"}}]}\n\n',
      ]),
    };
    const out = pipeWithDisconnect(providerResponse, ts, createStreamController());

    const reader = out.getReader();
    await reader.read();          // consume one chunk
    await reader.cancel("client gone"); // then the client disconnects

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0].content).toContain("hello");
  });
});