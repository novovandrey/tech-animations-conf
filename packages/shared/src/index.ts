export type CacheAsideAnimationProps = {
  title: string;
  clientLabel: string;
  applicationLabel: string;
  cacheLabel: string;
  databaseLabel: string;
  showStepNumbers: boolean;
};

export const defaultCacheAsideProps: CacheAsideAnimationProps = {
  title: 'Cache-Aside Pattern',
  clientLabel: 'Client',
  applicationLabel: 'Application',
  cacheLabel: 'Cache',
  databaseLabel: 'Database',
  showStepNumbers: true,
};
