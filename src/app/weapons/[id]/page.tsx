import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DamageChart from "./DamageChart";
import TTKChart from "./TTKChart";
import Link from "next/link";
import { auth } from "@/auth";
import { ALLOWED_DISCORD_ID } from "@/lib/constants";
import DeleteWeaponButton from "./DeleteWeaponButton";
import { calculateTTK } from "@/lib/ttk";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const weaponId = Number(id);

  if (!Number.isInteger(weaponId)) {
    return { robots: { index: false, follow: false } };
  }

  const weapon = await prisma.weapon.findUnique({
    where: { id: weaponId },
    select: {
      name: true,
      fireRate: true,
      magazine: true,
      category: { select: { name: true } },
    },
  });

  if (!weapon) {
    return { robots: { index: false, follow: false } };
  }

  return {
    title: `${weapon.name} BF6 Stats: TTK & Damage | BF6 Weapon Stats`,
    description: `View ${weapon.name} (${weapon.category.name}) stats for Battlefield 6, including ${weapon.fireRate} RPM, damage by distance, and time-to-kill comparisons.`,
    alternates: {
      canonical: `/weapons/${weaponId}`,
    },
  };
}

export async function generateStaticParams() {
  const weapons = await prisma.weapon.findMany({
    select: { id: true },
  });

  return weapons.map((weapon: { id: number }) => ({
    id: weapon.id.toString(),
  }));
}

async function getWeapon(id: number) {
  const weapon = await prisma.weapon.findUnique({
    where: { id },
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
  return weapon;
}

export default async function WeaponDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const weaponId = parseInt(id);

  if (isNaN(weaponId)) {
    notFound();
  }

  const weapon = await getWeapon(weaponId);

  if (!weapon) {
    notFound();
  }

  const relatedWeapons = await prisma.weapon.findMany({
    where: { categoryId: weapon.categoryId, id: { not: weapon.id } },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const session = await auth();
  const canManageWeapons = session?.user?.discordId === ALLOWED_DISCORD_ID;
  const sortedDamages = [...weapon.damages].sort(
    (a, b) => a.distance - b.distance,
  );

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link href="/" className="text-blue-500 hover:text-blue-600">
            ← Back to List
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href={`/weapons/${weapon.id}/edit`}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Edit
            </Link>
            {canManageWeapons && (
              <DeleteWeaponButton
                weaponId={weapon.id}
                weaponName={weapon.name}
              />
            )}
          </div>
        </div>

        <h1 className="text-4xl font-bold mb-2">{weapon.name}</h1>
        <p className="text-gray-600 mb-8">{weapon.category.name}</p>

        <section className="border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-2">Data information</h2>
          <p>
            Weapon record last updated:{" "}
            <time dateTime={weapon.updatedAt.toISOString()}>
              {weapon.updatedAt.toISOString().slice(0, 10)} (UTC)
            </time>
          </p>
          <p className="mt-2 text-sm">
            This is the database record&apos;s update date, not necessarily the
            date the stats were verified in-game. The site administrator
            manually records weapon stats from the game and measures torso
            damage in the firing range. The applicable game patch has not been
            recorded.
          </p>
        </section>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="border rounded-lg p-6">
            <p className="text-sm text-gray-500">Fire Rate</p>
            <p className="text-2xl font-semibold">{weapon.fireRate} RPM</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-gray-500">Magazine</p>
            <p className="text-2xl font-semibold">{weapon.magazine}</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-gray-500">Reload Time</p>
            <p className="text-2xl font-semibold">{weapon.reloadTime}s</p>
          </div>
        </div>

        <div className="border rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Loadouts</h2>
          <div className="space-y-2">
            {weapon.loadouts.map(
              (loadout: {
                id: number;
                name: string;
                bulletVelocity: number;
              }) => (
                <div
                  key={loadout.id}
                  className="flex justify-between items-center p-3 border border-white rounded"
                >
                  <span className="font-medium text-white">{loadout.name}</span>
                  <span className="text-white">
                    {loadout.bulletVelocity} m/s
                  </span>
                </div>
              ),
            )}
          </div>
        </div>

        <div className="border rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">TTK by Distance</h2>
          <TTKChart
            damages={weapon.damages}
            fireRate={weapon.fireRate}
            loadouts={weapon.loadouts}
          />
        </div>

        {sortedDamages.length > 0 && (
          <div className="border rounded-lg p-6 mb-8 overflow-x-auto">
            <h2 className="text-2xl font-bold mb-2">Damage and TTK Table</h2>
            <p className="text-gray-600 mb-6">
              Damage is measured against the torso. TTK assumes a 100 HP target
              and includes bullet travel time and the time between shots at{" "}
              {weapon.fireRate} RPM. Each TTK value is calculated at the start
              of its distance range; travel time can increase within the range.
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-4">Distance range</th>
                  <th className="py-2 pr-4">Damage</th>
                  <th className="py-2 pr-4">Shots to Kill</th>
                  {weapon.loadouts.map((loadout) => (
                    <th key={loadout.id} className="py-2 pr-4">
                      TTK at range start: {loadout.name} (
                      {loadout.bulletVelocity} m/s)
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedDamages.map((damage, index) => (
                  <tr key={damage.id} className="border-b">
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {index === 0 ? 0 : damage.distance}m
                      {sortedDamages[index + 1]
                        ? ` to < ${sortedDamages[index + 1].distance}m`
                        : "+"}
                    </td>
                    <td className="py-2 pr-4">{damage.damage}</td>
                    <td className="py-2 pr-4">
                      {Math.ceil(100 / damage.damage)}
                    </td>
                    {weapon.loadouts.map((loadout) => (
                      <td key={loadout.id} className="py-2 pr-4">
                        {Math.round(
                          calculateTTK(
                            sortedDamages,
                            index === 0 ? 0 : damage.distance,
                            loadout.bulletVelocity,
                            weapon.fireRate,
                          ),
                        )}{" "}
                        ms
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">Damage by Distance</h2>
          <DamageChart damages={weapon.damages} />
        </div>

        {relatedWeapons.length > 0 && (
          <section className="border rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-4">
              Other {weapon.category.name} Weapons
            </h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {relatedWeapons.map((relatedWeapon) => (
                <li key={relatedWeapon.id}>
                  <Link
                    href={`/weapons/${relatedWeapon.id}`}
                    className="text-blue-500 hover:text-blue-600"
                  >
                    {relatedWeapon.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
