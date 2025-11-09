import { v4 as uuidv4 } from 'uuid';
import bs58check from 'bs58check';

enum TokenBase {
    Base16 = '0123456789abcdef',
    Base36 = '0123456789abcdefghijklmnopqrstuvwxyz',
    Base58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
    Base62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    Base66 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-._~',
    Base71 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!'()*-._~",
}

export function generateSessionToken() {

    const uuidBuffer = Buffer.from(uuidv4().replace(/-/g, ''), 'hex');
    return bs58check.encode(uuidBuffer);
}