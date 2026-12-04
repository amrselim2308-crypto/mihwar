import { z } from "zod";
import { notifyOwner } from "./notification.js";
import { adminProcedure, publicProcedure, router } from "./trpc.js";
import { ENV } from "./env.js";

export const systemRouter = router({
  paymentReadiness: publicProcedure.query(() => {
    const configured = [
      ENV.paymobBaseUrl,
      ENV.paymobCheckoutBaseUrl,
      ENV.paymobSecretKey,
      ENV.paymobPublicKey,
      ENV.paymobHmacSecret,
      ENV.paymobPaymentMethods,
      ENV.paymobCurrency,
      ENV.paymobNotificationUrl,
      ENV.paymobRedirectionUrl,
    ].every(value => Boolean(value));
    return {
      provider: "paymob",
      configured,
      sandboxVerified: false,
      status: configured ? "awaiting_sandbox_verification" : "not_configured",
    } as const;
  }),
  health: publicProcedure
    .input(
      z.object({
        timestamp: z.number().min(0, "timestamp cannot be negative"),
      })
    )
    .query(() => ({
      ok: true,
    })),

  notifyOwner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "title is required"),
        content: z.string().min(1, "content is required"),
      })
    )
    .mutation(async ({ input }) => {
      const delivered = await notifyOwner(input);
      return {
        success: delivered,
      } as const;
    }),
});
