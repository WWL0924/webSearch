import OpenAI from 'openai'

Object.defineProperty(OpenAI.Embeddings.prototype, 'create', {
  value: async () => ({ data: [{ embedding: [1, 0, 0] }] })
})
