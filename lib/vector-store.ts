type Vector = {
  id: string;
  embedding: number[];
  metadata: { text: string };
};

class VectorStore {
  private vectors: Vector[] = [];

  async clear() {
    this.vectors = [];
  }

  async add(vectors: Vector[]) {
    this.vectors.push(...vectors);
  }

  async query(queryEmbedding: number[], topK: number = 3) {
    // cosine similarity
    function cosineSim(a: number[], b: number[]) {
      const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
      const normA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
      const normB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
      return dot / (normA * normB);
    }

    return this.vectors
      .map((v) => ({
        ...v,
        score: cosineSim(queryEmbedding, v.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

export const vectorStore = new VectorStore();
