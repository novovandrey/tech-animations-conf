import {describe,expect,it} from 'vitest';
import {renderRequestSchema} from '@tech-animations/shared';
import {validateRenderRequest} from './render';

describe('render request validation',()=>{
  it('merges default template props',()=>{const request=renderRequestSchema.parse({templateId:'cache-aside',props:{title:'Demo'},output:{type:'video',width:1920,height:1080,fps:30}});expect(validateRenderRequest(request).props).toMatchObject({title:'Demo',clientLabel:'Client'});});
  it('rejects an empty manual selection',()=>{const request=renderRequestSchema.parse({templateId:'cache-aside',props:{},output:{type:'slides',width:1920,height:1080,slideMode:'manual',includeTitleSlide:false,includeSummarySlide:false}});expect(()=>validateRenderRequest(request)).toThrow('selectedStepIds');});
});
