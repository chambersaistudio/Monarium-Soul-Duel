import { createPublicKey, verify, type JsonWebKey, type KeyObject } from 'node:crypto';
import type { RequestHandler } from 'express';

// Who is playing. The browser signs in with Clerk and sends its short-lived session token;
// this checks the signature, the issuer, the dates and the page it was made for. Only the
// publishable key is needed for that (it names the issuer), so no secret is kept here.
export type SessionCheck = (token: string) => Promise<string>;
const LEEWAY = 10, FRESH = 60 * 60 * 1000, PAUSE = 30 * 1000;
export function issuerOf(publishableKey: string): string {
  const coded = /^pk_(?:test|live)_([A-Za-z0-9+/=_-]+)$/.exec(publishableKey.trim())?.[1]; if (!coded) return '';
  const host = Buffer.from(coded, 'base64').toString('utf8').replace(/\$$/, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(host) ? 'https://' + host : '';
}
const part = (text: string) => JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as Record<string, unknown>;

export function createSessionCheck({ issuer, allowed, load = loadKeys, now = Date.now }: { issuer: string; allowed: (origin: string) => boolean; load?: (issuer: string) => Promise<(JsonWebKey & { kid?: string })[]>; now?: () => number }): SessionCheck {
  let keys = new Map<string, KeyObject>(), loaded = -Infinity, tried = -Infinity, loading: Promise<void> | null = null;
  const refresh = () => loading ||= (async () => { tried = now(); const list = await load(issuer); keys = new Map(list.filter(k => k.kid && k.kty === 'RSA').map(k => [k.kid!, createPublicKey({ key: k, format: 'jwk' })])); loaded = now(); })().finally(() => { loading = null; });
  return async token => {
    const [head, body, seal, extra] = token.split('.'); if (!head || !body || !seal || extra !== undefined || token.length > 8000) throw new Error('not a token');
    const { alg, kid } = part(head); if (alg !== 'RS256' || typeof kid !== 'string') throw new Error('wrong kind of token');
    // A new signing key shows up now and then; somebody making up key names can't make us ask all day.
    if (now() - loaded > FRESH || !keys.has(kid) && now() - tried > PAUSE) await refresh();
    const key = keys.get(kid); if (!key) throw new Error('unknown key');
    if (!verify('RSA-SHA256', Buffer.from(head + '.' + body), key, Buffer.from(seal, 'base64url'))) throw new Error('bad signature');
    const claims = part(body), seconds = now() / 1000;
    if (claims.iss !== issuer) throw new Error('wrong issuer');
    if (typeof claims.exp !== 'number' || claims.exp + LEEWAY < seconds) throw new Error('expired');
    if (typeof claims.nbf === 'number' && claims.nbf - LEEWAY > seconds) throw new Error('not yet valid');
    if (typeof claims.azp === 'string' && !allowed(claims.azp)) throw new Error('made for another site');
    if (claims.sts === 'pending' || typeof claims.sub !== 'string' || !/^user_[A-Za-z0-9]{5,64}$/.test(claims.sub)) throw new Error('nobody');
    return claims.sub;
  };
}
async function loadKeys(issuer: string) {
  const answer = await fetch(issuer + '/.well-known/jwks.json', { signal: AbortSignal.timeout(6000) }); if (!answer.ok) throw new Error('keys ' + answer.status);
  return ((await answer.json()) as { keys: (JsonWebKey & { kid?: string })[] }).keys;
}
export function requirePlayer(check: SessionCheck | null): RequestHandler {
  return async (request, response, next) => {
    if (!check) { response.status(503).json({ error: 'Accounts are not switched on yet.' }); return; }
    const token = /^Bearer ([\w.-]+)$/.exec(request.header('authorization') ?? '')?.[1];
    try { response.locals.player = await check(token ?? ''); } catch { response.status(401).json({ error: 'Please sign in again.' }); return; }
    next();
  };
}
