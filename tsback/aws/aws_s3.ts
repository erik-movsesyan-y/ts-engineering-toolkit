import fs from 'fs';

import {S3Client} from '@aws-sdk/client-s3';
import {GetObjectCommand, GetObjectCommandOutput, ListObjectsCommand} from '@aws-sdk/client-s3';
import {DeleteObjectCommand, PutObjectCommand} from '@aws-sdk/client-s3';
import {Readable} from 'stream';

export type S3BodyParam = File | Buffer | string;

export type S3GetReturn = Buffer | null;

export interface S3PutParam {
    file?: string;
    body?: Buffer | Blob | string | Readable;
    contentType?: string;
    cacheControl?: string;
}

export interface S3GetParam {
    file?: string;
}

export function s3GetConfig() {
    let caws = config_.aws;
    return caws;
}

export function s3ObjectInit() {
    let caws = s3GetConfig();

    let s3 = new S3Client({
        apiVersion: '2006-03-01',
        region: caws.storage.region,
        credentials: {
            accessKeyId: caws.credentials.access_key,
            secretAccessKey: caws.credentials.secret_key,
        },
    });

    return s3;
}

function processS3Get(response: GetObjectCommandOutput, params: S3GetParam): Promise<S3GetReturn> {
    return new Promise<S3GetReturn>((resolve, reject) => {
        if (params.file) {
            let stream = response.Body as Readable;

            let file = fs.createWriteStream(params.file);
            stream.pipe(file);
            stream.on('error', (err: Error) => reject(err));
            stream.on('end', () => file.end(() => resolve(null)));
            return;
        }

        if (Buffer.isBuffer(response.Body)) {
            resolve(response.Body);
            return;
        }

        let stream = response.Body as Readable;

        const chunks: any = [];

        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
}

export async function s3Get(bucket: string, key: string, params: S3GetParam) {
    let s3 = s3ObjectInit();

    let command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
    });

    let response = await s3.send(command);
    return await processS3Get(response, params);
}

export async function s3GetJson<T>(bucket: string, key: string, params: S3GetParam): Promise<T> {
    let data = await s3Get(bucket, key, params);
    if (!data) throw new Error(`S3 Error: '${bucket}/${key}': No Data`);
    return JSON.parse(data.toString()) as T;
}

export async function s3Put(bucket: string, key: string, data: S3PutParam) {
    let s3 = s3ObjectInit();

    let body = data.body;

    if (!body && data.file) {
        body = fs.readFileSync(data.file);
    }

    let command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: data.contentType,
        CacheControl: data.cacheControl,
        Body: body,
    });

    return await s3.send(command);
}

export async function s3Delete(bucket: string, key: string) {
    let s3 = s3ObjectInit();
    let command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
    });

    let response = await s3.send(command);

    return response;
}

export async function s3List(bucket: string, key: string) {
    let s3 = s3ObjectInit();

    log_.debug('calling S3.listObjects');

    let command = new ListObjectsCommand({
        Bucket: bucket,
    });

    let response = await s3.send(command);

    return response;
}
