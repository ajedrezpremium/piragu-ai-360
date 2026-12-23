import { describe, expect, it } from "vitest";
import { adminTokenMatches } from "@/lib/server/admin";

describe("token de administración", () => {
  it("acepta solo el token exacto", () => {
    expect(adminTokenMatches("token-de-prueba-123", "token-de-prueba-123")).toBe(true);
    expect(adminTokenMatches("token-de-prueba-123", "token-de-prueba-124")).toBe(false);
    expect(adminTokenMatches("token-de-prueba-123", "token-de-prueba-12")).toBe(false);
    expect(adminTokenMatches("token-de-prueba-123", "")).toBe(false);
    expect(adminTokenMatches("token-de-prueba-123", null)).toBe(false);
    expect(adminTokenMatches(null, "token-de-prueba-123")).toBe(false);
  });
});
