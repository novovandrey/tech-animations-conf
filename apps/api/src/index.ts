import {createApp} from './app';
import {ensureRendersDirectory} from './render';

const port=Number(process.env.PORT??3001);
await ensureRendersDirectory();
createApp().listen(port,()=>console.log(`Tech Animations API listening on http://localhost:${port}`));
