import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotProfile } from "@/features/orbit/bot-profile";
import { botBySlug, bots } from "@/features/orbit/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return bots.map((bot) => ({ slug: bot.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const bot = botBySlug(slug);
  if (!bot) return { title: "Bot not found" };
  return { title: `${bot.name} — ${bot.role} bot`, description: `${bot.tagline} ${bot.summary}` };
}

export default async function BotPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!botBySlug(slug)) notFound();
  return <BotProfile key={slug} slug={slug} />;
}
