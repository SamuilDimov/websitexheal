const Database = require('better-sqlite3');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { mkdtemp, rm } = require('node:fs/promises');
const { createReadStream, statSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

async function backup() {
  if (!process.env.BACKUP_BUCKET) throw new Error('BACKUP_BUCKET is required');
  const directory = await mkdtemp(join(tmpdir(), 'cms-backup-'));
  const db = new Database(process.env.DATABASE_FILENAME || '/data/data.db', { readonly: true });
  // SQLite's online backup API makes a consistent DB snapshot, including WAL data.
  await db.backup(join(directory, 'data.db')).finally(() => db.close());
  const archive = join(directory, 'backup.tar.gz');
  await promisify(execFile)('tar', ['-czf', archive, '-C', directory, 'data.db', '-C', process.env.PUBLIC_DIR || '/data/public', 'uploads']);
  const key = `daily/${new Date().toISOString().replaceAll(':', '-')}.tar.gz`;
  await new S3Client({}).send(new PutObjectCommand({
    Bucket: process.env.BACKUP_BUCKET,
    Key: key,
    Body: createReadStream(archive),
    ContentLength: statSync(archive).size,
    ContentType: 'application/gzip',
    ServerSideEncryption: 'AES256',
  })).finally(() => rm(directory, { recursive: true, force: true }));
  console.log(`CMS backup complete: ${key}`);
  return key;
}

module.exports = { backup };
if (require.main === module) backup().catch((error) => { console.error(error.message); process.exitCode = 1; });
