declare module "crypto-js" {
    interface WordArray {
        toString(encoder?: any): string;
    }

    interface Hashes {
        SHA256(message: string | WordArray): WordArray;
    }

    const SHA256: (message: string | WordArray) => WordArray;

    export { SHA256 };
}
