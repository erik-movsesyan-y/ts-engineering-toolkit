import {CloudFront} from '@aws-sdk/client-cloudfront';

export async function cloudfrontInvalidate(items: string[]) {
    let cloudfront = new CloudFront({
        apiVersion: '2020-05-31', 
        region: config_.aws.storage.region,
        credentials: {
            accessKeyId: config_.aws.credentials.access_key,
            secretAccessKey: config_.aws.credentials.secret_key,
        },

    });

    cloudfront.createInvalidation(
        {
            DistributionId: config_.aws.cloudfront.distribution_id,
            InvalidationBatch: {
                CallerReference: new Date().valueOf().toString(),
                Paths: {
                    Quantity: items.length,
                    Items: items,
                },
            },
        },
        (err, data) => {
            if (err) {
                log_.error(err); 
                return;
            }
        }
    );
}
