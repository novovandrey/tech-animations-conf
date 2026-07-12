import React from 'react';
import {AbsoluteFill,Easing,interpolate,useCurrentFrame} from 'remotion';
import {activeStepAtFrame,generateHanoiMoves,getTemplate,type HanoiProps,type Rod} from '@tech-animations/shared';
import {CodePanel,IntroOverlay,Scene,SplitWalkthrough,tokens} from './visual';

const code=`function solve(n, from, to, spare) {
  if (n === 1) {
    move(1, from, to);
    return;
  }
  solve(n - 1, from, spare, to);
  move(n, from, to);
  solve(n - 1, spare, to, from);
}`;
const discColors=[tokens.color.blue,tokens.color.purple,tokens.color.green,tokens.color.amber,tokens.color.red];
const HanoiBoard:React.FC<{discs:number;moveIndex:number;localFrame:number}>=({discs,moveIndex,localFrame})=>{const moves=generateHanoiMoves(discs),stacks:Record<Rod,number[]>={A:Array.from({length:discs},(_,index)=>discs-index),B:[],C:[]};for(let index=0;index<moveIndex;index+=1){const move=moves[index]!;stacks[move.to].push(stacks[move.from].pop()!);}const current=moves[moveIndex],rodX:Record<Rod,number>={A:280,B:720,C:1160};const progress=interpolate(localFrame,[3,30],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});return <div style={{position:'absolute',inset:0}}>{(['A','B','C'] as Rod[]).map(rod=><React.Fragment key={rod}><div style={{position:'absolute',left:rodX[rod]-6,top:90,width:12,height:245,background:'#566b7b',borderRadius:7}}/><div style={{position:'absolute',left:rodX[rod]-145,top:330,width:290,height:12,background:'#566b7b',borderRadius:7}}/><div style={{position:'absolute',left:rodX[rod]-15,top:350,fontSize:24,color:tokens.color.muted}}>{rod}</div>{stacks[rod].map((disc,stackIndex)=>{const moving=current?.disc===disc&&current.from===rod,fromX=rodX[rod],toX=current?rodX[current.to]:fromX,startY=301-stackIndex*34,targetY=current?301-stacks[current.to].length*34:startY,x=moving?interpolate(progress,[0,0.3,0.7,1],[fromX,fromX,toX,toX]):fromX,y=moving?interpolate(progress,[0,0.3,0.7,1],[startY,54,54,targetY]):startY,width=82+disc*36;return <div key={disc} style={{position:'absolute',left:x-width/2,top:y,width,height:29,borderRadius:8,background:discColors[disc-1],border:'2px solid #ffffff55'}}/>})}</React.Fragment>)}</div>;};

export const TowerOfHanoi:React.FC<HanoiProps>=({title,discs})=>{const frame=useCurrentFrame(),definition=getTemplate('tower-of-hanoi')!,steps=definition.buildSteps({title,discs}),active=activeStepAtFrame(steps,frame,definition.introDurationInFrames),moves=generateHanoiMoves(discs),move=moves[active.index]!;return <AbsoluteFill><Scene title={title} eyebrow="Algorithm walkthrough"><SplitWalkthrough ratio={0.57} visual={<><HanoiBoard discs={discs} moveIndex={active.index} localFrame={active.localFrame}/><div style={{position:'absolute',right:28,top:22,fontSize:22}}><strong style={{color:tokens.color.red}}>Move {active.index+1} of {moves.length}</strong> · disc {move.disc}: {move.from} → {move.to}</div></>} code={<CodePanel code={code} activeStart={active.step.codeHighlight?.startLine} language="JavaScript" caption={active.step.description}/>}/><IntroOverlay title={title} subtitle={`${discs} discs · ${moves.length} moves · synchronized code`} duration={definition.introDurationInFrames}/></Scene></AbsoluteFill>;};
