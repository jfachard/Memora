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

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, t("validation.passwordRequired")),
    new_password: z.string().min(8, t("validation.passwordMin")),
    confirm_password: z.string().min(1, t("validation.passwordRequired")),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: t("auth.passwordsDontMatch"),
    path: ["confirm_password"],
  });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, t("validation.passwordRequired")),
});

export const forgotPasswordSchema = z.object({
  email: z.email(t("validation.invalidEmail")),
});

export const resetPasswordSchema = z
  .object({
    new_password: z.string().min(8, t("validation.passwordMin")),
    confirm_password: z.string().min(1, t("validation.passwordRequired")),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: t("auth.passwordsDontMatch"),
    path: ["confirm_password"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
