import { env } from 'cloudflare:workers';

export async function mutationAllowed(memberId: string, operation: string) {
  const { success } = await env.MUTATION_RATE_LIMITER.limit({ key: `${memberId}:${operation}` });
  return success;
}
