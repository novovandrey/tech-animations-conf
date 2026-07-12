import type {SlideCandidate, VisualizationStep} from './types';

export const totalFrames = (
  steps: VisualizationStep[],
  introDurationInFrames = 30,
  finalHoldInFrames = 30,
): number => introDurationInFrames + steps.reduce((sum, step) => sum + step.durationInFrames, 0) + finalHoldInFrames;

export const stepStartFrame = (
  steps: VisualizationStep[],
  index: number,
  introDurationInFrames = 30,
): number => introDurationInFrames + steps.slice(0, index).reduce((sum, step) => sum + step.durationInFrames, 0);

export const captureFrameForStep = (
  steps: VisualizationStep[],
  index: number,
  introDurationInFrames = 30,
): number => {
  const step = steps[index];
  if (!step) throw new Error(`Unknown step index ${index}`);
  return stepStartFrame(steps, index, introDurationInFrames) + Math.max(0, step.durationInFrames - 1);
};

export const activeStepAtFrame = (
  steps: VisualizationStep[],
  frame: number,
  introDurationInFrames = 30,
) => {
  let cursor = introDurationInFrames;
  if (frame < cursor) return {step: steps[0]!, index: 0, localFrame: 0, startFrame: cursor};
  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index]!;
    const end = cursor + step.durationInFrames;
    if (frame < end) return {step, index, localFrame: frame - cursor, startFrame: cursor};
    cursor = end;
  }
  const index = Math.max(0, steps.length - 1);
  return {step: steps[index]!, index, localFrame: steps[index]?.durationInFrames ?? 0, startFrame: cursor};
};

export type SlideRenderOptions = {
  mode: 'automatic' | 'manual';
  selectedStepIds?: string[];
  includeTitleSlide: boolean;
  includeSummarySlide: boolean;
};

export const selectSlides = (
  steps: VisualizationStep[],
  options: SlideRenderOptions,
  introDurationInFrames = 30,
  finalHoldInFrames = 30,
): SlideCandidate[] => {
  const known = new Set(steps.map((step) => step.id));
  if (options.mode === 'manual') {
    const invalid = (options.selectedStepIds ?? []).filter((id) => !known.has(id));
    if (invalid.length > 0) throw new Error(`Unknown step IDs: ${invalid.join(', ')}`);
  }

  const selected = new Set(options.selectedStepIds ?? []);
  const candidates = steps
    .map((step, index) => ({step, index}))
    .filter(({step}) => !step.transitionOnly && (
      options.mode === 'automatic' ? step.captureAsSlide !== false : selected.has(step.id)
    ));
  const deduplicated = candidates.filter(({step}, index, all) =>
    index === 0 || !step.visualStateKey || step.visualStateKey !== all[index - 1]?.step.visualStateKey,
  );

  const slides: SlideCandidate[] = [];
  if (options.includeTitleSlide) {
    slides.push({stepId: 'title', title: 'Title', frame: Math.max(0, introDurationInFrames - 1), kind: 'title'});
  }
  slides.push(...deduplicated.map(({step, index}) => ({
    stepId: step.id,
    title: step.title,
    frame: captureFrameForStep(steps, index, introDurationInFrames),
    kind: 'step' as const,
  })));
  if (options.includeSummarySlide) {
    slides.push({
      stepId: 'summary', title: 'Summary',
      frame: totalFrames(steps, introDurationInFrames, finalHoldInFrames) - 1,
      kind: 'summary',
    });
  }
  return slides;
};
