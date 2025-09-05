import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { vectorStore } from "@/lib/vector-store";
import pdf from "@/lib/pdfParser";


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function chunkText(text: string, chunkSize = 1000, overlap = 200): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    chunks.push(text.substring(i, i + chunkSize));
  }
  return chunks;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Clear old vectors
    await vectorStore.clear();

    // ✅ Convert uploaded File → Buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // ✅ Extract text with pdf-parse
    const pdfData = await pdf(buffer);
    const text = pdfData.text;

    // Split into chunks
    const textChunks = chunkText(text);

    // Generate embeddings with Gemini
    const embeddingModel = genAI.getGenerativeModel({ model: "embedding-001" });
    const embeddingsResponse = await embeddingModel.batchEmbedContents({
      requests: textChunks.map((chunk) => ({
        content: {
          role: "user",
          parts: [{ text: chunk }],
        },
      })),
    });

    // Store in vector store
    const vectors = embeddingsResponse.embeddings.map((embedding, i) => ({
      id: `${file.name}-${i}`,
      embedding: embedding.values,
      metadata: { text: textChunks[i] },
    }));

    await vectorStore.add(vectors);

    return NextResponse.json({ message: "PDF processed successfully!" }, { status: 200 });
  } catch (error) {
    console.error("Error processing PDF:", error);
    return NextResponse.json({ error: "Failed to process PDF" }, { status: 500 });
  }
}
