import dotenv from 'dotenv';
dotenv.config();

const portArgIndex = process.argv.indexOf('--port');
const cliPort = portArgIndex !== -1 ? Number(process.argv[portArgIndex + 1]) : NaN;
const envPort = Number(process.env.PORT);
const defaultPort = Number(process.env.DEFAULT_APP_PORT);

export const PORT = !isNaN(cliPort) && cliPort > 0
  ? cliPort
  : (defaultPort || (envPort && envPort !== 8080 ? envPort : 3000));

export const HOST = '0.0.0.0';
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
