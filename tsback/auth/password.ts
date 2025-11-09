import bcrypt from 'bcrypt'

export function encodePassword(password: string) {
    return bcrypt.hashSync(password, 10)
}

export function verifyPassword(password: string, encrypted: string) {
    return bcrypt.compareSync(password, encrypted);
}
