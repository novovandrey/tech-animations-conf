import {Composition} from 'remotion';
import {defaultCacheAsideProps} from '@tech-animations/shared';
import {CacheAsideAnimation} from './CacheAsideAnimation';

export const RemotionRoot = () => {
  return (
    <Composition
      id="CacheAside"
      component={CacheAsideAnimation}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={defaultCacheAsideProps}
    />
  );
};
