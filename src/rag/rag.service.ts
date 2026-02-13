import { Injectable, OnModuleInit } from '@nestjs/common';
import { MemoryVectorStore } from '@langchain/classic/vectorstores/memory';
import { Document } from '@langchain/core/documents';
import { pipeline } from '@xenova/transformers';

@Injectable()
export class RagService implements OnModuleInit {
  private vectorStore: MemoryVectorStore;
  private embeddings: any;
  private generator: any;

  private documents = [
    'AI in fashion enables virtual try-on experiences using computer vision and augmented reality, allowing customers to see how clothes fit without physical trials.',
    'Blockchain in recruitment provides transparent and tamper-proof verification of candidate credentials, work history, and certifications.',
    'Indoor climbing apps track routes, difficulty levels, and personal progress while connecting climbers with gyms and community challenges.',
    'Generative AI styling assistants analyze personal preferences, body types, and current trends to suggest personalized outfit combinations.',
    'Privacy-first AI assistants process data locally on-device, ensuring user information never leaves the device and maintaining complete data sovereignty.',
  ];

  async onModuleInit() {
    this.embeddings = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    this.generator = await pipeline('text2text-generation', 'Xenova/flan-t5-small');

    const docs = this.documents.map(
      (content, idx) => new Document({ pageContent: content, metadata: { id: idx } })
    );

    const embedder = {
      embedDocuments: async (texts: string[]) => {
        const embeddings = [];
        for (const text of texts) {
          const output = await this.embeddings(text, { pooling: 'mean', normalize: true });
          embeddings.push(Array.from(output.data));
        }
        return embeddings;
      },
      embedQuery: async (text: string) => {
        const output = await this.embeddings(text, { pooling: 'mean', normalize: true });
        return Array.from(output.data);
      },
    };

    this.vectorStore = await MemoryVectorStore.fromDocuments(docs, embedder as any);
  }

  async processQuery(query: string) {
    const retrievedDocs = await this.vectorStore.similaritySearch(query, 2);
    const context = retrievedDocs.map((doc) => doc.pageContent).join('\n\n');

    const prompt = `Based on the context below:
${context}

Answer the question:
${query}

Keep the answer concise.`;

    const result = await this.generator(prompt, { max_length: 100 });
    const response = result[0].generated_text;

    return {
      query,
      retrieved_context: context,
      generated_response: response,
    };
  }
}
