import {describe,expect,it} from 'vitest';
import {createCacheAsideDocument,renderRequestSchema} from '@tech-animations/shared';
import {validateRenderRequest} from './render';

describe('render request validation',()=>{
  it('merges default template props',()=>{const request=renderRequestSchema.parse({templateId:'cache-aside',props:{title:'Demo'},output:{type:'video',width:1920,height:1080,fps:30}});expect(validateRenderRequest(request).props).toMatchObject({title:'Demo',clientLabel:'Client'});});
  it('rejects an empty manual selection',()=>{const request=renderRequestSchema.parse({templateId:'cache-aside',props:{},output:{type:'slides',width:1920,height:1080,slideMode:'manual',includeTitleSlide:false,includeSummarySlide:false}});expect(()=>validateRenderRequest(request)).toThrow('selectedStepIds');});
});

describe('document render validation',()=>{
  it('passes edited geometry and timeline order through unchanged',()=>{const document=createCacheAsideDocument(),cache=document.elements.find(item=>item.id==='cache')!;cache.x=1460;const clientResponse=document.steps.pop()!;clientResponse.dependsOn=['database-response'];document.steps.splice(5,0,clientResponse);const request=renderRequestSchema.parse({document,output:{type:'video',width:1920,height:1080,fps:30}});const validated=validateRenderRequest(request);expect(validated.document?.elements.find(item=>item.id==='cache')?.x).toBe(1460);expect(validated.document?.steps[5]?.id).toBe('client-response');});
  it('blocks documents with invalid dependencies',()=>{const document=createCacheAsideDocument();document.steps[0]!.dependsOn=['cache-lookup'];const request=renderRequestSchema.parse({document,output:{type:'video',width:1920,height:1080,fps:30}});expect(()=>validateRenderRequest(request)).toThrow('depends on Cache lookup');});
});
