import React from 'react';
import {tokens} from './tokens';

export type NodeRole = 'client'|'application'|'service'|'server'|'server-group'|'cache'|'database'|'queue'|'gateway'|'load-balancer'|'proxy'|'graph'|'generic';
export type NodeState = 'active'|'success'|'error'|'disabled'|'idle';

const glyphs: Record<NodeRole,string> = {client:'◇',application:'▣',service:'⬡',server:'▤','server-group':'▥',cache:'◆',database:'▱',queue:'≋',gateway:'⬢','load-balancer':'⇶',proxy:'⇄',graph:'●',generic:'□'};

export const DiagramNode: React.FC<{
  x:number;y:number;label:string;subtitle?:string;role?:NodeRole;state?:NodeState;
  accent?:string;badge?:string;compact?:boolean;
}> = ({x,y,label,subtitle,role='generic',state='idle',accent=tokens.color.blue,badge,compact=false}) => {
  const width=compact?tokens.node.compactWidth:tokens.node.regularWidth;
  const height=compact?tokens.node.compactHeight:tokens.node.regularHeight;
  const active=state==='active';
  const border=state==='error'?tokens.color.red:state==='success'?tokens.color.green:active?accent:tokens.color.border;
  return <div style={{position:'absolute',left:x-width/2,top:y-height/2,width,height,borderRadius:tokens.node.radius,background:tokens.color.panelRaised,border:`3px solid ${border}`,boxShadow:active?`0 0 24px ${accent}44`:'none',opacity:state==='disabled'?0.42:1,display:'flex',alignItems:'center',justifyContent:'center',gap:compact?9:16,color:tokens.color.text,fontFamily:tokens.typography.fontFamily,zIndex:3}}>
    <span style={{fontSize:compact?23:37,color:accent,lineHeight:1}}>{glyphs[role]}</span>
    <span><strong style={{display:'block',fontSize:compact?18:tokens.typography.node,fontWeight:650}}>{label}</strong>{subtitle&&<small style={{display:'block',fontSize:compact?13:18,color:tokens.color.muted,marginTop:5}}>{subtitle}</small>}</span>
    {badge&&<span style={{position:'absolute',right:-8,top:-13,padding:'4px 9px',borderRadius:12,background:accent,color:tokens.color.background,fontSize:14,fontWeight:800}}>{badge}</span>}
  </div>;
};
