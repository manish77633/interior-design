import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/db.js";
import { homeContent, initialProjects } from "../../web/lib/home-content.js";

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (Boolean(email) !== Boolean(password))
    throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD.");
  if (email && password) {
    if (
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      Buffer.byteLength(password) < 12 ||
      Buffer.byteLength(password) > 72
    )
      throw new Error("Use a valid email and a password of 12–72 bytes.");
    await db.adminUser.upsert({
      where: { email },
      update: {},
      create: { email, passwordHash: await bcrypt.hash(password, 12) },
    });
  }
  for (const [index, category] of homeContent.categories.entries()) {
    const record = await db.category.upsert({
      where: { slug: category.id },
      update: {},
      create: {
        slug: category.id,
        name: category.name,
        description: category.description,
        imageUrl: category.image.src,
        sortOrder: index,
        published: true,
      },
    });
    for (const project of initialProjects.filter(
      (item) => item.categorySlug === category.id,
    )) {
      await db.project.upsert({
        where: { slug: project.slug },
        update: {},
        create: {
          slug: project.slug,
          categoryId: record.id,
          name: project.name,
          description: project.description,
          coverUrl: project.image.src,
          coverAlt: project.image.alt,
          featured: project.featured,
          published: true,
          sample: true,
        },
      });
    }
  }
  for (const [index, faq] of homeContent.faqs.entries()) {
    const draft = await db.faq.findFirst({
      where: { question: faq.question },
      select: { id: true },
    });
    if (!draft)
      await db.faq.create({
        data: {
          question: faq.question,
          answer: `TO VERIFY — ${faq.answer}`,
          sortOrder: index,
        },
      });
  }
  console.log("Sample concepts and unpublished FAQ drafts are ready.");
}

seed()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Seed failed.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
