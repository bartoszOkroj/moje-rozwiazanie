export class LegacyApiClient {
    constructor(private apiKey: string) {}

    async createCandidate(data: { firstName: string; lastName: string; email: string }) {
        const response = await fetch('http://localhost:4040/candidates', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKey
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            console.log(response.status);
            throw new Error(`Legacy API error: ${response.status}`);
        }
    }
}