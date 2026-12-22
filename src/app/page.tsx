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

        <section className="border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-2">How to compare weapon TTK</h2>
          <p>
            Compare Battlefield 6 weapons and barrel variants by time to kill
            (TTK) at distances from 0 to 100 meters. Use the category checkboxes
            to filter weapons and the distance slider to update the ranking.
            Select a weapon name for its damage and TTK charts.
          </p>
          <p className="mt-2">
            TTK is calculated against a target with 100 HP using the recorded
            torso damage at the selected distance. It includes bullet travel
            time and the time between shots based on fire rate, assuming every
            shot hits and the first shot is fired immediately. Lower TTK ranks
            higher.
          </p>
        </section>

        <section className="border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-2">Data information</h2>
          <p>
            The site administrator manually records weapon stats from the game.
            Damage values are measured against the torso in the firing range.
            The applicable game patch has not been recorded.
          </p>
          <p className="mt-2 text-sm">
            Individual weapon pages show when each weapon record was last
            updated in the database. This is not necessarily the date the stats
            were verified in-game.
          </p>
        </section>

        <RankingTable weapons={weapons} categories={categories} />
      </div>
    </div>
  );
}
