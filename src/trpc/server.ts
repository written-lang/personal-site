import { appRouter } from "@/server/routers/_app";
import { createContext } from "@/server/trpc";

// Server components call this directly instead of round-tripping over HTTP.
export async function serverTrpc() {
  const ctx = await createContext();
  return appRouter.createCaller(ctx);
}
