import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@safebread.id").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 8) throw new Error("Set ADMIN_PASSWORD (minimal 8 karakter) di .env");

  // Hanya boleh ada 1 admin: semua admin lain diturunkan jadi pembeli.
  await db.user.updateMany({ where: { role: "ADMIN", email: { not: email } }, data: { role: "PEMBELI" } });
  await db.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
    create: { email, name: "Admin SafeBread", role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });

  if ((await db.menuItem.count()) === 0) {
    await db.menuItem.createMany({
      data: [
        { name: "Srikaya Butter Toast", description: "Roti bakar mentega dengan selai srikaya hangat.", price: 7000, category: "Klasik" },
        { name: "Choco Crunchy Melt Lava", description: "Cokelat lumer dengan taburan renyah.", price: 9000, category: "Manis" },
        { name: "Toast Smoked Beef & Melted Cheese", description: "Smoked beef dan keju leleh, pas untuk begadang.", price: 10000, category: "Gurih" },
        { name: "Classic Garlic Butter Toast", description: "Roti bakar bawang putih dan mentega.", price: 8000, category: "Gurih" },
      ],
    });
  }
  if ((await db.topping.count()) === 0) {
    await db.topping.createMany({
      data: [
        { name: "Extra Keju", price: 3000 },
        { name: "Choco Lava", price: 3000 },
        { name: "Susu Kental Manis", price: 2000 },
        { name: "Meses", price: 2000 },
      ],
    });
  }
  await db.voucher.upsert({
    where: { code: "NUGASKENYANG" },
    update: {},
    create: { code: "NUGASKENYANG", discount: 3000, minOrder: 15000 },
  });
  console.log("Seed selesai. Admin:", email);
}

main().finally(() => db.$disconnect());
