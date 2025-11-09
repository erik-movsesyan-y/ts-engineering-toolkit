import {SESv2Client, SendEmailCommand} from '@aws-sdk/client-sesv2';

import {SesMailParams} from './aws_ses';

export function sesMailSending(props: SesMailParams) {
    let caws = config_.aws;

    const client = new SESv2Client({
        region: caws.storage.region,
        credentials: {
            accessKeyId: caws.credentials.access_key,
            secretAccessKey: caws.credentials.secret_key,
        },
    });

    const d: Date = new Date();

    const params = {
        FromEmailAddress: props.from,
        Destination: {
            ToAddresses: props.to,
        },
        Content: {
            Simple: {
                Subject: {
                    Data: props.subject,
                },
                Body: {
                    Text: {
                        Data: props.body,
                    },
                },
            },
        },
    };

    const command = new SendEmailCommand(params);

    client.send(command, (err, data) => {
        if (err) {
            //log_.debug(err, err.stack);
        } else {
            //log_.debug(data);
        }
    });
}
