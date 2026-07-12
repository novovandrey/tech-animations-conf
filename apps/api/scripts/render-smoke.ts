import {readFile} from 'node:fs/promises';
import path from 'node:path';
import AdmZip from 'adm-zip';
import {PNG} from 'pngjs';
import {createCacheAsideDocument,renderRequestSchema} from '@tech-animations/shared';
import {executeRender,apiDirectory} from '../src/render';

const document=createCacheAsideDocument({title:'Edited Cache-Aside Smoke Test'});
document.elements.find(item=>item.id==='cache')!.x=1380;
document.elements.find(item=>item.id==='database')!.y=720;
const manual=document.connections.find(item=>item.id==='app-db-read')!;
manual.routing='manual';manual.controlPoints=[{x:1040,y:700},{x:1260,y:750}];
const response=document.steps.pop()!;response.dependsOn=['database-response'];document.steps.splice(5,0,response);
const base={document};
const video=await executeRender(renderRequestSchema.parse({...base,output:{type:'video',width:1920,height:1080,fps:30}}));
if(video.outputType!=='video')throw new Error('Expected MP4 response');
await readFile(path.resolve(apiDirectory,video.fileUrl.replace(/^\/renders\//,'renders/')));
const slideResult=await executeRender(renderRequestSchema.parse({...base,output:{type:'slides',width:1920,height:1080,slideMode:'automatic',includeTitleSlide:true,includeSummarySlide:true}}));
if(slideResult.outputType!=='slides'||slideResult.slideCount!==9)throw new Error(`Expected 9 slides`);
const zipPath=path.resolve(apiDirectory,slideResult.fileUrl.replace(/^\/renders\//,'renders/')),zip=new AdmZip(zipPath),manifest=JSON.parse(zip.readAsText('manifest.json')) as {slides:{filename:string}[]};
if(manifest.slides.length!==9)throw new Error('Manifest slide count is incorrect');
for(const slide of manifest.slides){const image=PNG.sync.read(zip.readFile(slide.filename)!);if(image.width!==1920||image.height!==1080)throw new Error(`Invalid dimensions for ${slide.filename}`);}
console.log(`Smoke render passed: ${video.fileUrl} and ${slideResult.fileUrl}`);
