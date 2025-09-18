import "server-only";

import { notFound } from "next/navigation";
import { unstable_cache as cache } from "next/cache";
import prisma from "./db";
import { capitalize } from "./utils";

export const fetchEventsByCity = cache(
  async (city: string, page = 1) => {
    const whereClause = city === "all" ? {} : { city: capitalize(city) };
    const events = await prisma.eventoEvent.findMany({
      where: whereClause,
      orderBy: {
        date: "asc",
      },
      take: 6,
      skip: (page - 1) * 6,
    });
    let totalCount = 0;
    if (city === "all") {
      totalCount = await prisma.eventoEvent.count();
    } else {
      totalCount = await prisma.eventoEvent.count({
        where: {
          city: capitalize(city),
        },
      });
    }
    if (!events) {
      throw new Error(`Failed to fetch events for city: ${city}`);
    }
    return { events, totalCount };
  },
  ["events", "by-city"],
  { revalidate: 300 }
);

export const fetchEventBySlug = cache(
  async (slug: string) => {
    const event = await prisma.eventoEvent.findUnique({
      where: { slug: slug },
    });
    if (!event) {
      return notFound();
    }
    return event;
  },
  ["event", "by-slug"],
  { revalidate: 300 }
);
