import {Composition} from 'remotion';
import {getTemplate,totalFrames,type CacheAsideProps,type HanoiProps,type TitleProps} from '@tech-animations/shared';
import {CacheAsideAnimation} from './CacheAsideAnimation';
import {CachingStrategies} from './CachingStrategies';
import {InfrastructureComparison} from './InfrastructureComparison';
import {TowerOfHanoi} from './TowerOfHanoi';
import {GraphAlgorithms} from './GraphAlgorithms';

const duration=(id:string,props:Record<string,unknown>)=>{const template=getTemplate(id)!;return totalFrames(template.buildSteps(props),template.introDurationInFrames,template.finalHoldInFrames);};

export const RemotionRoot=()=> <>
  <Composition id="CacheAside" component={CacheAsideAnimation} durationInFrames={duration('cache-aside',getTemplate('cache-aside')!.defaultProps)} fps={30} width={1920} height={1080} defaultProps={getTemplate('cache-aside')!.defaultProps as CacheAsideProps}/>
  <Composition id="CachingStrategies" component={CachingStrategies} durationInFrames={duration('caching-strategies',{title:'Caching Strategies'})} fps={30} width={1920} height={1080} defaultProps={{title:'Caching Strategies'} satisfies TitleProps}/>
  <Composition id="InfrastructureComparison" component={InfrastructureComparison} durationInFrames={duration('infrastructure-comparison',{title:'Infrastructure Components'})} fps={30} width={1920} height={1080} defaultProps={{title:'Infrastructure Components'} satisfies TitleProps}/>
  <Composition id="TowerOfHanoi" component={TowerOfHanoi} durationInFrames={duration('tower-of-hanoi',{title:'Tower of Hanoi',discs:3})} fps={30} width={1920} height={1080} defaultProps={{title:'Tower of Hanoi',discs:3} satisfies HanoiProps} calculateMetadata={({props})=>({durationInFrames:duration('tower-of-hanoi',props as unknown as Record<string,unknown>)})}/>
  <Composition id="GraphAlgorithms" component={GraphAlgorithms} durationInFrames={duration('graph-algorithms',{title:'Graph Algorithms'})} fps={30} width={1920} height={1080} defaultProps={{title:'Graph Algorithms'} satisfies TitleProps}/>
</>;
