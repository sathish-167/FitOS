# AI Coach Agent

## Task
Build the AI Coach chat module using Anthropic Claude claude-opus-4-5 with
streaming responses.

## Files to create
- src/app/(dashboard)/ai-coach/page.tsx   → chat UI
- src/app/api/ai/chat/route.ts            → streaming API route
- src/components/chat/MessageBubble.tsx   → message component
- src/components/chat/SuggestedPrompts.tsx

## API Route — src/app/api/ai/chat/route.ts
- Use Anthropic SDK streaming: client.messages.stream()
- Return a StreamingTextResponse
- System prompt must include:
  - User's last 5 workout logs (fetch from DB)
  - User's latest body metrics
  - User's current workout plan
  - User's nutrition average this week
- Save conversation to AiConversation model after each reply
- Protect route: user must be authenticated

## System Prompt Template
You are FitOS AI Coach, an expert personal trainer and nutritionist.
User profile: {name}, {age}, goal: {goal}, current weight: {weight}kg
Recent workouts: {last5Workouts}
This week nutrition avg: {calories}kcal, {protein}g protein
Respond concisely (under 4 sentences unless detail is requested).
Be specific, motivating, and data-driven.

## Chat UI
- Message bubbles: user right, assistant left
- Streaming text — show tokens as they arrive using ReadableStream
- Suggested prompt chips: "Review my last week", "Plan my next workout",
  "Fix my plateau", "Adjust my diet"
- Persist chat history in localStorage between page loads
- Loading skeleton while waiting for first token