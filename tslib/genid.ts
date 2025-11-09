

export function uuidToBase62(u: string): string {
    let n = BigInt('0x' + u.replace(/-/g, ''));

    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let s = '';

    const zero = BigInt(0);
    const base = BigInt(62);

    while (n > zero) {
        const rem = n % base;
        s = alphabet[Number(rem)] + s;
        n = n / base;
    }

    return s;
}

export function genUuidBase62() {
    return uuidToBase62(crypto.randomUUID())
}
