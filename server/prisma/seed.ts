import { PrismaClient, ActivityStatus } from "@prisma/client";
import { hashPassword } from "../src/lib/password.js";

const prisma = new PrismaClient();

const categories = ["สิ่งแวดล้อม", "การศึกษา", "ผู้สูงอายุ", "สัตว์", "สุขภาพ", "ชุมชน"] as const;

const organizations: { name: string; phone: string }[] = [
  { name: "มูลนิธิรักษ์โลกสีเขียว", phone: "02-111-2233" },
  { name: "ชมรมอาสาพัฒนาชนบท", phone: "053-222-333" },
  { name: "มูลนิธิเพื่อน้องเรียนรู้", phone: "02-333-4455" },
  { name: "บ้านพักคนชราบางแค", phone: "02-444-5566" },
  { name: "มูลนิธิช่วยเหลือสัตว์จร", phone: "02-555-6677" },
  { name: "สภากาชาดไทย (อาสา)", phone: "02-256-4440" },
  { name: "เครือข่ายอาสาเมืองเก่า", phone: "074-666-777" },
  { name: "กลุ่มเยาวชนจิตอาสา", phone: "045-777-888" },
];

// Unsplash photo IDs per category (same order as `categories`), checked to match each topic.
const photosByCategory: string[][] = [
  ["1542601906990-b4d3fb778b09", "1618477461853-cf6ed80faba5"], // สิ่งแวดล้อม
  ["1503676260728-1c00da094a0b", "1488521787991-ed7bbaae773c", "1497486751825-1233686d5d80"], // การศึกษา
  ["1576765608535-5f04d1e3f289", "1584515933487-779824d29309", "1631815589968-fdb09a223b1e"], // ผู้สูงอายุ
  ["1548199973-03cce0bbc87b", "1514888286974-6c03e2ca1dba"], // สัตว์
  ["1615461066841-6116e61058f4", "1505751172876-fa1923c5c528", "1576091160550-2173dba999ef"], // สุขภาพ
  ["1582213782179-e0d53f98f2ca", "1593113598332-cd288d649433", "1559027615-cd4628902d4a"], // ชุมชน
];
// Title keywords that pick a more specific photo than the category rotation.
const photoByKeyword: [RegExp, string][] = [
  [/แมว/, "1514888286974-6c03e2ca1dba"],
  [/สุนัข|หมา|สัตว์จร/, "1548199973-03cce0bbc87b"],
  [/ชายหาด|ขยะ|เต่า|พลาสติก/, "1618477461853-cf6ed80faba5"],
  [/ปลูก|ป่า|ต้นไม้|ฝาย/, "1542601906990-b4d3fb778b09"],
  [/โลหิต|โรงพยาบาล/, "1615461066841-6116e61058f4"],
  [/ถุงยังชีพ|น้ำท่วม|ซ่อม/, "1593113598332-cd288d649433"],
];
const photoUrl =(id: string): string => `https://images.unsplash.com/photo-${id}?w=1200&h=675&fit=crop&q=75`;

const provinces =["กรุงเทพมหานคร", "เชียงใหม่", "ขอนแก่น", "ภูเก็ต", "สงขลา", "นครราชสีมา", "ชลบุรี", "อุบลราชธานี"];

// [title, categoryIndex, organizationIndex, location]
const activities: [string, number, number, string][] = [
  ["เก็บขยะชายหาดบางแสน", 0, 0, "ชายหาดบางแสน"],
  ["ปลูกป่าชายเลนบางขุนเทียน", 0, 0, "ศูนย์ศึกษาป่าชายเลน"],
  ["คัดแยกขยะรีไซเคิลในชุมชน", 0, 6, "ลานกิจกรรมชุมชน"],
  ["ทำฝายชะลอน้ำต้นน้ำ", 0, 1, "ดอยสุเทพ"],
  ["ปลูกต้นไม้ริมคลอง", 0, 7, "คลองแสนแสบ"],
  ["ทำความสะอาดสวนสาธารณะ", 0, 6, "สวนลุมพินี"],
  ["รณรงค์ลดใช้ถุงพลาสติก", 0, 7, "ตลาดสดเทศบาล"],
  ["สอนการบ้านน้องประถม", 1, 2, "โรงเรียนวัดใหม่"],
  ["อ่านหนังสือให้น้องฟัง", 1, 2, "ห้องสมุดประชาชน"],
  ["สอนภาษาอังกฤษเด็กชนบท", 1, 1, "โรงเรียนบ้านห้วยทราย"],
  ["ทาสีห้องเรียนใหม่", 1, 7, "โรงเรียนบ้านโนนสูง"],
  ["สอนคอมพิวเตอร์เบื้องต้น", 1, 2, "ศูนย์การเรียนรู้ชุมชน"],
  ["ค่ายวิทยาศาสตร์สำหรับเด็ก", 1, 7, "มหาวิทยาลัยขอนแก่น"],
  ["บริจาคและจัดชั้นหนังสือ", 1, 2, "โรงเรียนตชด."],
  ["เยี่ยมผู้สูงอายุติดเตียง", 2, 3, "ชุมชนบางแค"],
  ["สอนผู้สูงอายุใช้สมาร์ทโฟน", 2, 3, "บ้านพักคนชราบางแค"],
  ["จัดกิจกรรมนันทนาการผู้สูงวัย", 2, 3, "ศูนย์ผู้สูงอายุ"],
  ["ทำอาหารกลางวันให้ผู้สูงอายุ", 2, 6, "โรงครัวชุมชน"],
  ["ซ่อมบ้านผู้สูงอายุ", 2, 1, "หมู่บ้านดอนแดง"],
  ["พาผู้สูงอายุไปโรงพยาบาล", 2, 6, "โรงพยาบาลชุมชน"],
  ["ร้องเพลงและเล่นดนตรีให้ผู้สูงวัย", 2, 7, "บ้านพักคนชรา"],
  ["อาบน้ำสุนัขในศูนย์พักพิง", 3, 4, "ศูนย์พักพิงสัตว์"],
  ["พาสุนัขเดินเล่น", 3, 4, "ศูนย์พักพิงสัตว์"],
  ["ทำความสะอาดกรงแมว", 3, 4, "บ้านแมวจร"],
  ["จัดงานหาบ้านให้น้องหมาแมว", 3, 4, "ห้างสรรพสินค้ากลางเมือง"],
  ["ทำแนวกันไฟป่าบ้านช้าง", 3, 1, "ปางช้างแม่แตง"],
  ["ช่วยทำหมันสัตว์จร", 3, 4, "คลินิกเคลื่อนที่"],
  ["ปล่อยเต่าทะเลคืนธรรมชาติ", 3, 0, "หาดไม้ขาว"],
  ["บริจาคโลหิต", 4, 5, "ศูนย์บริการโลหิต"],
  ["อบรมปฐมพยาบาลเบื้องต้น", 4, 5, "หอประชุมอำเภอ"],
  ["ตรวจสุขภาพฟรีในชุมชน", 4, 5, "วัดประจำหมู่บ้าน"],
  ["รณรงค์ป้องกันไข้เลือดออก", 4, 6, "ชุมชนริมน้ำ"],
  ["แจกหน้ากากและเจลล้างมือ", 4, 7, "สถานีรถไฟ"],
  ["ออกกำลังกายเพื่อสุขภาพ", 4, 3, "ลานหน้าเทศบาล"],
  ["ช่วยงานโรงพยาบาลสนาม", 4, 5, "โรงพยาบาลจังหวัด"],
  ["ทาสีกำแพงชุมชน", 5, 6, "ซอยเมืองเก่า"],
  ["ตั้งโรงทานในงานบุญ", 5, 6, "วัดกลางเมือง"],
  ["ช่วยผู้ประสบภัยน้ำท่วม", 5, 5, "ศูนย์พักพิงชั่วคราว"],
  ["แพ็คถุงยังชีพ", 5, 5, "โกดังสภากาชาด"],
  ["ซ่อมสนามเด็กเล่น", 5, 7, "สวนหมู่บ้าน"],
  ["จัดตลาดนัดชุมชนรายได้เพื่อการกุศล", 5, 6, "ถนนคนเดิน"],
  ["ติดตั้งไฟส่องสว่างในซอย", 5, 1, "ชุมชนหนองบัว"],
];

async function main(): Promise<void> {
  // Production start runs `prisma db seed -- --if-empty`: seed the first deploy only, never wipe real data.
  if (process.argv.includes("--if-empty") && (await prisma.activity.count()) > 0) {
    console.log("Database already has data, skipping seed (--if-empty)");
    return;
  }

  // Wipe old data and reset ID counters so re-seeding always gives the same IDs.
  await prisma.$executeRaw`TRUNCATE "Registration", "User", "Activity", "Category", "Organization" RESTART IDENTITY CASCADE`;

  // Sequential inserts keep IDs in array order (category 1 = สิ่งแวดล้อม, ...).
  const cats = [];
  for (const name of categories) cats.push(await prisma.category.create({ data: { name } }));
  const orgs = [];
  for (const data of organizations) orgs.push(await prisma.organization.create({ data }));

  const start = new Date("2026-12-05T09:00:00+07:00").getTime();
  const day = 24 * 60 * 60 * 1000;
  const statuses: ActivityStatus[] = ["OPEN", "OPEN", "OPEN", "FULL", "OPEN", "CLOSED"];

  await prisma.activity.createMany({
    data: activities.map(([title, c, o, location], i) => ({
      title,
      description: `ร่วมเป็นส่วนหนึ่งของกิจกรรม "${title}" เพื่อช่วยเหลือสังคมและชุมชน ไม่ต้องมีประสบการณ์มาก่อน มีทีมงานแนะนำตลอดกิจกรรม พร้อมอาหารกลางวันและเกียรติบัตรสำหรับอาสาสมัครทุกคน`,
      location,
      province: provinces[i % provinces.length],
      date: new Date(start + i * 2 * day),
      capacity: 10 + ((i * 7) % 50),
      imageUrl: photoUrl(
        photoByKeyword.find(([re]) => re.test(title))?.[1] ?? photosByCategory[c][i % photosByCategory[c].length],
      ),
      status: statuses[i % statuses.length],
      categoryId: cats[c].id,
      organizationId: orgs[o].id,
    })),
  });

  // Demo accounts (test-only passwords, documented in README)
  const adminHash = await hashPassword("Admin1234");
  const userHash = await hashPassword("User1234");
  await prisma.user.create({
    data: { email: "admin@volunteerhub.test", name: "ผู้ดูแลระบบ", role: "ADMIN", passwordHash: adminHash },
  });
  const demoUsers = [
    { email: "user@volunteerhub.test", name: "สมชาย ใจดี", phone: "081-234-5678" },
    { email: "suda@volunteerhub.test", name: "สุดา รักษ์โลก", phone: "089-111-2222" },
    { email: "anan@volunteerhub.test", name: "อนันต์ มีน้ำใจ", phone: "086-333-4444" },
    { email: "mali@volunteerhub.test", name: "มะลิ ช่วยเหลือ", phone: null },
    { email: "krit@volunteerhub.test", name: "กฤต อาสาดี", phone: "082-555-6666" },
  ];
  const users = [];
  for (const u of demoUsers) users.push(await prisma.user.create({ data: { ...u, passwordHash: userHash } }));

  // Each user joins a spread of OPEN activities.
  const allActivities = await prisma.activity.findMany({ orderBy: { id: "asc" } });
  const registrations = users.flatMap((u, ui) =>
    allActivities
      .filter((a, ai) => a.status === "OPEN" && (ai + ui) % 4 === 0)
      .map((a) => ({ userId: u.id, activityId: a.id, note: ui % 2 === 0 ? "สะดวกช่วงเช้า" : null })),
  );
  await prisma.registration.createMany({ data: registrations });

  console.log(
    `Seeded ${cats.length} categories, ${orgs.length} organizations, ${activities.length} activities, ${users.length + 1} users, ${registrations.length} registrations`,
  );
}

main()
  .catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
