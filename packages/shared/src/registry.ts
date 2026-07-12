import {z} from 'zod';
import {generateHanoiMoves} from './hanoi';
import type {CacheAsideProps, HanoiProps, TemplateDefinition, TitleProps, VisualizationStep} from './types';
import {createCacheAsideDocument,createGenericDocument} from './document';

const cacheAsideSchema = z.object({
  title: z.string().trim().min(1).max(100),
  clientLabel: z.string().trim().min(1).max(50),
  applicationLabel: z.string().trim().min(1).max(50),
  cacheLabel: z.string().trim().min(1).max(50),
  databaseLabel: z.string().trim().min(1).max(50),
  showStepNumbers: z.boolean(),
});
const titleSchema = z.object({title: z.string().trim().min(1).max(100)});
const hanoiSchema = titleSchema.extend({discs: z.number().int().min(1).max(5)});

export const defaultCacheAsideProps: CacheAsideProps = {
  title: 'Cache-Aside Pattern', clientLabel: 'Client', applicationLabel: 'Application',
  cacheLabel: 'Cache', databaseLabel: 'Database', showStepNumbers: true,
};

export const cacheAsideSteps = (): VisualizationStep[] => [
  {id:'client-request',title:'Client request',description:'Client sends a request to the application.',durationInFrames:48,activeElementIds:['client','application','client-app-request'],captureAsSlide:true,visualStateKey:'request-arrived'},
  {id:'cache-lookup',title:'Cache lookup',description:'Application checks the cache for the requested key.',durationInFrames:48,activeElementIds:['application','cache','app-cache-read'],captureAsSlide:true,visualStateKey:'cache-lookup'},
  {id:'cache-miss',title:'Cache miss',description:'Cache reports that the key is not present.',durationInFrames:48,activeElementIds:['cache','application','cache-app-miss'],captureAsSlide:true,visualStateKey:'cache-miss'},
  {id:'database-read',title:'Database read',description:'Application requests the value from the database.',durationInFrames:48,activeElementIds:['application','database','app-db-read'],captureAsSlide:true,visualStateKey:'database-read'},
  {id:'database-response',title:'Database response',description:'Database returns the requested value.',durationInFrames:48,activeElementIds:['database','application','db-app-response'],captureAsSlide:true,visualStateKey:'database-response'},
  {id:'cache-fill',title:'Populate cache',description:'Application writes the returned value into the cache.',durationInFrames:48,activeElementIds:['application','cache','app-cache-write'],captureAsSlide:true,visualStateKey:'cache-filled'},
  {id:'client-response',title:'Client response',description:'Application returns the value to the client.',durationInFrames:48,activeElementIds:['application','client','app-client-response'],captureAsSlide:true,visualStateKey:'client-response'},
];

const staticSteps = (id: string, title: string, description: string): VisualizationStep[] => [{
  id, title, description, durationInFrames: 72, activeElementIds: [], captureAsSlide: true, visualStateKey: id,
}];

const definitions: TemplateDefinition[] = [
  {id:'cache-aside',title:'Cache-Aside',description:'Seven-step cache miss and population flow.',category:'Architecture',compositionId:'CacheAside',supportedOutputModes:['video','slides'],thumbnail:{accent:'#58c4ff',kind:'flow'},defaultProps:defaultCacheAsideProps as unknown as Record<string,unknown>,propsSchema:cacheAsideSchema,buildSteps:()=>cacheAsideSteps(),introDurationInFrames:30,finalHoldInFrames:36,createDefaultDocument:createCacheAsideDocument},
  {id:'caching-strategies',title:'Caching Strategies Overview',description:'Five technically distinct caching strategies in compact cards.',category:'Overview',compositionId:'CachingStrategies',supportedOutputModes:['video','slides'],thumbnail:{accent:'#a78bfa',kind:'grid'},defaultProps:{title:'Caching Strategies'},propsSchema:titleSchema,buildSteps:()=>staticSteps('overview','Five caching strategies','Read and write paths compared side by side.'),introDurationInFrames:24,finalHoldInFrames:30,createDefaultDocument:(props)=>createGenericDocument('caching-strategies',String(props.title??'Caching Strategies'))},
  {id:'infrastructure-comparison',title:'Infrastructure Comparison',description:'Load balancer, reverse proxy, and API gateway compared.',category:'Architecture',compositionId:'InfrastructureComparison',supportedOutputModes:['video','slides'],thumbnail:{accent:'#22d3a7',kind:'comparison'},defaultProps:{title:'Infrastructure Components'},propsSchema:titleSchema,buildSteps:()=>staticSteps('comparison','Infrastructure comparison','Three related components with distinct responsibilities.'),introDurationInFrames:24,finalHoldInFrames:30,createDefaultDocument:(props)=>createGenericDocument('infrastructure-comparison',String(props.title??'Infrastructure Components'))},
  {id:'tower-of-hanoi',title:'Tower of Hanoi',description:'Algorithm walkthrough synchronized with source code.',category:'Algorithms',compositionId:'TowerOfHanoi',supportedOutputModes:['video','slides'],thumbnail:{accent:'#fb7185',kind:'split'},defaultProps:{title:'Tower of Hanoi',discs:3},propsSchema:hanoiSchema,buildSteps:(raw)=>{const props=hanoiSchema.parse(raw) as HanoiProps;return generateHanoiMoves(props.discs).map((move,index)=>({id:`move-${index+1}`,title:`Move ${index+1}`,description:`Move disc ${move.disc} from ${move.from} to ${move.to}.`,durationInFrames:42,activeElementIds:[`disc-${move.disc}`],codeHighlight:{startLine:move.codeLine},captureAsSlide:true,visualStateKey:`move-${index+1}`}));},introDurationInFrames:24,finalHoldInFrames:30,createDefaultDocument:(props)=>createGenericDocument('tower-of-hanoi',String(props.title??'Tower of Hanoi'))},
  {id:'graph-algorithms',title:'Graph Algorithms',description:'Data-driven grid of ten common graph techniques.',category:'Overview',compositionId:'GraphAlgorithms',supportedOutputModes:['video','slides'],thumbnail:{accent:'#fbbf24',kind:'grid'},defaultProps:{title:'Graph Algorithms'},propsSchema:titleSchema,buildSteps:()=>staticSteps('overview','Graph algorithms overview','Ten reusable graph mini-diagrams.'),introDurationInFrames:24,finalHoldInFrames:30,createDefaultDocument:(props)=>createGenericDocument('graph-algorithms',String(props.title??'Graph Algorithms'))},
];

export const templateRegistry = new Map(definitions.map((definition) => [definition.id, definition]));

export const getTemplate = (id: string): TemplateDefinition | undefined => templateRegistry.get(id);

export const listTemplates = () => definitions.map((definition) => ({
  id:definition.id,title:definition.title,description:definition.description,category:definition.category,
  compositionId:definition.compositionId,supportedOutputModes:definition.supportedOutputModes,
  thumbnail:definition.thumbnail,
}));

export const parseTemplateProps = (id: string, props: Record<string, unknown>): Record<string, unknown> => {
  const definition = getTemplate(id);
  if (!definition) throw new Error(`Unknown template: ${id}`);
  return definition.propsSchema.parse({...definition.defaultProps, ...props}) as Record<string, unknown>;
};

export const titleProps = (raw: Record<string, unknown>): TitleProps => titleSchema.parse(raw) as TitleProps;
