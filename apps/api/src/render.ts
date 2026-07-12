import {createWriteStream} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import archiver from 'archiver';
import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import {getTemplate,parseTemplateProps,selectSlides,validateVisualizationDocument,type RenderRequest,type VisualizationStep} from '@tech-animations/shared';

const directory=path.dirname(fileURLToPath(import.meta.url));
export const apiDirectory=path.resolve(directory,'..');
export const workspaceDirectory=path.resolve(apiDirectory,'../..');
export const rendersDirectory=path.resolve(apiDirectory,'renders');
const rendererEntry=path.resolve(workspaceDirectory,'apps/renderer/src/index.ts');
let bundlePromise:Promise<string>|undefined;
const getRendererBundle=()=>bundlePromise??=bundle({entryPoint:rendererEntry});

export const ensureRendersDirectory=()=>mkdir(rendersDirectory,{recursive:true});

export const validateRenderRequest=(body:RenderRequest)=>{
  if(body.document){
    const template=getTemplate(body.document.templateId);
    if(!template)throw new Error(`Unknown template: ${body.document.templateId}`);
    const errors=validateVisualizationDocument(body.document).filter(issue=>issue.severity==='error');
    if(errors.length)throw new Error(`Document validation failed: ${errors.map(issue=>issue.message).join(' ')}`);
    if(body.output.type==='slides'){
      if(body.output.slideMode==='manual'&&!body.output.selectedStepIds?.length)throw new Error('Manual slide mode requires selectedStepIds');
      selectSlides(body.document.steps as unknown as VisualizationStep[],{mode:body.output.slideMode,selectedStepIds:body.output.selectedStepIds,includeTitleSlide:body.output.includeTitleSlide,includeSummarySlide:body.output.includeSummarySlide},body.document.timing.introDurationInFrames,body.document.timing.finalHoldInFrames);
    }
    return {template,props:{document:body.document},document:body.document};
  }
  const template=getTemplate(body.templateId);
  if(!template)throw new Error(`Unknown template: ${body.templateId}`);
  if(!template.supportedOutputModes.includes(body.output.type))throw new Error(`${body.output.type} is not supported for ${body.templateId}`);
  const props=parseTemplateProps(body.templateId,body.props);
  if(body.output.type==='slides'){
    if(body.output.slideMode==='manual'&&!body.output.selectedStepIds?.length)throw new Error('Manual slide mode requires selectedStepIds');
    selectSlides(template.buildSteps(props),{mode:body.output.slideMode,selectedStepIds:body.output.selectedStepIds,includeTitleSlide:body.output.includeTitleSlide,includeSummarySlide:body.output.includeSummarySlide},template.introDurationInFrames,template.finalHoldInFrames);
  }
  return {template,props,document:undefined};
};

const safeSlug=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'slide';
const zipDirectory=async(source:string,target:string)=>new Promise<void>((resolve,reject)=>{const output=createWriteStream(target),archive=archiver('zip',{zlib:{level:9}});output.on('close',resolve);archive.on('error',reject);archive.pipe(output);archive.directory(source,false);void archive.finalize();});

export const executeRender=async(body:RenderRequest)=>{
  const {template,props,document}=validateRenderRequest(body);
  await ensureRendersDirectory();
  const serveUrl=await getRendererBundle();
  const composition=await selectComposition({serveUrl,id:document?'UniversalDocument':template.compositionId,inputProps:props});
  const renderId=`${template.id}-${Date.now()}-${randomUUID().slice(0,8)}`;
  const renderDirectory=path.join(rendersDirectory,renderId);
  await mkdir(renderDirectory,{recursive:true});

  if(body.output.type==='video'){
    const outputLocation=path.join(renderDirectory,'output.mp4');
    await renderMedia({composition,serveUrl,codec:'h264',outputLocation,inputProps:props});
    return {status:'completed' as const,outputType:'video' as const,fileUrl:`/renders/${renderId}/output.mp4`};
  }

  const steps=(document?.steps as unknown as VisualizationStep[]|undefined)??template.buildSteps(props);
  const intro=document?.timing.introDurationInFrames??template.introDurationInFrames,hold=document?.timing.finalHoldInFrames??template.finalHoldInFrames;
  const selected=selectSlides(steps,{mode:body.output.slideMode,selectedStepIds:body.output.selectedStepIds,includeTitleSlide:body.output.includeTitleSlide,includeSummarySlide:body.output.includeSummarySlide},intro,hold);
  const slidesDirectory=path.join(renderDirectory,'slides');
  await mkdir(slidesDirectory,{recursive:true});
  const slides=[] as {index:number;stepId:string;filename:string;title:string;frame:number}[];
  for(let index=0;index<selected.length;index+=1){
    const slide=selected[index]!,filename=`${String(index+1).padStart(3,'0')}-${safeSlug(slide.stepId)}.png`;
    const frame=Math.min(slide.frame,composition.durationInFrames-1);
    await renderStill({composition,serveUrl,output:path.join(slidesDirectory,filename),frame,inputProps:props,imageFormat:'png'});
    slides.push({index:index+1,stepId:slide.stepId,filename,title:slide.title,frame});
  }
  const manifest={templateId:template.id,width:1920,height:1080,slides};
  await writeFile(path.join(slidesDirectory,'manifest.json'),JSON.stringify(manifest,null,2),'utf8');
  const zipLocation=path.join(renderDirectory,'slides.zip');
  await zipDirectory(slidesDirectory,zipLocation);
  return {status:'completed' as const,outputType:'slides' as const,slideCount:slides.length,fileUrl:`/renders/${renderId}/slides.zip`,manifestUrl:`/renders/${renderId}/slides/manifest.json`};
};
