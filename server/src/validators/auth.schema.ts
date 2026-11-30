import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("อีเมลไม่ถูกต้อง").max(120));
const password = z.string().min(8, "รหัสผ่านอย่างน้อย 8 ตัวอักษร").max(72);
const name = z.string().trim().min(2, "ชื่ออย่างน้อย 2 ตัวอักษร").max(80);
const phone = z
  .union([z.string().trim().regex(/^[0-9+\- ]{9,20}$/, "เบอร์โทรไม่ถูกต้อง"), z.literal("")])
  .optional()
  .transform((v) => (v === "" ? null : v)) // "" clears it; missing (undefined) leaves it unchanged;

export const registerSchema = z.object({ email, password, name, phone });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export const updateMeSchema = z
  .object({
    name: name.optional(),
    phone,
    currentPassword: z.string().optional(),
    newPassword: password.optional(),
  })
  .refine((d) => !d.newPassword || d.currentPassword, {
    message: "กรุณากรอกรหัสผ่านปัจจุบันเพื่อเปลี่ยนรหัสผ่าน",
    path: ["currentPassword"],
  });

export const registrationSchema = z.object({
  note: z
    .string()
    .trim()
    .max(300, "หมายเหตุไม่เกิน 300 ตัวอักษร")
    .optional()
    .transform((v) => (v === "" ? null : v)) // "" clears it; missing (undefined) leaves it unchanged,
});
