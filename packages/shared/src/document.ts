import {z} from 'zod';

export const DESIGN_WIDTH=1920;
export const DESIGN_HEIGHT=1080;
export const VISUALIZATION_DOCUMENT_VERSION=1 as const;

const id=z.string().trim().min(1);
const finite=z.number().finite();
const elementType=z.enum(['client','application','service','cache','database','queue','server','gateway','graph-node','code-panel','text','shape']);
const port=z.enum(['top','right','bottom','left','auto']);
const effectSchema=z.discriminatedUnion('type',[
  z.object({type:z.literal('connection.activate'),connectionId:id,animation:z.enum(['activate','travel','reveal']).default('activate'),direction:z.enum(['forward','reverse']).optional(),label:z.string().optional()}),
  z.object({type:z.literal('element.state'),elementId:id,state:z.string().min(1)}),
  z.object({type:z.literal('element.visibility'),elementId:id,visible:z.boolean()}),
  z.object({type:z.literal('element.move'),elementId:id,x:finite,y:finite}),
  z.object({type:z.literal('element.text'),elementId:id,text:z.string()}),
  z.object({type:z.literal('code.highlight'),elementId:id,startLine:z.number().int().positive(),endLine:z.number().int().positive()}),
  z.object({type:z.literal('step.message'),message:z.string()}),
]);

export const visualizationDocumentSchema=z.object({
  version:z.literal(VISUALIZATION_DOCUMENT_VERSION),
  id:id,
  templateId:id,
  title:z.string().min(1),
  canvas:z.object({width:z.literal(DESIGN_WIDTH),height:z.literal(DESIGN_HEIGHT),background:z.string(),gridSize:z.number().positive(),theme:z.enum(['dark','light']).default('dark')}),
  elements:z.array(z.object({
    id,type:elementType,x:finite,y:finite,width:z.number().positive(),height:z.number().positive(),rotation:finite.optional(),zIndex:z.number().int(),locked:z.boolean(),hidden:z.boolean(),props:z.record(z.string(),z.any()),
  })),
  connections:z.array(z.object({
    id,sourceElementId:id,sourcePort:port,targetElementId:id,targetPort:port,routing:z.enum(['straight','curved','orthogonal','manual']),direction:z.enum(['forward','reverse','bidirectional','none']),style:z.object({line:z.enum(['solid','dashed']),operation:z.enum(['solid','dashed','request','response','read','write','miss','acknowledgement']),color:z.string().optional()}),controlPoints:z.array(z.object({x:finite,y:finite})).optional(),label:z.string().optional(),
  })),
  steps:z.array(z.object({id,title:z.string().min(1),description:z.string().optional(),durationInFrames:z.number().int(),dependsOn:z.array(id).optional(),effects:z.array(effectSchema),captureAsSlide:z.boolean()})),
  export:z.object({fps:z.literal(30),width:z.literal(DESIGN_WIDTH),height:z.literal(DESIGN_HEIGHT),includeTitleSlide:z.boolean(),includeSummarySlide:z.boolean()}),
  timing:z.object({introDurationInFrames:z.number().int().nonnegative(),finalHoldInFrames:z.number().int().nonnegative()}),
});

export type VisualizationDocument=z.infer<typeof visualizationDocumentSchema>;
export type SceneElement=VisualizationDocument['elements'][number];
export type SceneConnection=VisualizationDocument['connections'][number];
export type TimelineStep=VisualizationDocument['steps'][number];
export type StepEffect=TimelineStep['effects'][number];
export type ConnectionPort=SceneConnection['sourcePort'];
export type Point={x:number;y:number};
export type ValidationIssue={severity:'error'|'warning';path:string;message:string};

const uid=(prefix:string)=>`${prefix}-${Math.random().toString(36).slice(2,9)}`;
export const createId=uid;

export const createCacheAsideDocument=(raw:Record<string,unknown>={}):VisualizationDocument=>{
  const labels={client:String(raw.clientLabel??'Client'),application:String(raw.applicationLabel??'Application'),cache:String(raw.cacheLabel??'Cache'),database:String(raw.databaseLabel??'Database')};
  const elements:VisualizationDocument['elements']=[
    {id:'client',type:'client',x:115,y:451,width:230,height:118,zIndex:3,locked:false,hidden:false,props:{label:labels.client,accent:'#58c4ff'}},
    {id:'application',type:'application',x:645,y:451,width:230,height:118,zIndex:3,locked:false,hidden:false,props:{label:labels.application,accent:'#a78bfa'}},
    {id:'cache',type:'cache',x:1125,y:296,width:230,height:118,zIndex:3,locked:false,hidden:false,props:{label:labels.cache,subtitle:'fast key/value store',accent:'#fbbf24'}},
    {id:'database',type:'database',x:1330,y:576,width:230,height:118,zIndex:3,locked:false,hidden:false,props:{label:labels.database,subtitle:'source of truth',accent:'#22d3a7'}},
  ];
  const connection=(idValue:string,sourceElementId:string,targetElementId:string,label:string,operation:SceneConnection['style']['operation'],sourcePort:ConnectionPort='auto',targetPort:ConnectionPort='auto'):SceneConnection=>({id:idValue,sourceElementId,sourcePort,targetElementId,targetPort,routing:'curved',direction:'forward',style:{line:operation==='miss'?'dashed':'solid',operation},label});
  const connections=[
    connection('client-app-request','client','application','REQUEST','request','right','left'),
    connection('app-cache-read','application','cache','READ','read','right','left'),
    connection('cache-app-miss','cache','application','MISS','miss','bottom','top'),
    connection('app-db-read','application','database','READ','read','right','left'),
    connection('db-app-response','database','application','DATA','response','top','bottom'),
    connection('app-cache-write','application','cache','WRITE','write','top','bottom'),
    connection('app-client-response','application','client','RESPONSE','response','bottom','bottom'),
  ];
  const step=(idValue:string,title:string,description:string,connectionId:string,dependsOn:string[]=[],animation:'activate'|'travel'|'reveal'='travel'):TimelineStep=>({id:idValue,title,description,durationInFrames:48,dependsOn,effects:[{type:'connection.activate',connectionId,animation}],captureAsSlide:true});
  return {version:1,id:uid('document'),templateId:'cache-aside',title:String(raw.title??'Cache-Aside Pattern'),canvas:{width:1920,height:1080,background:'#071018',gridSize:20,theme:'dark'},elements,connections,steps:[
    step('client-request','Client request','Client sends a request to the application.','client-app-request'),
    step('cache-lookup','Cache lookup','Application checks the cache for the requested key.','app-cache-read',['client-request']),
    step('cache-miss','Cache miss','Cache reports that the key is not present.','cache-app-miss',['cache-lookup']),
    step('database-read','Database read','Application requests the value from the database.','app-db-read',['cache-miss']),
    step('database-response','Database response','Database returns the requested value.','db-app-response',['database-read']),
    step('cache-fill','Populate cache','Application writes the returned value into the cache.','app-cache-write',['database-response']),
    step('client-response','Client response','Application returns the value to the client.','app-client-response',['cache-fill']),
  ],export:{fps:30,width:1920,height:1080,includeTitleSlide:true,includeSummarySlide:true},timing:{introDurationInFrames:30,finalHoldInFrames:36}};
};

export const createGenericDocument=(templateId:string,title:string):VisualizationDocument=>({
  version:1,id:uid('document'),templateId,title,canvas:{width:1920,height:1080,background:'#071018',gridSize:20,theme:'dark'},
  elements:[{id:'title-card',type:'text',x:360,y:380,width:1200,height:220,zIndex:2,locked:false,hidden:false,props:{label:title,fontSize:72,accent:'#58c4ff'}}],connections:[],
  steps:[{id:'overview',title:'Overview',description:`${title} overview`,durationInFrames:72,effects:[{type:'element.state',elementId:'title-card',state:'active'}],captureAsSlide:true}],
  export:{fps:30,width:1920,height:1080,includeTitleSlide:true,includeSummarySlide:true},timing:{introDurationInFrames:24,finalHoldInFrames:30},
});

export const documentTotalFrames=(document:VisualizationDocument)=>document.timing.introDurationInFrames+document.steps.reduce((sum,step)=>sum+step.durationInFrames,0)+document.timing.finalHoldInFrames;

export const elementVisibleAtStep=(document:VisualizationDocument,elementId:string,stepId?:string)=>{
  const element=document.elements.find(item=>item.id===elementId);if(!element)return false;
  let visible=!element.hidden;const targetIndex=stepId?document.steps.findIndex(step=>step.id===stepId):document.steps.length-1;
  document.steps.slice(0,Math.max(0,targetIndex)+1).forEach(step=>step.effects.forEach(effect=>{if(effect.type==='element.visibility'&&effect.elementId===elementId)visible=effect.visible;}));
  return visible;
};

export const validateVisualizationDocument=(document:VisualizationDocument):ValidationIssue[]=>{
  const issues:ValidationIssue[]=[];const elements=new Set(document.elements.map(item=>item.id));const connections=new Set(document.connections.map(item=>item.id));const steps=new Map(document.steps.map((step,index)=>[step.id,index]));
  const duplicate=(items:{id:string}[],path:string)=>{const seen=new Set<string>();items.forEach((item,index)=>{if(seen.has(item.id))issues.push({severity:'error',path:`${path}.${index}.id`,message:`Duplicate ID: ${item.id}`});seen.add(item.id);});};
  duplicate(document.elements,'elements');duplicate(document.connections,'connections');duplicate(document.steps,'steps');
  document.connections.forEach((connection,index)=>{if(!elements.has(connection.sourceElementId))issues.push({severity:'error',path:`connections.${index}.sourceElementId`,message:`Missing source element: ${connection.sourceElementId}`});if(!elements.has(connection.targetElementId))issues.push({severity:'error',path:`connections.${index}.targetElementId`,message:`Missing target element: ${connection.targetElementId}`});});
  document.steps.forEach((step,index)=>{if(step.durationInFrames<=0)issues.push({severity:'error',path:`steps.${index}.durationInFrames`,message:`${step.title} has a zero or negative duration.`});for(const dependency of step.dependsOn??[]){const dependencyIndex=steps.get(dependency);if(dependencyIndex===undefined)issues.push({severity:'error',path:`steps.${index}.dependsOn`,message:`${step.title} has missing dependency ${dependency}.`});else if(dependencyIndex>=index)issues.push({severity:'error',path:`steps.${index}.dependsOn`,message:`${step.title} depends on ${document.steps[dependencyIndex]?.title??dependency}.`});}
    step.effects.forEach((effect,effectIndex)=>{const path=`steps.${index}.effects.${effectIndex}`;if(effect.type==='connection.activate'&&!connections.has(effect.connectionId))issues.push({severity:'error',path,message:`Missing connection: ${effect.connectionId}`});if('elementId' in effect&&!elements.has(effect.elementId))issues.push({severity:'error',path,message:`Missing element: ${effect.elementId}`});if(effect.type==='element.move'&&(!Number.isFinite(effect.x)||!Number.isFinite(effect.y)))issues.push({severity:'error',path,message:'Move coordinates must be finite.'});if(effect.type==='code.highlight'){const panel=document.elements.find(item=>item.id===effect.elementId);const lines=String(panel?.props.code??'').split('\n').length;if(effect.startLine>effect.endLine||effect.endLine>lines)issues.push({severity:'error',path,message:`Invalid code line range ${effect.startLine}-${effect.endLine}.`});}});
  });return issues;
};

export const exportDocumentJson=(document:VisualizationDocument)=>JSON.stringify(document,null,2);
export const migrateDocument=(raw:unknown):VisualizationDocument=>{
  if(!raw||typeof raw!=='object')throw new Error('Document must be an object.');
  const value=raw as Record<string,unknown>;
  if(value.version===undefined){value.version=1;value.timing??={introDurationInFrames:30,finalHoldInFrames:30};}
  if(value.version!==1)throw new Error(`Unsupported document version: ${String(value.version)}`);
  return visualizationDocumentSchema.parse(value);
};
export const importDocumentJson=(json:string)=>migrateDocument(JSON.parse(json) as unknown);
