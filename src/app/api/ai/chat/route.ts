import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { anthropic, AI_MODEL } from "@/lib/anthropic";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: unknown = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const { messages } = parsed.data;

    // Fetch context data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [recentLogs, latestMetric, latestPlan, todayNutrition, user] = await Promise.all([
      prisma.workoutLog.findMany({
        where: { userId: session.user.id, date: { gte: sevenDaysAgo } },
        orderBy: { date: "desc" },
        take: 5,
      }),
      prisma.bodyMetric.findFirst({ where: { userId: session.user.id }, orderBy: { date: "desc" } }),
      prisma.workoutPlan.findFirst({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" } }),
      prisma.nutritionLog.findMany({
        where: { userId: session.user.id, date: { gte: sevenDaysAgo } },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, calorieGoal: true, proteinGoal: true },
      }),
    ]);

    const avgCalories = todayNutrition.length > 0
      ? Math.round(todayNutrition.reduce((s, l) => s + l.totalCalories, 0) / todayNutrition.length)
      : 0;
    const avgProtein = todayNutrition.length > 0
      ? Math.round(todayNutrition.reduce((s, l) => s + l.protein, 0) / todayNutrition.length)
      : 0;

    interface ExEntry { name?: string; }
    const workoutSummary = recentLogs.map((l) => {
      const exercises = (l.exercises as ExEntry[]).slice(0, 3).map((e) => e.name ?? "exercise").join(", ");
      return `${new Date(l.date).toLocaleDateString()} — ${l.duration}min, ${l.calories}kcal (${exercises})`;
    }).join("\n");

    const systemPrompt = `You are FitOS AI Coach, an expert personal trainer and nutritionist.
User: ${user?.name ?? "Athlete"}
Current weight: ${latestMetric?.weight ? `${latestMetric.weight}kg` : "not logged"}
Active workout plan: ${latestPlan?.name ?? "none"}
Recent workouts (last 7 days):
${workoutSummary || "No workouts logged"}
This week avg nutrition: ${avgCalories} kcal/day, ${avgProtein}g protein/day
Calorie goal: ${user?.calorieGoal ?? 2200} kcal
Respond concisely (under 4 sentences unless detail is requested). Be specific, motivating, and data-driven.`;

    // Stream response
    const stream = anthropic.messages.stream({
      model: AI_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullText = "";
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              const text = event.delta.text;
              fullText += text;
              controller.enqueue(encoder.encode(text));
            }
          }
          // Save conversation
          await prisma.aiConversation.create({
            data: {
              userId: session.user.id,
              messages: [
                ...messages,
                { role: "assistant", content: fullText },
              ],
            },
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("[AI_CHAT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
