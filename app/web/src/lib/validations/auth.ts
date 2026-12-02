import { z } from "zod";
import { t } from "@/lib/i18n";

export const loginSchema = z.object({
  email: z.email(t("validation.invalidEmail")),
  password: z.string().min(1, t("validation.passwordRequired")),
});

export const registerSchema = z.object({
  username: z
    .string()
    .min(1, t("validation.usernameRequired"))
    .max(20, t("validation.usernameMax")),
  email: z.email(t("validation.invalidEmail")),
  password: z.string().min(8, t("validation.passwordMin")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
