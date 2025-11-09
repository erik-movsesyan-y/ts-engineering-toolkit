

export interface SesMailParams {
    from: string;
    to: string[];
    subject: string;
    text?: string;
    html?: string;

}