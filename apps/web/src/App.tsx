import {useState} from 'react';
import {defaultCacheAsideProps, type CacheAsideAnimationProps} from '@tech-animations/shared';

type RenderState = 'idle' | 'rendering' | 'error' | 'complete';

const fieldLabels: Array<[keyof Omit<CacheAsideAnimationProps, 'showStepNumbers'>, string]> = [
  ['title', 'Animation title'],
  ['clientLabel', 'Client label'],
  ['applicationLabel', 'Application label'],
  ['cacheLabel', 'Cache label'],
  ['databaseLabel', 'Database label'],
];

export const App = () => {
  const [props, setProps] = useState(defaultCacheAsideProps);
  const [renderState, setRenderState] = useState<RenderState>('idle');
  const [fileUrl, setFileUrl] = useState<string>();
  const [error, setError] = useState<string>();

  const update = (key: keyof CacheAsideAnimationProps, value: string | boolean) => {
    setProps((current) => ({...current, [key]: value}));
  };

  const renderMp4 = async () => {
    setRenderState('rendering');
    setError(undefined);
    setFileUrl(undefined);
    try {
      const response = await fetch('/api/render', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({template: 'cache-aside', ...props}),
      });
      const responseText = await response.text();
      let result: {fileUrl?: string; message?: string} = {};
      if (responseText) {
        try {
          result = JSON.parse(responseText) as {fileUrl?: string; message?: string};
        } catch {
          throw new Error(`Render service returned an invalid response (HTTP ${response.status}).`);
        }
      }
      if (!responseText) {
        throw new Error(`Render service returned an empty response (HTTP ${response.status}). Check that the API is running on port 3001.`);
      }
      if (!response.ok || !result.fileUrl) throw new Error(result.message ?? 'Rendering failed');
      setFileUrl(result.fileUrl);
      setRenderState('complete');
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Rendering failed');
      setRenderState('error');
    }
  };

  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">Technical animation assets</p>
        <h1>Tech Animations MVP</h1>
        <p className="intro">Create a slide-ready visual for a cache miss without opening a video editor.</p>
      </header>
      <section className="workspace" aria-label="Animation editor">
        <form className="controls" onSubmit={(event) => { event.preventDefault(); void renderMp4(); }}>
          <div className="section-heading"><span>01</span><h2>Configure</h2></div>
          <label>
            Template
            <select value="cache-aside" onChange={() => undefined} aria-label="Template">
              <option value="cache-aside">Cache-Aside Pattern</option>
            </select>
          </label>
          {fieldLabels.map(([key, label]) => (
            <label key={key}>
              {label}
              <input value={props[key]} maxLength={key === 'title' ? 100 : 50} onChange={(event) => update(key, event.target.value)} required />
            </label>
          ))}
          <label className="checkbox-row">
            <input type="checkbox" checked={props.showStepNumbers} onChange={(event) => update('showStepNumbers', event.target.checked)} />
            <span>Show step numbers</span>
          </label>
          <button type="submit" disabled={renderState === 'rendering'}>
            {renderState === 'rendering' ? 'Rendering MP4...' : 'Render MP4'}
          </button>
          <p className="render-note">1920 x 1080 · 30 fps · 10 seconds</p>
          {renderState === 'error' && <p className="status error">{error}</p>}
          {renderState === 'complete' && fileUrl && <p className="status success">MP4 ready: <a href={fileUrl} target="_blank" rel="noreferrer">open rendered file</a></p>}
        </form>
        <section className="preview-panel" aria-label="Static animation preview">
          <div className="section-heading"><span>02</span><h2>Preview</h2><small>Static layout preview</small></div>
          <div className="diagram">
            <div className="diagram-title">{props.title}</div>
            <div className="preview-node client">{props.clientLabel}</div>
            <div className="preview-node application">{props.applicationLabel}</div>
            <div className="preview-node cache">{props.cacheLabel}</div>
            <div className="preview-node database">{props.databaseLabel}</div>
            <div className="line client-app" /><div className="line app-cache" /><div className="line app-db" />
            <div className="arrow-label request">request</div><div className="arrow-label lookup">lookup / write</div><div className="arrow-label read">read / data</div>
            {props.showStepNumbers && <div className="steps">1 Request · 2 Lookup · 3 Miss · 4 Read · 5 Data · 6 Write · 7 Response</div>}
          </div>
          <p className="preview-caption">The MP4 animates each arrow in this cache-miss sequence and holds the completed diagram at the end.</p>
        </section>
      </section>
    </main>
  );
};
