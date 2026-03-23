import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { anthropic, AI_MODEL } from "@/lib/anthropic";
import { z } from "zod";

const generateSchema = z.object({
  goal: z.enum(["LOSE_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]),
  calories: z.number().int().min(1000).max(5000),
  restrictions: z.enum(["None", "Vegetarian", "Vegan", "Gluten-free"]).default("None"),
  days: z.number().int().min(1).max(7),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: unknown = await request.json();
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { goal, calories, restrictions, days } = parsed.data;
    const goalText = goal === "LOSE_WEIGHT" ? "lose weight" : goal === "BUILD_MUSCLE" ? "build muscle" : "maintain weight";
    const protein = Math.round(calories * 0.3 / 4);

    const prompt = `Generate a ${days}-day meal plan for someone who wants to ${goalText}.
Daily target: ${calories} kcal, ${protein}g protein.
Dietary restrictions: ${restrictions}.

Return ONLY a valid JSON array (no markdown, no explanation) with this exact structure:
[
  {
    "day": 1,
    "meals": {
      "breakfast": { "name": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "foods": ["..."] },
      "lunch": { "name": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "foods": ["..."] },
      "dinner": { "name": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "foods": ["..."] },
      "snacks": { "name": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0, "foods": ["..."] }
    },
    "totalCalories": 0,
    "totalProtein": 0
  }
]`;

    const message = await anthropic.messages.create({
      model: AI_MODEL,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const plan = JSON.parse(text) as unknown;

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("[GENERATE_PLAN]", error);
    return NextResponse.json({ error: "Failed to generate plan" }, { status: 500 });
  }
}
