import { z } from 'zod'

// The Anthropic API wants JSON Schema for a tool's input; the pipeline wants zod to check
// what comes back. Writing both by hand is two sources of truth that drift silently, and
// the drift is invisible until the model sends an argument the validator rejects. This
// derives the schema Claude sees from the schema that checks it, so they cannot disagree.
//
// It covers only the shapes the tools use. Anything else throws at startup rather than
// emitting a schema that quietly describes the wrong thing.

export type JsonSchema = {
  type: string
  description?: string
  enum?: string[]
  items?: JsonSchema
  properties?: Record<string, JsonSchema>
  required?: string[]
  minimum?: number
  minItems?: number
  maxItems?: number
}

export function toJsonSchema(schema: z.ZodTypeAny): JsonSchema {
  const described = schema.description
  const built = build(schema)
  return described === undefined ? built : { ...built, description: described }
}

function build(schema: z.ZodTypeAny): JsonSchema {
  const def = schema._def as { typeName: string; [key: string]: unknown }

  switch (def.typeName) {
    case z.ZodFirstPartyTypeKind.ZodOptional:
    case z.ZodFirstPartyTypeKind.ZodDefault:
      return toJsonSchema((def.innerType ?? def.type) as z.ZodTypeAny)

    case z.ZodFirstPartyTypeKind.ZodString:
      return { type: 'string' }

    case z.ZodFirstPartyTypeKind.ZodBoolean:
      return { type: 'boolean' }

    case z.ZodFirstPartyTypeKind.ZodNumber:
      return numberSchema(schema as z.ZodNumber)

    case z.ZodFirstPartyTypeKind.ZodEnum:
      return { type: 'string', enum: [...(def.values as string[])] }

    case z.ZodFirstPartyTypeKind.ZodArray:
      return arraySchema(schema as z.ZodArray<z.ZodTypeAny>)

    case z.ZodFirstPartyTypeKind.ZodObject:
      return objectSchema(schema as z.ZodObject<z.ZodRawShape>)

    default:
      throw new Error(`toJsonSchema does not handle ${def.typeName}`)
  }
}

function numberSchema(schema: z.ZodNumber): JsonSchema {
  const built: JsonSchema = { type: 'number' }
  for (const check of schema._def.checks) {
    if (check.kind === 'min') built.minimum = check.value
  }
  return built
}

function arraySchema(schema: z.ZodArray<z.ZodTypeAny>): JsonSchema {
  const built: JsonSchema = { type: 'array', items: toJsonSchema(schema._def.type) }
  const { minLength, maxLength } = schema._def
  if (minLength !== null) built.minItems = minLength.value
  if (maxLength !== null) built.maxItems = maxLength.value
  return built
}

function objectSchema(schema: z.ZodObject<z.ZodRawShape>): JsonSchema {
  const properties: Record<string, JsonSchema> = {}
  const required: string[] = []

  for (const [key, value] of Object.entries(schema.shape)) {
    const field = value as z.ZodTypeAny
    properties[key] = toJsonSchema(field)
    if (!field.isOptional()) required.push(key)
  }

  return { type: 'object', properties, required }
}
