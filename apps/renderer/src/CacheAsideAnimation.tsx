import React from 'react';
import {AbsoluteFill,Easing,interpolate,useCurrentFrame} from 'remotion';
import {activeStepAtFrame,cacheAsideSteps,getTemplate,type CacheAsideProps} from '@tech-animations/shared';
import {Connection,DiagramNode,IntroOverlay,Scene,StepIndicator,tokens,type ConnectionOperation,type ConnectionPath} from './visual';

type FlowConnection={id:string;x1:number;y1:number;x2:number;y2:number;operation:ConnectionOperation;label:string;pathType?:ConnectionPath};
const flow:FlowConnection[]=[
  {id:'client-app-request',x1:345,y1:510,x2:650,y2:510,operation:'request',label:'REQUEST'},
  {id:'app-cache-read',x1:875,y1:470,x2:1120,y2:372,operation:'read',label:'READ',pathType:'curved'},
  {id:'cache-app-miss',x1:1120,y1:424,x2:875,y2:518,operation:'cache-miss',label:'MISS',pathType:'curved'},
  {id:'app-db-read',x1:870,y1:560,x2:1318,y2:636,operation:'read',label:'READ',pathType:'curved'},
  {id:'db-app-response',x1:1318,y1:688,x2:870,y2:612,operation:'response',label:'DATA',pathType:'curved'},
  {id:'app-cache-write',x1:860,y1:448,x2:1115,y2:340,operation:'write',label:'WRITE',pathType:'curved'},
  {id:'app-client-response',x1:650,y1:566,x2:345,y2:566,operation:'response',label:'RESPONSE'},
];

export const CacheAsideAnimation:React.FC<CacheAsideProps>=(props)=>{
  const frame=useCurrentFrame(),definition=getTemplate('cache-aside')!,steps=cacheAsideSteps();
  const active=activeStepAtFrame(steps,frame,definition.introDurationInFrames);
  const progress=interpolate(active.localFrame,[0,26],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
  return <AbsoluteFill><Scene title={props.title} eyebrow="Architecture walkthrough">
    {flow.map((connection,index)=>{const isActive=active.index===index,completed=index<active.index||frame>=definition.introDurationInFrames+steps.reduce((sum,step)=>sum+step.durationInFrames,0);return <Connection key={connection.id} {...connection} active={isActive} progress={isActive?progress:completed?1:0} lineStyle={isActive?'active':completed?'muted':connection.operation==='cache-miss'?'dashed':'muted'} stepNumber={props.showStepNumbers?index+1:undefined}/>;})}
    <DiagramNode x={230} y={540} label={props.clientLabel} role="client" state={active.step.activeElementIds.includes('client')?'active':'idle'} accent={tokens.color.blue}/>
    <DiagramNode x={760} y={540} label={props.applicationLabel} role="application" state={active.step.activeElementIds.includes('application')?'active':'idle'} accent={tokens.color.purple}/>
    <DiagramNode x={1240} y={385} label={props.cacheLabel} subtitle={active.step.id==='cache-miss'?'key not found':'fast key/value store'} role="cache" state={active.step.id==='cache-miss'?'error':active.step.activeElementIds.includes('cache')?'active':'idle'} accent={tokens.color.amber}/>
    <DiagramNode x={1445} y={665} label={props.databaseLabel} subtitle="source of truth" role="database" state={active.step.activeElementIds.includes('database')?'active':'idle'} accent={tokens.color.green}/>
    <StepIndicator current={active.index+1} total={steps.length} title={active.step.title} description={active.step.description}/>
    <IntroOverlay title={props.title} subtitle="Cache miss, database read, and cache population" duration={definition.introDurationInFrames}/>
  </Scene></AbsoluteFill>;
};
