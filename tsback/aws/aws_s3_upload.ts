import {GetObjectCommand, CreateMultipartUploadCommand, CompleteMultipartUploadCommand} from '@aws-sdk/client-s3';

import {s3ObjectInit} from './aws_s3';

export interface S3UploadParams {
    expires?: number;
    chunksCount?: number;
}

export async function s3UploadSimpleUrl(bucket: string, key: string, params: S3UploadParams) {
    const {getSignedUrl} = require('@aws-sdk/s3-request-presigner');

    let s3 = s3ObjectInit();
    let command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
    });

    let expires = params.expires ?? 1000;

    let url = await getSignedUrl(s3, command, {expiresIn: expires});

    return url;
}

interface S3MultipartUploadPart {
    presignedUrl: string;
    partNumber: number;
}

interface S3MultipartUploadResponse {
    uploadId: string;
    uploadParts: S3MultipartUploadPart[];
}

export async function s3UploadMultipartBegin(bucket: string, key: string, params: S3UploadParams) {
    const {getSignedUrl} = require('@aws-sdk/s3-request-presigner');

    let s3 = s3ObjectInit();

    const command = new CreateMultipartUploadCommand({
        Bucket: bucket,
        Key: key,
    });

    let createUploadResponse = await s3.send(command);

    let chunksCount = params.chunksCount!;

    let response: S3MultipartUploadResponse = {
        uploadId: createUploadResponse.UploadId!,
        uploadParts: [],
    };


    for (let chunkIdx = 0; chunkIdx < chunksCount; ++chunkIdx) {
        let partNumber = chunkIdx + 1;
        const url = await getSignedUrl('uploadPart', {
            Bucket: bucket,
            Key: key,
            PartNumber: partNumber,
            UploadId: response.uploadId,
        });

        response.uploadParts.push({
            presignedUrl: url,
            partNumber: partNumber,
        });
    }

    return response;
}

interface S3UploadCompleteParams {
    uploadId: string;
    uploadParts: any;
}

export async function s3UploadMultipartComplete(bucket: string, key: string, params: S3UploadCompleteParams) {

    let s3 = s3ObjectInit();


    const command = new CompleteMultipartUploadCommand({
        Bucket: bucket,
        Key: key,
        UploadId: params.uploadId,
        MultipartUpload: params.uploadParts,
    });

    let response = await s3.send(command);
    return response;
}

