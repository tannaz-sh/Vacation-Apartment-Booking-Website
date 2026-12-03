type MediaStorageSettings = { provider: 'local' } | {
  provider: 's3';
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId: string;
  secretAccessKey: string;
};

// Server-only configuration. Never include these values in an error or client props.
export function mediaStorageSettings(env: NodeJS.ProcessEnv = process.env): MediaStorageSettings {
  const provider = env.MEDIA_STORAGE ?? 'local';
  if (provider === 'local') return { provider };
  if (provider !== 's3') throw new Error('MEDIA_STORAGE must be local or s3.');

  function required(name: string) {
    const value = env[name];
    if (!value || !value.trim() || value !== value.trim()) {
      throw new Error(`Missing or invalid storage setting: ${name}.`);
    }
    return value;
  }

  const bucket = required('S3_BUCKET');
  if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket) || bucket.includes('..')) {
    throw new Error('Invalid storage setting: S3_BUCKET.');
  }
  const region = required('S3_REGION');
  if (!/^[a-z0-9-]+$/.test(region)) throw new Error('Invalid storage setting: S3_REGION.');
  let endpoint: string | undefined;
  if (env.S3_ENDPOINT) {
    try {
      const url = new URL(env.S3_ENDPOINT);
      const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
      if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) ||
          url.username || url.password || url.search || url.hash || url.pathname !== '/') {
        throw new Error();
      }
      endpoint = url.origin;
    } catch {
      // Permit HTTP only for an explicitly configured loopback test server.
      throw new Error('Invalid S3_ENDPOINT: use an HTTPS origin or an HTTP loopback origin.');
    }
  }
  if (region === 'auto' && !endpoint) throw new Error('S3_ENDPOINT is required for S3_REGION=auto.');

  return { provider, bucket, region, endpoint,
    accessKeyId: required('S3_ACCESS_KEY_ID'), secretAccessKey: required('S3_SECRET_ACCESS_KEY') };
}
