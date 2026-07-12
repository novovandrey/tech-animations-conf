import type {z} from 'zod';
import type {VisualizationDocument} from './document';

export type CodeHighlight = {startLine: number; endLine?: number};

export type VisualizationStep = {
  id: string;
  title: string;
  description?: string;
  durationInFrames: number;
  activeElementIds: string[];
  visibleElementIds?: string[];
  codeHighlight?: CodeHighlight;
  captureAsSlide?: boolean;
  transitionOnly?: boolean;
  visualStateKey?: string;
};

export type OutputMode = 'video' | 'slides';
export type TemplateCategory = 'Architecture' | 'Overview' | 'Algorithms';

export type TemplatePublicMetadata = {
  id: string;
  title: string;
  description: string;
  category: TemplateCategory;
  compositionId: string;
  supportedOutputModes: OutputMode[];
  thumbnail: {accent: string; kind: 'flow' | 'grid' | 'comparison' | 'split'};
};

export type TemplateDefinition = TemplatePublicMetadata & {
  defaultProps: Record<string, unknown>;
  propsSchema: z.ZodType;
  buildSteps: (props: Record<string, unknown>) => VisualizationStep[];
  introDurationInFrames: number;
  finalHoldInFrames: number;
  createDefaultDocument: (props: Record<string, unknown>) => VisualizationDocument;
};

export type SlideCandidate = {
  stepId: string;
  title: string;
  frame: number;
  kind: 'title' | 'step' | 'summary';
};

export type CacheAsideProps = {
  title: string;
  clientLabel: string;
  applicationLabel: string;
  cacheLabel: string;
  databaseLabel: string;
  showStepNumbers: boolean;
};

export type TitleProps = {title: string};
export type HanoiProps = TitleProps & {discs: number};
