import {AuthenticationDetails} from 'amazon-cognito-identity-js';
import {CognitoAccessToken, CognitoIdToken, CognitoRefreshToken} from 'amazon-cognito-identity-js';
import {CognitoUser, CognitoUserPool, CognitoUserSession} from 'amazon-cognito-identity-js';

import { AwsSession } from './aws_session';
import { cognitoChangePassword } from './aws_cognito';
import { ConfigAws } from '@/tsback/config';

function getCognitoUserPool(config: ConfigAws): CognitoUserPool {

    return new CognitoUserPool({
        UserPoolId: config.cognito.user_pool_id,
        ClientId: config.cognito.user_pool_client_id,
    });
}

export function cognitoConfirmUserEmail(config: ConfigAws, email: string, verificationCode: string) {
    const user = new CognitoUser({
        Username: email!,
        Pool: getCognitoUserPool(config),
    });

    return new Promise((resolve, reject) => {
        user.confirmRegistration(verificationCode, true, function (err, result) {
            if (err) {
                log_.error(err);
                reject(err);
                return;
            }

            resolve(result);
        });
    });
}

function processUserLogin(user: CognitoUser, resolve: any, reject: any, data: CognitoUserSession, userConfirmationNecessary?: boolean) {
    let accessTokenObj = data.getAccessToken().getJwtToken();
    let idTokenObj = data.getIdToken().getJwtToken();
    let refreshTokenObj = data.getRefreshToken().getToken();

    const cognitoAccessToken = new CognitoAccessToken({AccessToken: accessTokenObj});
    const cognitoIdToken = new CognitoIdToken({IdToken: idTokenObj});
    const cognitoRefreshToken = new CognitoRefreshToken({
        RefreshToken: refreshTokenObj,
    });

    const userSession = new CognitoUserSession({
        IdToken: cognitoIdToken,
        AccessToken: cognitoAccessToken,
        RefreshToken: cognitoRefreshToken,
    });


    user.setSignInUserSession(userSession);

    user.getSession((err: Error | null, session: CognitoUserSession | null) => {
        if (!session || !session.isValid()) {
            return reject(err);
        }

        resolve({
            user: user,
            idToken: idTokenObj.toString(),
            accessToken: accessTokenObj.toString(),
            refreshToken: refreshTokenObj.toString(),
        });
    });
}

export function cognitoLoginCheck(config: ConfigAws, login: string, password: string): Promise<AwsSession> {
    const user = new CognitoUser({
        Username: login,
        Pool: getCognitoUserPool(config),
    });

    const authDetails = new AuthenticationDetails({
        Username: login,
        Password: password,
    });


    return new Promise((resolve, reject) => {
        user.authenticateUser(authDetails, {
            onSuccess: (data: CognitoUserSession, userConfirmationNecessary?: boolean) => {
                return processUserLogin(user, resolve, reject, data, userConfirmationNecessary);
            },

            onFailure: (err) => {
                return reject(new Error(err.code + ': ' + err.message));
            },

            mfaRequired(challengeName, challengeParameters) {
                log_.debug('mfaRequired:', challengeName, challengeParameters);
            },

            newPasswordRequired: (userAttributes: any, requiredAttributes: any) => {
                log_.debug('newPasswordRequired:', userAttributes, requiredAttributes);

                user.completeNewPasswordChallenge(password, requiredAttributes, {
                    onSuccess(session, userConfirmationNecessary) {

                        return processUserLogin(user, resolve, reject, session, userConfirmationNecessary);
                    },
                    onFailure(err) {
                        return reject(new Error(err.code + ': ' + err.message));
                    },
                })

            },
        });
    });
}
