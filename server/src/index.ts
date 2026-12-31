import express from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { corsOrigins, env } from './env.js';
import { healthRouter } from './routes/health.js';
import { intakeRouter } from './routes/intake.js';
import { uploadsRouter } from './routes/uploads.js';
import { codexRouter } from './routes/codex.js';
import { pool } from './db.js';
import { requireAdmin } from './auth.js';
import { createGameArtRouter } from './routes/gameArt.js';
import { createFrameAiRouter } from './routes/frameAi.js';
import { createMonariDesignRouter } from './routes/monariDesign.js';
import { createFrameArtRouter } from './routes/frameArt.js';
import { applyMigrations } from './migrations.js';
import { createPlayersRouter } from './routes/players.js';
import { createSessionCheck, issuerOf, requirePlayer } from './session.js';
import { attachDuels } from './duelSocket.js';
import { createBattleLogRouter, startBattleDigest } from './routes/battleLogs.js';

const app = express();
const appliedMigrations = await applyMigrations(pool);
console.log(`Database schema ready (${appliedMigrations.join(', ')})`);
app.disable('x-powered-by');
// The game's own addresses, next to whatever the service is told.
const GAME = ['https://monarium.chambersaistudio.com', 'https://monarium-soul-duel.vercel.app'];
const ours = (origin: string) => [...corsOrigins, ...GAME, 'https://monarium-soul-duel-git-codex-566ea1-chambersaistudios-projects.vercel.app'].some(pattern => originMatches(origin, pattern));
app.use(cors({ origin(origin, callback) { callback(null, !origin || ours(origin)); }, allowedHeaders: ['Content-Type','x-admin-secret','Authorization'], methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'] }));
const issuer = issuerOf(env.CLERK_PUBLISHABLE_KEY);
const sessionCheck = issuer ? createSessionCheck({ issuer, allowed: ours }) : null;
console.log(issuer ? 'Player accounts: on (' + issuer + ')' : 'Player accounts: off');
app.use('/api/game-art/ai',createFrameAiRouter(pool,requireAdmin,{secret:env.ADMIN_SECRET,apiKey:env.OPENAI_API_KEY}));
app.use('/api/game-art/monari',createMonariDesignRouter(pool,requireAdmin,{secret:env.ADMIN_SECRET,apiKey:env.OPENAI_API_KEY,nameModel:process.env.MONARI_NAME_MODEL}));
app.use('/api/game-art/frames',createFrameArtRouter(pool,requireAdmin));
app.use('/api/battle-logs',createBattleLogRouter(pool,requireAdmin));
app.use('/api/players',createPlayersRouter(pool,requirePlayer(sessionCheck)));
app.use(express.json({ limit: '10mb' }));
app.use('/health', healthRouter);
app.use('/api/intake', intakeRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/codex', codexRouter);
app.use('/api/game-art', createGameArtRouter(pool, requireAdmin));
app.use((_request, response) => response.status(404).json({ error: 'Not found' }));
app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error(error);
  if (error instanceof ZodError) { response.status(400).json({ error: 'Invalid request', details: error.flatten() }); return; }
  response.status(500).json({ error: 'Internal server error' });
});
startBattleDigest(pool);
const server = app.listen(env.PORT, () => console.log(`Monarium Studio API listening on port ${env.PORT}`));
attachDuels(server, { pool, check: sessionCheck, allowed: ours });

function originMatches(origin: string, pattern: string): boolean {
  if (origin === pattern) return true;
  if (!pattern.includes('*')) return false;
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`).test(origin);
}
