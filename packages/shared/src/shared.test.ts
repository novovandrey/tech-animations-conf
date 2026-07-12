import {describe, expect, it} from 'vitest';
import {automaticPorts,cacheAsideSteps,captureFrameForStep,createCacheAsideDocument,documentTotalFrames,elementVisibleAtStep,exportDocumentJson,generateHanoiMoves,getTemplate,importDocumentJson,listTemplates,migrateDocument,renderRequestSchema,routeConnection,selectSlides,validateVisualizationDocument,visualizationDocumentSchema} from './index';

describe('template registry', () => {
  it('contains unique templates and composition IDs', () => {
    const templates = listTemplates();
    expect(templates).toHaveLength(5);
    expect(new Set(templates.map((template) => template.id)).size).toBe(templates.length);
    expect(getTemplate('cache-aside')?.compositionId).toBe('CacheAside');
  });
});

describe('semantic slide selection', () => {
  const steps = cacheAsideSteps();
  it('captures automatic steps only after actions complete', () => {
    const slides = selectSlides(steps,{mode:'automatic',includeTitleSlide:false,includeSummarySlide:false});
    expect(slides).toHaveLength(7);
    expect(slides[0]?.frame).toBe(77);
    expect(slides[6]?.stepId).toBe('client-response');
  });
  it('validates manual IDs and preserves template order', () => {
    const slides = selectSlides(steps,{mode:'manual',selectedStepIds:['client-response','cache-lookup'],includeTitleSlide:false,includeSummarySlide:false});
    expect(slides.map((slide)=>slide.stepId)).toEqual(['cache-lookup','client-response']);
    expect(()=>selectSlides(steps,{mode:'manual',selectedStepIds:['unknown'],includeTitleSlide:false,includeSummarySlide:false})).toThrow('Unknown step IDs');
  });
  it('calculates stable capture frames',()=>expect(captureFrameForStep(steps,2)).toBe(173));
  it('removes consecutive duplicate visual states',()=>{const duplicate=[steps[0]!,{...steps[1]!,visualStateKey:steps[0]!.visualStateKey}];expect(selectSlides(duplicate,{mode:'automatic',includeTitleSlide:false,includeSummarySlide:false})).toHaveLength(1);});
});

describe('validation and Hanoi',()=>{
  it('requires fixed output dimensions',()=>expect(()=>renderRequestSchema.parse({templateId:'cache-aside',props:{},output:{type:'video',width:1280,height:720,fps:30}})).toThrow());
  it('generates the correct three-disc move sequence',()=>{const moves=generateHanoiMoves(3);expect(moves).toHaveLength(7);expect(moves.map(({disc,from,to})=>`${disc}${from}${to}`)).toEqual(['1AC','2AB','1CB','3AC','1BA','2BC','1AC']);});
});

describe('VisualizationDocument',()=>{
  it('creates a schema-valid Cache-Aside scene from template props',()=>{const document=getTemplate('cache-aside')!.createDefaultDocument({title:'Editable',cacheLabel:'Redis'});expect(visualizationDocumentSchema.parse(document).title).toBe('Editable');expect(document.elements.find(item=>item.id==='cache')?.props.label).toBe('Redis');expect(document.connections).toHaveLength(7);expect(document.steps).toHaveLength(7);});
  it('keeps automatic connections attached after movement',()=>{const document=createCacheAsideDocument(),connection=document.connections.find(item=>item.id==='app-cache-read')!,before=routeConnection(document,connection);document.elements.find(item=>item.id==='cache')!.x+=240;const after=routeConnection(document,connection);expect(after.end.x).not.toBe(before.end.x);expect(after.end).toEqual({x:document.elements.find(item=>item.id==='cache')!.x,y:document.elements.find(item=>item.id==='cache')!.y+59});});
  it('chooses ports on the facing boundaries',()=>{const document=createCacheAsideDocument(),client=document.elements.find(item=>item.id==='client')!,application=document.elements.find(item=>item.id==='application')!;expect(automaticPorts(client,application)).toEqual({source:'right',target:'left'});});
  it('preserves manual control points while endpoints stay attached',()=>{const document=createCacheAsideDocument(),connection=document.connections[0]!;connection.routing='manual';connection.controlPoints=[{x:480,y:260},{x:580,y:320}];const first=routeConnection(document,connection);document.elements[0]!.y+=100;const second=routeConnection(document,connection);expect(second.points.slice(1,-1)).toEqual(connection.controlPoints);expect(second.start.y).toBe(first.start.y+100);});
  it('calculates duration from reordered and edited steps',()=>{const document=createCacheAsideDocument(),first=document.steps.shift()!;document.steps.push(first);document.steps[0]!.durationInFrames=90;expect(documentTotalFrames(document)).toBe(30+90+48*6+36);});
  it('reports dependency ordering and missing effect references',()=>{const document=createCacheAsideDocument();document.steps[0]!.dependsOn=['client-response'];document.steps[0]!.effects=[{type:'connection.activate',connectionId:'missing',animation:'travel'}];const messages=validateVisualizationDocument(document).map(issue=>issue.message);expect(messages).toContain('Client request depends on Client response.');expect(messages).toContain('Missing connection: missing');});
  it('exports, imports, and migrates JSON',()=>{const document=createCacheAsideDocument();expect(importDocumentJson(exportDocumentJson(document))).toEqual(document);const legacy=structuredClone(document) as unknown as Record<string,unknown>;delete legacy.version;delete legacy.timing;expect(migrateDocument(legacy).version).toBe(1);});
  it('can introduce an element on a later semantic step',()=>{const document=createCacheAsideDocument(),element=document.elements[0]!;element.hidden=true;document.steps[1]!.effects.push({type:'element.visibility',elementId:element.id,visible:true});expect(elementVisibleAtStep(document,element.id,document.steps[0]!.id)).toBe(false);expect(elementVisibleAtStep(document,element.id,document.steps[1]!.id)).toBe(true);});
});
