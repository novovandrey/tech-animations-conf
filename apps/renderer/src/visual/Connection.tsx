import React from 'react';
import {tokens} from './tokens';

export type ConnectionPath = 'straight'|'curved'|'orthogonal'|'loopback'|'fan-out';
export type ConnectionDirection = 'forward'|'reverse'|'bidirectional'|'none';
export type ConnectionLineStyle = 'solid'|'dashed'|'muted'|'active';
export type ConnectionOperation = 'request'|'response'|'read'|'write'|'cache-miss'|'acknowledgement'|'fan-out'|'traversal'|'retry';

const operationStyles: Record<ConnectionOperation,{color:string;dash?:string;label:string}> = {
  request:{color:tokens.color.blue,label:'REQUEST'},response:{color:tokens.color.green,label:'RESPONSE'},
  read:{color:tokens.color.purple,label:'READ'},write:{color:tokens.color.amber,label:'WRITE'},
  'cache-miss':{color:tokens.color.miss,dash:'11 10',label:'MISS'},
  acknowledgement:{color:tokens.color.green,dash:'8 8',label:'ACK'},'fan-out':{color:tokens.color.blue,label:'FAN-OUT'},
  traversal:{color:tokens.color.purple,label:'TRAVERSE'},retry:{color:tokens.color.red,dash:'8 8',label:'RETRY'},
};

const pathData=(x1:number,y1:number,x2:number,y2:number,type:ConnectionPath) => {
  if(type==='curved'||type==='fan-out'){const cx=(x1+x2)/2;return `M ${x1} ${y1} Q ${cx} ${Math.min(y1,y2)-80} ${x2} ${y2}`;}
  if(type==='orthogonal')return `M ${x1} ${y1} L ${(x1+x2)/2} ${y1} L ${(x1+x2)/2} ${y2} L ${x2} ${y2}`;
  if(type==='loopback')return `M ${x1} ${y1} C ${x1-100} ${y1-150}, ${x2+100} ${y2-150}, ${x2} ${y2}`;
  return `M ${x1} ${y1} L ${x2} ${y2}`;
};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const pointAt=(x1:number,y1:number,x2:number,y2:number,type:ConnectionPath,t:number) => {
  if(type==='curved'||type==='fan-out'){const cx=(x1+x2)/2,cy=Math.min(y1,y2)-80,u=1-t;return {x:u*u*x1+2*u*t*cx+t*t*x2,y:u*u*y1+2*u*t*cy+t*t*y2};}
  if(type==='orthogonal'){if(t<1/3)return{x:lerp(x1,(x1+x2)/2,t*3),y:y1};if(t<2/3)return{x:(x1+x2)/2,y:lerp(y1,y2,(t-1/3)*3)};return{x:lerp((x1+x2)/2,x2,(t-2/3)*3),y:y2};}
  if(type==='loopback'){const u=1-t,c1x=x1-100,c1y=y1-150,c2x=x2+100,c2y=y2-150;return{x:u*u*u*x1+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*x2,y:u*u*u*y1+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*y2};}
  return{x:lerp(x1,x2,t),y:lerp(y1,y2,t)};
};

export const Connection: React.FC<{
  id:string;x1:number;y1:number;x2:number;y2:number;pathType?:ConnectionPath;direction?:ConnectionDirection;
  lineStyle?:ConnectionLineStyle;operation?:ConnectionOperation;label?:string;stepNumber?:number;
  active?:boolean;progress?:number;travellingDot?:boolean;color?:string;
}> = ({id,x1,y1,x2,y2,pathType='straight',direction='forward',lineStyle='solid',operation='request',label,stepNumber,active=false,progress=1,travellingDot=true,color}) => {
  const semantic=operationStyles[operation],stroke=color??semantic.color,p=Math.max(0,Math.min(1,progress));
  const path=pathData(x1,y1,x2,y2,pathType),dot=pointAt(x1,y1,x2,y2,pathType,p);
  const markerId=`arrow-${id.replace(/[^a-zA-Z0-9]/g,'')}`;
  const labelX=(x1+x2)/2,labelY=(y1+y2)/2-28;
  const dash=p<1?`${p} 1`:lineStyle==='dashed'?semantic.dash??'11 10':semantic.dash;
  return <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,zIndex:1,overflow:'visible'}}>
    <defs><marker id={markerId} markerWidth={tokens.connection.arrowhead} markerHeight={tokens.connection.arrowhead} refX="9" refY="5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10 z" fill={stroke}/></marker></defs>
    <path d={path} fill="none" stroke={stroke} strokeWidth={tokens.connection.width} strokeLinecap="round" opacity={p<=0.01?0:lineStyle==='muted'?0.28:active?1:0.55} pathLength="1" strokeDashoffset={p<1?1-p:0} strokeDasharray={dash} markerEnd={p>0.01&&(direction==='forward'||direction==='bidirectional')?`url(#${markerId})`:undefined} markerStart={p>0.01&&(direction==='reverse'||direction==='bidirectional')?`url(#${markerId})`:undefined}/>
    {active&&travellingDot&&p>0&&p<1&&<circle cx={dot.x} cy={dot.y} r={tokens.connection.dot/2} fill={stroke} style={{filter:`drop-shadow(0 0 7px ${stroke})`}}/>}
    {(label||active)&&p>0.38&&<g transform={`translate(${labelX} ${labelY})`}><rect x={stepNumber?-66:-52} y="-18" width={stepNumber?132:104} height="36" rx="18" fill={tokens.color.background} stroke={active?stroke:tokens.color.border}/>{stepNumber&&<><circle cx="-48" cy="0" r="15" fill={stroke}/><text x="-48" y="6" textAnchor="middle" fontSize="16" fontWeight="800" fill={tokens.color.background}>{stepNumber}</text></>}<text x={stepNumber?16:0} y="6" textAnchor="middle" fontSize="16" fontWeight="750" fill={tokens.color.text}>{label??semantic.label}</text></g>}
  </svg>;
};
