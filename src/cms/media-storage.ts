import { s3Storage } from '@payloadcms/storage-s3';
import { mediaStorageSettings } from '../lib/media-storage-settings.ts';

export function mediaStorage() {
  const settings = mediaStorageSettings();
  const enabled = settings.provider === 's3';

  return s3Storage({
    enabled,
    // Keep the database schema identical in local, build and S3 environments.
    alwaysInsertFields: true,
    bucket: enabled ? settings.bucket : 'unused-local-media',
    collections: { media: { prefix: 'media' } },
    // Preserve Payload read access, immediate approval revocation and no-store
    // headers. Do not expose a public bucket URL or presigned download redirect.
    signedDownloads: false,
    clientUploads: false,
    // Omit ACL headers for R2 and S3 BucketOwnerEnforced compatibility. The
    // operator must keep the bucket private, with public access disabled.
    config: enabled ? {
      region: settings.region,
      endpoint: settings.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: settings.accessKeyId, secretAccessKey: settings.secretAccessKey },
      maxAttempts: 2,
      requestHandler: { connectionTimeout: 5000, requestTimeout: 30000, throwOnRequestTimeout: true },
    } : {},
  });
}
