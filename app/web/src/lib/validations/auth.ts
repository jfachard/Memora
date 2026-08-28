import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export const registerSchema = z.object({
  username: z
    .string()
    .min(1, "Pseudo requis")
    .max(20, "Maximum 20 caractères"),
  email: z.email("Email invalide"),
  password: z.string().min(8, "Minimum 8 caractères"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
