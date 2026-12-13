import { describe, expect, it } from "vitest";
import { withStrictSsl } from "./db-url";

const neon = "postgresql://user:pw@ep-x-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

describe("withStrictSsl", () => {
  it("upgrades sslmode=require to verify-full and keeps other params", () => {
    const url = new URL(withStrictSsl(neon));
    expect(url.searchParams.get("sslmode")).toBe("verify-full");
    expect(url.searchParams.get("channel_binding")).toBe("require");
    expect(url.hostname).toBe("ep-x-pooler.eu-central-1.aws.neon.tech");
  });

  it("leaves non-verifying modes and missing sslmode alone", () => {
    expect(withStrictSsl("postgresql://u:p@localhost/db?sslmode=disable")).toContain("sslmode=disable");
    expect(withStrictSsl("postgresql://u:p@localhost/db")).not.toContain("sslmode");
  });

  it("passes empty strings through", () => {
    expect(withStrictSsl("")).toBe("");
  });
});
