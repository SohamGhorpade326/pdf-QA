import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { vectorStore } from "@/lib/vector-store";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();

    if (!question) {
      return NextResponse.json({ error: "No question provided" }, { status: 400 });
    }

    // 1) Embed the question (pass a plain string → no 'role' typing issues)
    const embeddingModel = genAI.getGenerativeModel({ model: "embedding-001" });
    const embedRes = await embeddingModel.embedContent(question);
    const queryEmbedding = embedRes.embedding.values;

    // 2) Retrieve top chunks from your vector store
    const topMatches = await vectorStore.query(queryEmbedding, 3);
    const context = topMatches.map((m) => m.metadata.text).join("\n");

    // 3) Ask Gemini. Use the simple string form too (no roles/parts typing).
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
    const prompt =
      `You are a helpful assistant. Use ONLY the context to answer.\n\n` +
      `Context:\n${context}\n\n` +
      `Question: ${question}\n\n` +
      `If the context does not contain the answer, say "I couldn’t find that in the PDF."`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    return NextResponse.json({ answer }, { status: 200 });
  } catch (err) {
    console.error("Error in chat:", err);
    return NextResponse.json({ error: "Failed to get answer" }, { status: 500 });
  }
}
