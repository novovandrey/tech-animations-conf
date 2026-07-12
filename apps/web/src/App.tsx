import React,{useMemo,useState} from 'react';
import {Player} from '@remotion/player';
import {getTemplate,listTemplates,totalFrames} from '@tech-animations/shared';
import {CacheAsideAnimation,CachingStrategies,GraphAlgorithms,InfrastructureComparison,TowerOfHanoi} from 'renderer';

const compositions={CacheAside:CacheAsideAnimation,CachingStrategies,InfrastructureComparison,TowerOfHanoi,GraphAlgorithms};
type OutputType='video'|'slides';
type RenderResult={fileUrl:string;outputType:OutputType;slideCount?:number;manifestUrl?:string};

export const App=()=>{
  const templates=listTemplates();
  const [templateId,setTemplateId]=useState('cache-aside');
  const template=getTemplate(templateId)!;
  const [props,setProps]=useState<Record<string,unknown>>({...template.defaultProps});
  const [outputType,setOutputType]=useState<OutputType>('video');
  const [slideMode,setSlideMode]=useState<'automatic'|'manual'>('automatic');
  const [selectedStepIds,setSelectedStepIds]=useState<string[]>([]);
  const [includeTitleSlide,setIncludeTitleSlide]=useState(true);
  const [includeSummarySlide,setIncludeSummarySlide]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<string>();
  const [result,setResult]=useState<RenderResult>();
  const steps=useMemo(()=>template.buildSteps(props),[template,props]);
  const durationInFrames=totalFrames(steps,template.introDurationInFrames,template.finalHoldInFrames);
  const Component=compositions[template.compositionId as keyof typeof compositions];

  const selectTemplate=(id:string)=>{const next=getTemplate(id)!;setTemplateId(id);setProps({...next.defaultProps});setSelectedStepIds([]);setResult(undefined);setError(undefined);};
  const update=(key:string,value:unknown)=>setProps(current=>({...current,[key]:value}));
  const render=async()=>{
    setBusy(true);setError(undefined);setResult(undefined);
    try{
      const output=outputType==='video'
        ?{type:'video',width:1920,height:1080,fps:30}
        :{type:'slides',width:1920,height:1080,slideMode,selectedStepIds:slideMode==='manual'?selectedStepIds:undefined,includeTitleSlide,includeSummarySlide};
      const response=await fetch('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({templateId,props,output})});
      const data=await response.json() as RenderResult&{message?:string};
      if(!response.ok)throw new Error(data.message??'Rendering failed');
      setResult(data);
    }catch(renderError){setError(renderError instanceof Error?renderError.message:'Rendering failed');}
    finally{setBusy(false);}
  };

  return <main className="app-shell">
    <header className="topbar"><div><p className="eyebrow">Technical visualization assets</p><h1>TechViz Studio</h1><p className="intro">Build projector-readable diagrams, walkthroughs, videos, and semantic slide sequences.</p></div><div className="fixed-spec"><strong>1920 × 1080</strong><span>16:9 · 30 FPS</span></div></header>
    <section className="template-section"><div className="section-heading"><span>01</span><h2>Choose a template</h2><small>{templates.length} registered compositions</small></div><div className="template-gallery">{templates.map(item=><button type="button" key={item.id} className={`template-card ${item.id===templateId?'selected':''}`} style={{'--accent':item.thumbnail.accent} as React.CSSProperties} onClick={()=>selectTemplate(item.id)}><span className="category">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><footer>{item.supportedOutputModes.map(mode=><span key={mode}>{mode}</span>)}</footer></button>)}</div></section>
    <section className="workspace" aria-label="Visualization editor">
      <aside className="controls"><div className="section-heading"><span>02</span><h2>Edit and render</h2></div>
        <label>Title<input value={String(props.title??'')} maxLength={100} onChange={event=>update('title',event.target.value)}/></label>
        {templateId==='cache-aside'&&<>{(['clientLabel','applicationLabel','cacheLabel','databaseLabel'] as const).map(key=><label key={key}>{key.replace('Label','')} label<input value={String(props[key]??'')} maxLength={50} onChange={event=>update(key,event.target.value)}/></label>)}<label className="checkbox-row"><input type="checkbox" checked={Boolean(props.showStepNumbers)} onChange={event=>update('showStepNumbers',event.target.checked)}/><span>Show step numbers</span></label></>}
        {templateId==='tower-of-hanoi'&&<label>Disc count (1–5)<input type="number" min={1} max={5} value={Number(props.discs)} onChange={event=>update('discs',Math.max(1,Math.min(5,Number(event.target.value))))}/></label>}
        <div className="subheading">Output</div><div className="segmented"><button type="button" className={outputType==='video'?'active':''} onClick={()=>setOutputType('video')}>Video</button><button type="button" className={outputType==='slides'?'active':''} onClick={()=>setOutputType('slides')}>Slides</button></div>
        {outputType==='slides'&&<><div className="segmented"><button type="button" className={slideMode==='automatic'?'active':''} onClick={()=>setSlideMode('automatic')}>Automatic</button><button type="button" className={slideMode==='manual'?'active':''} onClick={()=>setSlideMode('manual')}>Manual</button></div><label className="checkbox-row"><input type="checkbox" checked={includeTitleSlide} onChange={event=>setIncludeTitleSlide(event.target.checked)}/><span>Include title slide</span></label><label className="checkbox-row"><input type="checkbox" checked={includeSummarySlide} onChange={event=>setIncludeSummarySlide(event.target.checked)}/><span>Include summary slide</span></label>{slideMode==='manual'&&<div className="step-list">{steps.map((step,index)=><label className="step-option" key={step.id}><input type="checkbox" checked={selectedStepIds.includes(step.id)} onChange={event=>setSelectedStepIds(current=>event.target.checked?[...current,step.id]:current.filter(id=>id!==step.id))}/><span><strong>{index+1}. {step.title}</strong><small>{step.description}</small></span></label>)}</div>}</>}
        <button type="button" className="render-button" disabled={busy||(outputType==='slides'&&slideMode==='manual'&&selectedStepIds.length===0)} onClick={()=>void render()}>{busy?'Rendering locally…':outputType==='video'?'Render MP4':'Render PNG slides'}</button><p className="render-note">Fixed 1920 × 1080 · direct composition render</p>{error&&<p className="status error">{error}</p>}{result&&<div className="result"><strong>Render complete{result.slideCount?` · ${result.slideCount} slides`:''}</strong><a href={result.fileUrl}>Download {result.outputType==='video'?'MP4':'ZIP'}</a>{result.manifestUrl&&<a href={result.manifestUrl}>Open manifest</a>}</div>}
      </aside>
      <section className="preview-panel"><div className="section-heading"><span>03</span><h2>Remotion preview</h2><small>{durationInFrames} frames</small></div><div className="player-shell"><Player key={`${templateId}-${durationInFrames}`} component={Component as React.ComponentType<Record<string,unknown>>} inputProps={props} durationInFrames={durationInFrames} compositionWidth={1920} compositionHeight={1080} fps={30} controls loop style={{width:'100%',aspectRatio:'16 / 9'}}/></div><p className="preview-caption">This exact composition and input power preview, MP4, and direct PNG slide captures. Slides use stable semantic step endpoints.</p>
      </section>
    </section>
  </main>;
};
