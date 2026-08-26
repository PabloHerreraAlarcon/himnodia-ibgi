declare namespace Cloudflare {
  interface Env {
    FILES: R2Bucket;
    MUTATION_RATE_LIMITER: RateLimit;
  }
}
