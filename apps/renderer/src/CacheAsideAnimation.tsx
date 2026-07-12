import React,{useMemo} from 'react';
import {createCacheAsideDocument,type CacheAsideProps,type VisualizationDocument} from '@tech-animations/shared';
import {DocumentAnimation} from './DocumentAnimation';

export const CacheAsideAnimation:React.FC<Partial<CacheAsideProps>&{document?:VisualizationDocument}>=(props)=>{
  const document=useMemo(()=>props.document??createCacheAsideDocument(props as Record<string,unknown>),[props]);
  return <DocumentAnimation document={document}/>;
};
