import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import cors from 'cors';
import express from 'express';
import {z} from 'zod';
import type {CacheAsideAnimationProps} from '@tech-animations/shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT ?? 3001);
const rendersDirectory = path.resolve(__dirname, '../renders');
const rendererEntry = path.resolve(__dirname, '../../renderer/src/index.ts');

const renderRequestSchema = z.object({
  template: z.literal('cache-aside'),
  title: z.string().trim().min(1).max(100),
  clientLabel: z.string().trim().min(1).max(50),
  applicationLabel: z.string().trim().min(1).max(50),
  cacheLabel: z.string().trim().min(1).max(50),
  databaseLabel: z.string().trim().min(1).max(50),
  showStepNumbers: z.boolean(),
});

let bundlePromise: Promise<string> | undefined;

const getRendererBundle = () => {
  bundlePromise ??= bundle({entryPoint: rendererEntry});
  return bundlePromise;
};

app.use(cors());
app.use(express.json({limit: '32kb'}));
app.use('/renders', express.static(rendersDirectory));

app.get('/api/health', (_request, response) => {
  response.json({status: 'ok'});
});

app.post('/api/render', async (request, response) => {
  const parsed = renderRequestSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({status: 'error', message: 'Invalid render request', issues: parsed.error.flatten()});
    return;
  }

  try {
    await mkdir(rendersDirectory, {recursive: true});
    const inputProps: CacheAsideAnimationProps = {
      title: parsed.data.title,
      clientLabel: parsed.data.clientLabel,
      applicationLabel: parsed.data.applicationLabel,
      cacheLabel: parsed.data.cacheLabel,
      databaseLabel: parsed.data.databaseLabel,
      showStepNumbers: parsed.data.showStepNumbers,
    };
    const serveUrl = await getRendererBundle();
    const composition = await selectComposition({serveUrl, id: 'CacheAside', inputProps});
    const filename = `cache-aside-${Date.now()}.mp4`;

    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation: path.join(rendersDirectory, filename),
      inputProps,
    });

    response.json({status: 'completed', fileUrl: `/renders/${filename}`});
  } catch (error) {
    console.error('Render failed:', error);
    response.status(500).json({status: 'error', message: 'Could not render MP4. Check the API console for details.'});
  }
});

mkdir(rendersDirectory, {recursive: true})
  .then(() => {
    app.listen(port, () => {
      console.log(`Tech Animations API listening on http://localhost:${port}`);
    });
  })
  .catch((error: unknown) => {
    console.error('Could not create renders directory:', error);
    process.exit(1);
  });
