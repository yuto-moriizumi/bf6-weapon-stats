import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import RankingTable from "@/components/RankingTable";
import Link from "next/link";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Battlefield 6 Weapon TTK Rankings | BF6 Weapon Stats",
  description:
    "Compare Battlefield 6 weapon time-to-kill (TTK), damage, fire rate, and bullet velocity across weapon classes and distances.",
  alternates: {
    canonical: "/",
  },
};

async function getWeaponsWithDamages() {
  const weapons = await prisma.weapon.findMany({
    include: {
      damages: {
        orderBy: {
          distance: "asc",
        },
      },
      loadouts: {
        orderBy: {
          name: "asc",
        },
      },
      category: true,
    },
  });
  return weapons;
}

async function getCategories() {
  const categories = await prisma.weaponCategory.findMany({
    orderBy: {
      name: "asc",
    },
  });
  return categories;
}

export default async function Home() {
  const weapons = await getWeaponsWithDamages();
  const categories = await getCategories();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">BF6 Weapon Rankings by TTK</h1>
          <Link
            href="/weapons/new"
            className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add New Weapon
          </Link>
        </div>

        <RankingTable weapons={weapons} categories={categories} />
      </div>
    </div>
  );
}
