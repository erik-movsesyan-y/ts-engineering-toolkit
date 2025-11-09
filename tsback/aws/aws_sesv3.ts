import {SESClient, SendEmailCommand, SendEmailCommandInput} from '@aws-sdk/client-ses';
import {SesMailParams} from './aws_ses';

export async function sesSendMailV3(props: SesMailParams) {
    let caws = config_.aws;
    let cses = caws.ses;
    let accessKey = cses.credentials?.access_key ?? caws.credentials.access_key;
    let secretKey = cses.credentials?.secret_key ?? caws.credentials.secret_key;


    const sesClient = new SESClient({
        region: caws.ses.region,
        credentials: {
            accessKeyId: accessKey,
            secretAccessKey: secretKey,
        },
    });

    const params: SendEmailCommandInput = {
        Source: props.from,
        Destination: {
            ToAddresses: props.to,
        },
        Message: {
            Subject: {Data: props.subject},
            Body: {
                Text: props.text ? {Data: props.text} : undefined,
                Html: props.html ? {Data: props.html} : undefined,
            },
        },
    };

    const command = new SendEmailCommand(params);

    const response = await sesClient.send(command);

    return response;
}
