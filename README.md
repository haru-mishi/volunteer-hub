# 🤝 VolunteerHub — กระดานงานอาสาสมัคร

เว็บแอปรวมกิจกรรมจิตอาสา (Community & Social Impact) ให้คนทั่วไปค้นหากิจกรรมอาสาใกล้บ้าน บันทึกกิจกรรมที่สนใจ และให้ผู้ดูแลจัดการข้อมูลกิจกรรมได้ครบวงจร

**สถาปัตยกรรม:** Modern Decoupled SPA — `client/` (React) และ `server/` (Express API) แยกอิสระจากกัน

## Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | Vite, React 19 + TypeScript, React Router v7, Tailwind CSS v4 + DaisyUI v5 |
| Client State | Zustand (persist → localStorage): bookmarks, theme, view mode, filters, toasts |
| Server State | TanStack Query v5: cache ข้อมูลจาก API ทั้งหมด, `invalidateQueries` หลัง mutation |
| Backend | Node.js, Express 5 + TypeScript, cors, dotenv, express.json(), zod (validation) |
| Database | PostgreSQL + Prisma ORM (schema, migrate, seed, studio) |

## วิธีรัน

**สิ่งที่ต้องมี:** Node.js 20+ และ PostgreSQL (หรือใช้ `npx prisma dev` ตามด้านล่างถ้าไม่ได้ติดตั้ง PostgreSQL)

### 1) Backend
```bash
cd server
npm install
cp .env.example .env          # แก้ DATABASE_URL และตั้ง JWT_SECRET เป็นข้อความสุ่มยาว ๆ
npx prisma migrate dev        # สร้างตารางจาก prisma/migrations
npx prisma db seed            # ข้อมูลตัวอย่าง 42 กิจกรรม, 6 บัญชี, 39 การลงทะเบียน
npm run dev                   # API ที่ http://localhost:4000
```
ดูข้อมูลในฐานข้อมูล: `npx prisma studio`

> **ไม่มี PostgreSQL ในเครื่อง?** รัน `npx prisma dev` แล้วนำ URL `postgres://...` ที่ได้ไปใส่ใน `DATABASE_URL`
> โดยต่อท้ายด้วย `&pgbouncer=true` (ฐานข้อมูลจำลองนี้ไม่รองรับ prepared statements)

> ถ้า npm เตือนเรื่อง `allow-scripts` ให้รัน `npm approve-scripts prisma @prisma/engines esbuild`

### 2) Frontend
```bash
cd client
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:4000
npm run dev                   # เปิด http://localhost:5173
```

## Deploy (ออนไลน์)

| ส่วน | Host | ที่อยู่ |
|---|---|---|
| Frontend | GitHub Pages (deploy อัตโนมัติด้วย GitHub Actions) | https://haru-mishi.github.io/volunteer-hub/ |
| API + PostgreSQL | Render (free) ผ่าน `render.yaml` | https://volunteer-hub-api.onrender.com |

**Frontend:** ทุกครั้งที่ push ไฟล์ใน `client/` ขึ้น `main` workflow `.github/workflows/deploy-pages.yml` จะ type-check, build แล้ว deploy ให้เอง
ที่อยู่ API อ่านจาก repo variable `VITE_API_URL` (Settings → Secrets and variables → Actions → Variables)

**Backend (ทำครั้งเดียว):**
1. สมัคร/ล็อกอิน https://render.com ด้วยบัญชี GitHub
2. New → **Blueprint** → เลือก repo `volunteer-hub` → Apply
   Render จะสร้าง PostgreSQL + API, สุ่ม `JWT_SECRET`, รัน migration และ seed ข้อมูลตัวอย่างให้ (seed เฉพาะตอนฐานข้อมูลว่าง)
3. ถ้า URL ของ API ไม่ใช่ `https://volunteer-hub-api.onrender.com` ให้แก้ค่า `VITE_API_URL` ใน GitHub แล้วรัน workflow ใหม่ (Actions → Deploy client to GitHub Pages → Run workflow)

> แผนฟรีของ Render: API จะ "หลับ" หลังไม่มีคนใช้ 15 นาที การเปิดครั้งแรกหลังจากนั้นใช้เวลาประมาณ 1 นาที
> (ก่อนอัดวิดีโอเดโม ให้เปิดเว็บทิ้งไว้ก่อนสักครู่) และฐานข้อมูลฟรีมีอายุ 30 วัน

## บัญชีผู้ใช้และสิทธิ์

| บทบาท | ทำอะไรได้ |
|---|---|
| ผู้เยี่ยมชม (ไม่ล็อกอิน) | ดู/ค้นหากิจกรรม, บันทึกที่สนใจ (♥) |
| **USER** สมาชิก | + เข้าร่วมกิจกรรม, แก้ไขหมายเหตุ/ยกเลิก **เฉพาะการลงทะเบียนของตัวเอง**, แก้ไขโปรไฟล์และรหัสผ่านของตัวเอง |
| **ADMIN** ผู้ดูแล | + เพิ่ม/แก้ไข/ลบกิจกรรม, ดูรายชื่อผู้เข้าร่วม, นำผู้เข้าร่วมออก |

**บัญชีทดลอง** (สร้างโดย `seed.ts`, ใช้ทดสอบในเครื่องเท่านั้น):
- ผู้ดูแล: `admin@volunteerhub.test` / `Admin1234`
- ผู้ใช้: `user@volunteerhub.test` / `User1234` (และอีก 4 บัญชีรหัสเดียวกัน)

**การทำงาน:**
- รหัสผ่านเก็บแบบ hash ด้วย `scrypt` (มีใน Node.js อยู่แล้ว) พร้อม salt ไม่มีการเก็บรหัสจริง
- ล็อกอินแล้วได้ **JWT** (อายุ 7 วัน) ฝั่ง client เก็บไว้ใน Zustand (persist) แล้วแนบ `Authorization: Bearer <token>` ทุก request
- ข้อมูลผู้ใช้ (`/api/auth/me`) เป็น server state อยู่ใน TanStack Query ส่วน Zustand เก็บแค่ token
- สิทธิ์ถูกตรวจที่ **server** เสมอ: middleware `requireAuth` → 401, `requireAdmin` → 403, เจ้าของการลงทะเบียนตรวจใน controller → 403
- การสมัครสมาชิกสร้างได้เฉพาะ USER (ส่ง `role` มาก็ไม่มีผล) ส่วน ADMIN สร้างจาก seed เท่านั้น

## การทดสอบ (Tests)

```bash
cd server
npm test        # ต้อง migrate + seed ฐานข้อมูลก่อน
```

ใช้ `node:test` ที่มีใน Node.js (ไม่ต้องติดตั้ง framework เพิ่ม) รวม **18 tests**:

| ไฟล์ | ทดสอบอะไร |
|---|---|
| `src/tests/api.test.ts` | Integration test เรียก API จริงกับฐานข้อมูลจริง: public endpoints, สมัคร/ล็อกอิน, สิทธิ์ 401/403, CRUD ของ admin, การเข้าร่วม (ซ้ำ/เต็ม/ปิดรับ), แก้ไข/ยกเลิกได้เฉพาะของตัวเอง |
| `src/validators/validators.test.ts` | zod schemas: ค่า default, PATCH ไม่รีเซ็ตฟิลด์ที่ไม่ได้ส่ง, เปลี่ยนรหัสผ่านไม่ลบเบอร์โทร |
| `src/lib/password.test.ts` | hash รหัสผ่านด้วย scrypt |

ข้อมูลที่ test สร้างขึ้นจะติดแท็กของรอบนั้นและถูกลบทิ้งหลังทดสอบเสร็จ ฐานข้อมูลจึงกลับสู่สภาพเดิม

## หน้าเว็บ

| Path | หน้า |
|---|---|
| `/` | หน้าแรก: hero, หมวดหมู่, กิจกรรมที่กำลังจะมาถึง |
| `/activities` | รายการกิจกรรม (Items Master): ค้นหา, กรองหมวด, สลับ grid/list |
| `/activities/:id` | รายละเอียดกิจกรรม (Dynamic Detail) |
| `/bookmarks` | กิจกรรมที่สนใจ (เก็บ id ใน Zustand) |
| `/login`, `/register` | เข้าสู่ระบบ / สมัครสมาชิก |
| `/profile` | (ต้องล็อกอิน) แก้ไขโปรไฟล์, เปลี่ยนรหัสผ่าน, กิจกรรมที่ฉันเข้าร่วม |
| `/admin` | (ADMIN) จัดการระบบ: ตาราง, ลบพร้อม modal ยืนยัน |
| `/admin/new`, `/admin/:id/edit` | (ADMIN) ฟอร์มเพิ่ม / แก้ไขกิจกรรม |

## REST API

| Method | Endpoint | สิทธิ์ | Status |
|---|---|---|---|
| GET | `/api/activities?search=&categoryId=&status=` | ทุกคน | 200 |
| GET | `/api/activities/:id` | ทุกคน | 200, 404 |
| POST | `/api/activities` | ADMIN | 201, 400, 401, 403 |
| PATCH | `/api/activities/:id` | ADMIN | 200, 400, 401, 403, 404 |
| DELETE | `/api/activities/:id` | ADMIN | 204, 401, 403, 404 |
| GET | `/api/categories`, `/api/organizations` | ทุกคน | 200 |
| POST | `/api/auth/register` | ทุกคน | 201, 400, 409 |
| POST | `/api/auth/login` | ทุกคน | 200, 400, 401 |
| GET / PATCH | `/api/auth/me` (ดู/แก้โปรไฟล์ตัวเอง) | ล็อกอิน | 200, 400, 401 |
| GET | `/api/auth/me/registrations` | ล็อกอิน | 200, 401 |
| POST | `/api/activities/:id/registrations` (เข้าร่วม) | ล็อกอิน | 201, 401, 404, 409 (ซ้ำ/เต็ม/ปิดรับ) |
| GET | `/api/activities/:id/registrations` (รายชื่อ) | ADMIN | 200, 401, 403 |
| PATCH / DELETE | `/api/registrations/:id` | เจ้าของหรือ ADMIN | 200/204, 401, 403, 404 |

ข้อผิดพลาด: zod validation → 400 พร้อม field errors, JSON ผิดรูปแบบ → 400, foreign key ไม่มีอยู่ → 400, ไม่พบข้อมูล → 404, route ไม่มี → 404, อื่น ๆ → 500

## Database Schema

- `Category` 1 — N `Activity` (`onDelete: Restrict`: ลบหมวดที่ยังมีกิจกรรมไม่ได้)
- `Organization` 1 — N `Activity` (`onDelete: Cascade`)
- `User` 1 — N `Registration` N — 1 `Activity` (many-to-many ผ่านตาราง Registration, `onDelete: Cascade`)
- `Registration` มี `@@unique([userId, activityId])` กันเข้าร่วมกิจกรรมเดียวซ้ำ, `User.email` เป็น `@unique`, `User.role` เป็น enum `USER | ADMIN`
- `Activity.status` เป็น enum `OPEN | FULL | CLOSED`, `name` ของ Category/Organization เป็น `@unique`

## Dual-State: แบ่งหน้าที่อย่างไร

- **TanStack Query** เป็นเจ้าของข้อมูลจากฐานข้อมูลเพียงผู้เดียว (single source of truth): `features/activities/hooks.ts`
- **Zustand** เก็บเฉพาะสถานะของหน้าจอ: `stores/bookmarkStore.ts` (เก็บแค่ **id**) และ `stores/uiStore.ts`
- หน้า Bookmarks นำ id จาก Zustand ไปกรองข้อมูลจาก cache ของ TanStack Query จึงไม่มีข้อมูลซ้ำซ้อน
- ทุก mutation (create/update/delete) เรียก `queryClient.invalidateQueries(["activities"])` ทำให้หน้าจออัปเดตทันทีโดยไม่ต้อง refresh

## โครงสร้างโฟลเดอร์

```
client/src/
  api/                 fetch wrapper + ฟังก์ชันเรียก API
  components/          Layout, ActivityCard, ActivityForm, Skeletons, ErrorAlert, ...
  features/activities/ TanStack Query hooks
  lib/                 ฟังก์ชันช่วยจัดรูปแบบวันที่
  pages/               หน้าต่าง ๆ ตาม route
  stores/              Zustand stores
  types/               TypeScript interfaces
server/
  prisma/              schema.prisma, migrations/, seed.ts
  src/controllers/     logic ของแต่ละ endpoint
  src/routes/          Express routers
  src/validators/      zod schemas
  src/middlewares/     error handler, 404
  src/lib/             Prisma client
```

## ก่อนส่งงาน
- ลบ `node_modules/` และ `dist/` ในทั้ง `client/` และ `server/` แล้วบีบอัดเป็น `final_proj_รหัสนักศึกษา.zip`
- แนบ screenshot ทุกหน้า, ภาพ schema (จาก Prisma Studio หรือ ER diagram), สไลด์, ลิงก์วิดีโอ, ลิงก์ Git
