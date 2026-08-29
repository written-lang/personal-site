import { describe, it, expect } from "vitest";
import { slugSchema } from "../validation";

describe("slugSchema", () => {
  it("accepts lowercase letters, numbers, and hyphens", () => {
    expect(slugSchema.safeParse("rag-chatbot-v2").success).toBe(true);
  });

  it("rejects uppercase letters", () => {
    expect(slugSchema.safeParse("RAG-Chatbot").success).toBe(false);
  });

  it("rejects spaces", () => {
    expect(slugSchema.safeParse("rag chatbot").success).toBe(false);
  });

  it("rejects an empty string", () => {
    expect(slugSchema.safeParse("").success).toBe(false);
  });

  it("rejects special characters", () => {
    expect(slugSchema.safeParse("rag_chatbot!").success).toBe(false);
  });
});
