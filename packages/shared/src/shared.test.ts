import {describe, expect, it} from 'vitest';
import {cacheAsideSteps, captureFrameForStep, generateHanoiMoves, getTemplate, listTemplates, renderRequestSchema, selectSlides} from './index';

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
