import 'dotenv/config';
import { createApp } from './src/app.js';
import { loadConfig } from './src/config.js';

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, '0.0.0.0', () => {
  console.log(JSON.stringify({ level: 'info', message: 'SureStep API started', port: config.port, environment: config.nodeEnv }));
});
