import cors from 'cors';
import express,{type Express} from 'express';
import {ZodError} from 'zod';
import {listTemplates,renderRequestSchema} from '@tech-animations/shared';
import {executeRender,rendersDirectory} from './render';

export const createApp=():Express=>{
  const app=express();
  app.use(cors());
  app.use(express.json({limit:'1mb'}));
  app.use('/renders',express.static(rendersDirectory));
  app.get('/api/health',(_request,response)=>response.json({status:'ok'}));
  app.get('/api/templates',(_request,response)=>response.json({templates:listTemplates()}));
  app.post('/api/render',async(request,response)=>{
    try{
      const body=renderRequestSchema.parse(request.body);
      response.json(await executeRender(body));
    }catch(error){
      if(error instanceof ZodError){response.status(400).json({status:'error',message:'Invalid render request',issues:error.flatten()});return;}
      const message=error instanceof Error?error.message:String(error);
      console.error('Render failed:',error);
      response.status(message.startsWith('Unknown')||message.includes('requires')||message.startsWith('Document validation failed')?422:500).json({status:'error',message});
    }
  });
  return app;
};
