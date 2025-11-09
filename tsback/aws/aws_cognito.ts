import {CognitoIdentityProviderClient} from '@aws-sdk/client-cognito-identity-provider';
import {SignUpCommand} from '@aws-sdk/client-cognito-identity-provider';
import {ConfirmSignUpCommand} from '@aws-sdk/client-cognito-identity-provider';
import {ForgotPasswordCommand} from '@aws-sdk/client-cognito-identity-provider';
import {ConfirmForgotPasswordCommand} from '@aws-sdk/client-cognito-identity-provider';
import {ResendConfirmationCodeCommand} from '@aws-sdk/client-cognito-identity-provider';
import {AdminGetUserCommand} from '@aws-sdk/client-cognito-identity-provider';
import {ChangePasswordCommand} from '@aws-sdk/client-cognito-identity-provider';


import {ConfigAws} from '../config/config_aws';



function getCognitoIdentityProviderClient(config: ConfigAws) {
    let client = new CognitoIdentityProviderClient({
        apiVersion: '2014-06-30',
        region: config.cognito.region,
        credentials: {
            accessKeyId: config.credentials.access_key,
            secretAccessKey: config.credentials.secret_key,
        },
    });

    return client;
}

export async function cognitoSignUp(config: ConfigAws, email: string, password: string) {
    let client = getCognitoIdentityProviderClient(config);

    let getUserCommand = new AdminGetUserCommand({
        UserPoolId: config.cognito.user_pool_id,
        Username: email,
    });

    let emailVerified = false;
    let userExists = false;
    let userSub = '';

    try {
        let userOutput = await client.send(getUserCommand);

        userExists = true;


        if (userOutput.UserAttributes) {
            for (let att of userOutput.UserAttributes) {
                switch (att.Name) {
                    case 'email_verified':
                        if (att.Value === 'true') emailVerified = true;
                        break;
                    case 'sub':
                        userSub = att.Value!;
                        break;
                    default:
                        break;
                }
            }
        }
    } catch (err) {}

    if (emailVerified) {
        throw new Error('Email already verified. Please login or use forgot password feature.');
    }

    if (userExists) {
        let command = new ResendConfirmationCodeCommand({
            ClientId: config.cognito.user_pool_client_id,
            Username: email,
        });



        return {
            userSub: userSub,
        };
    }

    let signUpCommand = new SignUpCommand({
        ClientId: config.cognito.user_pool_client_id,
        Username: email,
        Password: password,
        UserAttributes: [
            {
                Name: 'email',
                Value: email,
            },
        ],
    });

    let signUpOutput = await client.send(signUpCommand);

    return {
        userSub: signUpOutput.UserSub!,
    };
}


export function cognitoChangePassword(
    config: ConfigAws,
    prevPsw: string,
    newPsw: string,
    token: string
): Promise<boolean> {
    let client = getCognitoIdentityProviderClient(config);

    let command = new ChangePasswordCommand({
        PreviousPassword: prevPsw,
        ProposedPassword: newPsw,
        AccessToken: token,
    });

    return new Promise<boolean>((resolve, reject) => {
        client
            .send(command)
            .then((res) => {
                resolve(true);
            })
            .catch(reject);
    });
}

export function cognitoForgotPassword(config: ConfigAws, awsUserName: string): Promise<boolean> {
    let client = getCognitoIdentityProviderClient(config);

    let command = new ForgotPasswordCommand({
        ClientId: config.cognito.user_pool_client_id,
        Username: awsUserName,
    });

    return new Promise<boolean>((resolve, reject) => {
        client
            .send(command)
            .then((res) => {
                resolve(true);
            })
            .catch(reject);
    });
}

export function cognitoConfirmForgotPassword(
    config: ConfigAws,
    awsUser: string,
    ccode: string,
    psw: string
): Promise<boolean> {
    let client = getCognitoIdentityProviderClient(config);

    let command = new ConfirmForgotPasswordCommand({
        ClientId: config.cognito.user_pool_client_id,
        Username: awsUser,
        ConfirmationCode: ccode,
        Password: psw,
    });

    return new Promise<boolean>((resolve, reject) => {
        client
            .send(command)
            .then((res) => {
                resolve(true);
            })
            .catch(reject);
    });
}

export function cognitoResendConfirmationCodeCommand(
    config: ConfigAws,
    awsUserName: string
): Promise<boolean> {
    let client = getCognitoIdentityProviderClient(config);

    let command = new ResendConfirmationCodeCommand({
        ClientId: config.cognito.user_pool_client_id,
        Username: awsUserName,
    });

    return new Promise<boolean>((resolve, reject) => {
        client
            .send(command)
            .then((res) => {
                resolve(true);
            })
            .catch(reject);
    });
}
