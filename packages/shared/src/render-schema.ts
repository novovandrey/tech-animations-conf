import {z} from 'zod';
import {visualizationDocumentSchema} from './document';

export const outputSchema = z.discriminatedUnion('type', [
  z.object({type:z.literal('video'),width:z.literal(1920),height:z.literal(1080),fps:z.literal(30)}),
  z.object({
    type:z.literal('slides'),width:z.literal(1920),height:z.literal(1080),
    slideMode:z.enum(['automatic','manual']),selectedStepIds:z.array(z.string()).optional(),
    includeTitleSlide:z.boolean(),includeSummarySlide:z.boolean(),
  }),
]);

export const renderRequestSchema = z.union([
  z.object({templateId:z.string().min(1),props:z.record(z.string(),z.unknown()),output:outputSchema,document:z.undefined().optional()}),
  z.object({document:visualizationDocumentSchema,output:outputSchema,templateId:z.string().optional(),props:z.record(z.string(),z.unknown()).optional()}),
]);

export type RenderRequest = z.infer<typeof renderRequestSchema>;
