import { describe, it, expect, vi } from "vitest";
import { useVocab } from "../lib/vocabulary";

let mockBusinessType = "planner";

vi.mock("../components/ryzion-app/modules", () => ({
  useModuleRegistry: () => ({
    businessType: mockBusinessType,
  }),
}));

describe("Vocabulary Translation Verification", () => {
  it("should resolve wedding vocabulary when planner category is active", () => {
    mockBusinessType = "planner";
    const vocab = useVocab();
    expect(vocab.clientLabel).toBe("Couple");
    expect(vocab.eventDate).toBe("Wedding Date");
    expect(vocab.eventLabel).toBe("Wedding");
  });

  it("should resolve generic event vocabulary when non-planner categories are active", () => {
    mockBusinessType = "photography";
    const vocab = useVocab();
    expect(vocab.clientLabel).toBe("Client");
    expect(vocab.eventDate).toBe("Event Date");
    expect(vocab.eventLabel).toBe("Event");
  });
});
