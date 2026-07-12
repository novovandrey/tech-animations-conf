import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TitleProps} from '@tech-animations/shared';
import {ComparisonSections,Connection,DiagramNode,IntroOverlay,Scene,tokens} from './visual';

const InfrastructureDiagram:React.FC<{kind:'lb'|'proxy'|'gateway';accent:string}>=({kind,accent})=><><DiagramNode x={70} y={180} label="Clients" role="client" compact accent={accent}/><DiagramNode x={270} y={180} label={kind==='lb'?'Balancer':kind==='proxy'?'Proxy':'Gateway'} role={kind==='lb'?'load-balancer':kind==='proxy'?'proxy':'gateway'} compact accent={accent}/>{[100,180,260].map((y,index)=><React.Fragment key={y}><DiagramNode x={475} y={y} label={kind==='gateway'?`Service ${index+1}`:`Server ${index+1}`} role={kind==='gateway'?'service':'server'} compact accent={accent}/><Connection id={`${kind}-${index}`} x1={338} y1={180} x2={407} y2={y} operation="fan-out" pathType="fan-out" progress={1} color={accent}/></React.Fragment>)}<Connection id={`${kind}-source`} x1={138} y1={180} x2={202} y2={180} operation="request" progress={1} color={accent}/></>;

export const InfrastructureComparison:React.FC<TitleProps>=({title})=><AbsoluteFill><Scene title={title} eyebrow="System design comparison"><ComparisonSections sections={[
  {title:'Load Balancer',descriptor:'Distributes traffic across equivalent backends',accent:tokens.color.blue,badges:['health checks','failover','distribution','sticky sessions'],explanation:'Improves availability and capacity across a server pool.',diagram:<InfrastructureDiagram kind="lb" accent={tokens.color.blue}/>},
  {title:'Reverse Proxy',descriptor:'A front door for origin servers',accent:tokens.color.purple,badges:['TLS termination','caching','compression','URL rewriting'],explanation:'Mediates client traffic and hides backend topology.',diagram:<InfrastructureDiagram kind="proxy" accent={tokens.color.purple}/>},
  {title:'API Gateway',descriptor:'Policy and routing layer for APIs',accent:tokens.color.green,badges:['authentication','rate limiting','aggregation','routing'],explanation:'Applies API policies and composes downstream services.',diagram:<InfrastructureDiagram kind="gateway" accent={tokens.color.green}/>},
]}/><IntroOverlay title={title} subtitle="Three related components, three distinct responsibilities" duration={24}/></Scene></AbsoluteFill>;
