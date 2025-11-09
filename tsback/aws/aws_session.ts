import {CognitoUser} from 'amazon-cognito-identity-js';

export interface AwsSession {
    user: CognitoUser;

    idToken: string;
    accessToken: string;
    refreshToken: string;
}
