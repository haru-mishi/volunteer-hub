import { z } from "zod";

const status = z.enum(["OPEN", "FULL", "CLOSED"]);

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive({ message: "id ต้องเป็นจำนวนเต็มบวก" }),
});

export const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  status: status.optional(),
});

const activityFields = z.object({
  title: z.string().trim().min(3, "ชื่อกิจกรรมอย่างน้อย 3 ตัวอักษร").max(120),
  description: z.string().trim().min(10, "รายละเอียดอย่างน้อย 10 ตัวอักษร"),
  location: z.string().trim().min(2, "กรุณาระบุสถานที่").max(200),
  province: z.string().trim().min(2, "กรุณาระบุจังหวัด").max(50),
  date: z.coerce.date({ error: "วันที่ไม่ถูกต้อง" }),
  capacity: z.coerce.number().int().positive("จำนวนรับต้องมากกว่า 0").max(10000),
  // "" from an empty form field means "no image" → null in the DB
  imageUrl: z.union([z.url("URL รูปภาพไม่ถูกต้อง"), z.literal("").transform(() => null)]).nullable(),
  status,
  categoryId: z.coerce.number().int().positive("กรุณาเลือกหมวดหมู่"),
  organizationId: z.coerce.number().int().positive("กรุณาเลือกองค์กร"),
});

export const activityCreateSchema = activityFields.extend({
  imageUrl: activityFields.shape.imageUrl.default(null),
  status: status.default("OPEN"),
});

// No defaults here: zod v4 applies defaults inside .partial(), which would reset
// fields the PATCH body didn't mention (e.g. status back to OPEN).
export const activityUpdateSchema = activityFields.partial();

export type ActivityCreateInput = z.infer<typeof activityCreateSchema>;
export type ActivityUpdateInput = z.infer<typeof activityUpdateSchema>;
