import * as UUID from 'uuid';

enum TokenBase {
    Base16 = '0123456789abcdef',
    Base36 = '0123456789abcdefghijklmnopqrstuvwxyz',
    Base58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
    Base62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    Base66 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-._~',
    Base71 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!\'()*-._~',
}


export function generateSessionToken()
{
    const bits = 128;
    const baseEncoding = TokenBase.Base58;


    const bytes = bits / 8;
    const baseLength = baseEncoding.length;
    const tokenLength = Math.ceil(bits / Math.log2(baseLength));


    const buffer = Buffer.allocUnsafe(bytes);

    for (let i = 0; i < bytes; i += 16) {
        UUID.v4(null, buffer, i);
    }

    const digits = [0];

    for (let i = 0; i < buffer.length; ++i) {
        let carry = buffer[i];

        for (let j = 0; j < digits.length; ++j) {
            carry += digits[j] << 8;
            digits[j] = carry % baseLength;

            carry = (carry / baseLength) | 0;
        }

        while (carry > 0) {
            digits.push(carry % baseLength);
            carry = (carry / baseLength) | 0;
        }
    }

    let token = digits.length < tokenLength ? baseEncoding[0].repeat(tokenLength - digits.length) : '';

    let i = digits.length;

    while (i--) {
        token += baseEncoding[digits[i]];
    }

    return token;
}
