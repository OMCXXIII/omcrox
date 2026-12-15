import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres.")
});

export const signUpSchema = signInSchema.extend({
  fullName: z.string().min(2, "Informe seu nome.")
});

export const tenantSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres.").max(80),
  segment: z.string().min(2, "Selecione o segmento."),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letras minúsculas, números e hífens.")
});

export const productSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  price: z.coerce.number().positive("O preço deve ser maior que zero.")
});
