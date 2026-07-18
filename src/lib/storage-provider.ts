import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface StorageProvider {
  uploadFile(key: string, file: Buffer | Blob, mimeType?: string): Promise<{ key: string }>;
  deleteFile(key: string): Promise<void>;
  issueSignedUrl(key: string, ttl: number): Promise<string>;
}

/**
 * S3-compatible Storage Provider
 * Covers AWS S3, Cloudflare R2, Backblaze B2, DigitalOcean Spaces, MinIO, etc.
 */
export class S3StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucket: string;

  constructor(config: {
    endpoint: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucket: string;
  }) {
    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region || "us-east-1",
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: true, // required for MinIO and some local setups
    });
    this.bucket = config.bucket;
  }

  async uploadFile(key: string, file: Buffer | Blob, mimeType?: string): Promise<{ key: string }> {
    const body = file instanceof Buffer ? file : Buffer.from(await file.arrayBuffer());
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: mimeType,
      })
    );
    return { key };
  }

  async deleteFile(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  async issueSignedUrl(key: string, ttl: number): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn: ttl });
  }
}

/**
 * Supabase Storage Provider
 */
export class SupabaseStorageProvider implements StorageProvider {
  private bucketName: string;

  constructor(bucketName = "ryzion-media") {
    this.bucketName = bucketName;
  }

  async uploadFile(key: string, file: Buffer | Blob, mimeType?: string): Promise<{ key: string }> {
    const body = file instanceof Buffer ? file : file;
    const { error } = await supabaseAdmin.storage
      .from(this.bucketName)
      .upload(key, body, {
        contentType: mimeType,
        upsert: true,
      });
    if (error) throw new Error(error.message);
    return { key };
  }

  async deleteFile(key: string): Promise<void> {
    const { error } = await supabaseAdmin.storage.from(this.bucketName).remove([key]);
    if (error) throw new Error(error.message);
  }

  async issueSignedUrl(key: string, ttl: number): Promise<string> {
    const { data, error } = await supabaseAdmin.storage
      .from(this.bucketName)
      .createSignedUrl(key, ttl);
    if (error || !data?.signedUrl) {
      throw new Error(error?.message || "Failed to issue signed URL");
    }
    return data.signedUrl;
  }
}

/**
 * Local Storage Provider (Offline/Dev sandbox fallback)
 */
export class LocalStorageProvider implements StorageProvider {
  async uploadFile(key: string, _file: Buffer | Blob, _mimeType?: string): Promise<{ key: string }> {
    console.log(`[LocalStorageProvider] Simulated upload of object key: ${key}`);
    return { key };
  }

  async deleteFile(key: string): Promise<void> {
    console.log(`[LocalStorageProvider] Simulated deletion of object key: ${key}`);
  }

  async issueSignedUrl(key: string, _ttl: number): Promise<string> {
    return `/uploads/${key}`; // local static path fallback
  }
}

/**
 * Factory to retrieve the active StorageProvider based on Bucket ID or Code.
 */
export async function getStorageProviderForBucket(bucketIdOrCode: string): Promise<StorageProvider> {
  const { data: bucket } = await supabaseAdmin
    .from("storage_buckets")
    .select("*")
    .or(`id.eq.${bucketIdOrCode},code.eq.${bucketIdOrCode}`)
    .maybeSingle();

  if (!bucket) {
    // Fall back to default Supabase bucket
    return new SupabaseStorageProvider("ryzion-media");
  }

  const p = bucket.provider.toLowerCase();
  
  // R2 Config
  if (p === "r2") {
    const endpoint = process.env.R2_ENDPOINT;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME || "ryzion-media-r2";
    if (endpoint && accessKeyId && secretAccessKey) {
      return new S3StorageProvider({ endpoint, region: "auto", accessKeyId, secretAccessKey, bucket: bucketName });
    }
  }
  
  // B2 Config
  if (p === "b2") {
    const endpoint = process.env.B2_ENDPOINT;
    const accessKeyId = process.env.B2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.B2_SECRET_ACCESS_KEY;
    const bucketName = process.env.B2_BUCKET_NAME || "ryzion-media-b2";
    if (endpoint && accessKeyId && secretAccessKey) {
      return new S3StorageProvider({ endpoint, region: "us-west-004", accessKeyId, secretAccessKey, bucket: bucketName });
    }
  }

  // AWS S3 Config
  if (p === "s3") {
    const endpoint = process.env.S3_ENDPOINT || "";
    const region = process.env.S3_REGION || "us-east-1";
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    const bucketName = process.env.S3_BUCKET_NAME || "ryzion-media-s3";
    if (accessKeyId && secretAccessKey) {
      return new S3StorageProvider({ endpoint, region, accessKeyId, secretAccessKey, bucket: bucketName });
    }
  }

  // Fallback if environment config is missing
  console.warn(`[StorageProviderFactory] Provider keys missing for "${p}". Falling back to Supabase/Local.`);
  if (process.env.VITE_APP_ENV === "development") {
    return new LocalStorageProvider();
  }
  return new SupabaseStorageProvider("ryzion-media");
}
