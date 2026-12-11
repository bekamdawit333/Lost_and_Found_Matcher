import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { prisma } from "../src/lib/prisma.js";

const categoryNames = ["Bags", "Electronics", "Jewelry", "Books", "Clothing"];
const locationNames = [
  "Main Library",
  "Cafeteria",
  "Science Building",
  "Sports Centre",
];
const itemWords = [
  ["cobalt", "satchel", "moonstone", "brass", "zipper"],
  ["amber", "locket", "quartz", "enamel", "clasp"],
  ["onyx", "camera", "silver", "prism", "lens"],
  ["willow", "notebook", "indigo", "linen", "bookmark"],
  ["copper", "thermos", "cedar", "steel", "lid"],
  ["marble", "pendant", "velvet", "garnet", "chain"],
  ["coral", "umbrella", "maple", "canvas", "handle"],
  ["ivory", "textbook", "saffron", "leather", "cover"],
  ["bronze", "watch", "lavender", "ceramic", "dial"],
  ["fern", "scarf", "mustard", "wool", "fringe"],
];

const dayMilliseconds = 24 * 60 * 60 * 1000;
const eastAfricaOffsetMilliseconds = 3 * 60 * 60 * 1000;

function eastAfricaToday() {
  const nowInEastAfrica = new Date(Date.now() + eastAfricaOffsetMilliseconds);
  return new Date(
    Date.UTC(
      nowInEastAfrica.getUTCFullYear(),
      nowInEastAfrica.getUTCMonth(),
      nowInEastAfrica.getUTCDate(),
    ),
  );
}

function addDays(date, days) {
  return new Date(date.getTime() + days * dayMilliseconds);
}

function sampleTitle(label, words) {
  return `Sample ${label} ${words[0]} ${words[1]}`;
}

async function upsertOwnedPost(model, ownerField, data) {
  const existing = await model.findFirst({
    where: { [ownerField]: data[ownerField], title: data.title },
    select: { id: true },
  });

  if (existing) {
    return model.update({ where: { id: existing.id }, data });
  }

  return model.create({ data });
}

async function seed() {
  const passwordHash = await argon2.hash(randomBytes(32).toString("hex"));
  const seededAt = new Date();

  await prisma.$transaction(async (tx) => {
    const categories = [];
    for (const name of categoryNames) {
      categories.push(
        await tx.category.upsert({
          where: { nameKey: name.toLowerCase() },
          create: { name, nameKey: name.toLowerCase() },
          update: { name, isActive: true },
        }),
      );
    }

    const locations = [];
    for (const name of locationNames) {
      locations.push(
        await tx.location.upsert({
          where: { nameKey: name.toLowerCase() },
          create: { name, nameKey: name.toLowerCase() },
          update: { name, isActive: true },
        }),
      );
    }

    const users = [];
    for (let index = 0; index < 20; index += 1) {
      const number = String(index + 1).padStart(2, "0");
      const email = `sample-user-${number}@example.test`;
      users.push(
        await tx.user.upsert({
          where: { email },
          create: {
            fullName: `Sample User ${number}`,
            email,
            phone: `+254700000${String(index + 1).padStart(3, "0")}`,
            passwordHash,
            role: index === 0 ? "ADMIN" : "USER",
          },
          update: {
            fullName: `Sample User ${number}`,
            phone: `+254700000${String(index + 1).padStart(3, "0")}`,
            role: index === 0 ? "ADMIN" : "USER",
            isActive: true,
          },
        }),
      );
    }

    const today = eastAfricaToday();

    for (let index = 0; index < 30; index += 1) {
      const group = index < 10 ? 0 : index < 20 ? 1 : index < 25 ? 2 : 3;
      const wordsIndex = index % itemWords.length;
      const lostWords = itemWords[wordsIndex];
      const lostDate = addDays(today, -(35 + (index % 10)));
      const owner = users[index % users.length];
      const finder = users[(index + 1) % users.length];
      const categoryIndex = index % categories.length;
      const locationIndex = index % locations.length;
      const lostCategory = categories[categoryIndex];
      const lostLocation = locations[locationIndex];
      const lostLabel = ["matched", "below-cutoff", "before-loss", "category-check"][
        group
      ];
      const lostReportTitle = sampleTitle(lostLabel, lostWords);

      await upsertOwnedPost(tx.lostReport, "ownerId", {
        ownerId: owner.id,
        title: lostReportTitle,
        description: lostWords.slice(2).join(" "),
        categoryId: lostCategory.id,
        locationId: lostLocation.id,
        dateLost: lostDate,
        periodStartedAt: seededAt,
        distinguishingMarks: `Sample distinction ${index + 1}`,
        status: "OPEN",
      });

      let foundWords = lostWords;
      let foundCategory = lostCategory;
      let foundLocation = lostLocation;
      let daysAfterLoss = (index % 3) + 1;
      const foundLabel = lostLabel;

      if (group === 1) {
        foundWords = itemWords[(wordsIndex + 1) % itemWords.length];
        foundLocation = locations[(locationIndex + 1) % locations.length];
        daysAfterLoss = 20;
      } else if (group === 2) {
        daysAfterLoss = -1;
      } else if (group === 3) {
        foundCategory = categories[(categoryIndex + 1) % categories.length];
      }

      const foundItemTitle = sampleTitle(foundLabel, foundWords);
      await upsertOwnedPost(tx.foundItem, "finderId", {
        finderId: finder.id,
        title: foundItemTitle,
        description: foundWords.slice(2).join(" "),
        categoryId: foundCategory.id,
        locationId: foundLocation.id,
        dateFound: addDays(lostDate, daysAfterLoss),
        periodStartedAt: seededAt,
        keepingPlace: "Sample campus reception",
        verificationQuestion: "What is one identifying detail?",
        verificationAnswer: `Sample answer ${index + 1}`,
        status: "AVAILABLE",
      });
    }
  });

  console.log("Seeded 20 users, 30 lost reports, and 30 found items.");
}

seed()
  .catch((error) => {
    console.error("Sample data seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
