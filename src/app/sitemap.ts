import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const siteUrl = "https://bf6-weapon-stats.vercel.app";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const weapons = await prisma.weapon.findMany({
    select: { id: true },
    orderBy: { id: "asc" },
  });

  return [
    { url: siteUrl },
    ...weapons.map(({ id }) => ({
      url: `${siteUrl}/weapons/${id}`,
    })),
  ];
}
