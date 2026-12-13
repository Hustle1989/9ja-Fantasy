import { getAuth } from "@/lib/auth/server";

// Proxies browser auth calls to Neon Auth. The handler is created on first request,
// not at import, so `next build` works without runtime secrets.
type Ctx = { params: Promise<{ path: string[] }> };
type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

const forward = (method: Method) => (request: Request, ctx: Ctx) => getAuth().handler()[method](request, ctx);

export const GET = forward("GET");
export const POST = forward("POST");
export const PUT = forward("PUT");
export const DELETE = forward("DELETE");
export const PATCH = forward("PATCH");
