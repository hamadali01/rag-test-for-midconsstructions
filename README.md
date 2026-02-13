# RAG-Based Query Responder

## Setup

```bash
npm install
```

## Run

```bash
npm start
```

## Test

```bash
curl -X POST http://localhost:3000/query \
-H "Content-Type: application/json" \
-d '{"query":"Tell me about AI in fashion"}'
```

## Dependencies

- NestJS
- LangChain JS
- HuggingFace Transformers (Xenova)
- MemoryVectorStore
- sentence-transformers/all-MiniLM-L6-v2
- google/flan-t5-small
