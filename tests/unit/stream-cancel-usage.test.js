import { describe, it, expect, vi } from "vitest";
import { pipeWithDisconnect, createStreamController } from "../open-sse/utils/streamHandler.js";
import { createPassthroughStreamWithLogger } from "../open-sse/utils/stream.js";

function sse(chunks) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(c) { for (const x of chunks) c.enqueue(enc.encode(x)); c.close(); },
  });
}

const CHUNKS = [
  'data: {"choices":[{"delta":{"content":"hello"}}]}\n\n',
  'data: {"choices":[{"delta":{"content":" world"}}]}\n\n',
];

describe("stream usage survives an early client disconnect", () => {
  it("finalizes when the client request signal aborts (Next cancels by signal, not cancel())", async () => {
    const onComplete = vi.fn();
    const client = new AbortController();
    const ts = createPassthroughStreamWithLogger("deep", null, "m", "conn", { messages: [] }, onComplete);
    const controller = createStreamController({ provider: "deep", model: "m", signal: client.signal });

    const out = pipeWithDisconnect({ body: sse(CHUNKS) }, ts, controller);
    const reader = out.getReader();
    await reader.read();
    client.abort();                 // what Next does when the socket drops

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0].content).toContain("hello");
  });

  it("still finalizes when the consumer cancels the stream directly", async () => {
    const onComplete = vi.fn();
    const ts = createPassthroughStreamWithLogger("deep", null, "m", "conn", { messages: [] }, onComplete);
    const out = pipeWithDisconnect({ body: sse(CHUNKS) }, ts, createStreamController({ provider: "deep", model: "m" }));
    const reader = out.getReader();
    await reader.read();
    await reader.cancel("client gone");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("does not double-finalize when the stream completes normally", async () => {
    const onComplete = vi.fn();
    const client = new AbortController();
    const ts = createPassthroughStreamWithLogger("deep", null, "m", "conn", { messages: [] }, onComplete);
    const out = pipeWithDisconnect(
      { body: sse([...CHUNKS, "data: [DONE]\n\n"]) },
      ts,
      createStreamController({ provider: "deep", model: "m", signal: client.signal })
    );
    const r = out.getReader();
    while (!(await r.read()).done) { /* drain */ }
    client.abort(); // late abort after a clean finish must be a no-op
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});