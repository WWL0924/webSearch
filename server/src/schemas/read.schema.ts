import { file, z } from "zod"

export const readDocSectionInputSchema = z.object({
  filePath: z.string(),
  section: z.string().optional()
})

export const agentReadDocSectionInputSchema = readDocSectionInputSchema.extend({
  section: z.string().trim().min(1)
})

export const readDocSectionOutputSchema = z.object({
  content: z.string(),
  filePath: z.string(),
  section: z.string().nullable(),
  truncated: z.boolean()
})

export type readDocSectionInputType = z.infer<typeof readDocSectionInputSchema>
export type readDocSectionOutputType = z.infer<typeof readDocSectionOutputSchema>
