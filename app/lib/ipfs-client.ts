import { create, IPFSHTTPClient } from 'ipfs-http-client';
import { Buffer } from 'buffer';

export class IPFSClient {
    private client: IPFSHTTPClient;

    constructor() {
        // Use Infura IPFS or local node
        this.client = create({
            host: process.env.IPFS_HOST || 'ipfs.infura.io',
            port: process.env.IPFS_PORT ? parseInt(process.env.IPFS_PORT) : 5001,
            protocol: process.env.IPFS_PROTOCOL || 'https',
            headers: process.env.INFURA_PROJECT_ID ? {
                authorization: `Basic ${Buffer.from(
                    `${process.env.INFURA_PROJECT_ID}:${process.env.INFURA_PROJECT_SECRET}`
                ).toString('base64')}`
            } : undefined
        });
    }

    async uploadJSON(data: any): Promise<string> {
        try {
            const result = await this.client.add(JSON.stringify(data, null, 2));
            return result.cid.toString();
        } catch (error) {
            console.error('IPFS JSON upload error:', error);
            throw new Error('Failed to upload to IPFS');
        }
    }

    async uploadFile(file: File | Buffer): Promise<string> {
        try {
            const result = await this.client.add(file);
            return result.cid.toString();
        } catch (error) {
            console.error('IPFS file upload error:', error);
            throw new Error('Failed to upload file to IPFS');
        }
    }

    async downloadJSON(cid: string): Promise<any> {
        try {
            const chunks = [];
            for await (const chunk of this.client.cat(cid)) {
                chunks.push(chunk);
            }
            const data = Buffer.concat(chunks).toString();
            return JSON.parse(data);
        } catch (error) {
            console.error('IPFS download error:', error);
            throw new Error('Failed to download from IPFS');
        }
    }

    async pin(cid: string): Promise<void> {
        try {
            await this.client.pin.add(cid);
        } catch (error) {
            console.error('IPFS pin error:', error);
        }
    }

    getGatewayUrl(cid: string): string {
        return `https://ipfs.io/ipfs/${cid}`;
    }
}
    