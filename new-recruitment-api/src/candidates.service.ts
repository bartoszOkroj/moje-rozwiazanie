import { Database } from "sqlite";
import { CandidatesRepository } from "./candidates.repository";
import { LegacyApiClient } from "./legacy-api.client";
import { CreateCandidateRequest } from "./types";

export class JobOfferNotFoundError extends Error {};

export class CandidatesService {
    constructor(
        private db: Database,
        private candidatesRepository : CandidatesRepository,
        private legacyApiClient : LegacyApiClient
    ) {}

    async createCandidate(data: CreateCandidateRequest) {
        await this.db.run('BEGIN TRANSACTION');

        try {
            for (const jobOfferId of data.jobOfferIds) {
                const exists = await this.candidatesRepository.jobOfferExists(jobOfferId);
                if (!exists) {
                    throw new JobOfferNotFoundError(`Job offer with ID ${jobOfferId} not found`);
                }
            }

            const candidateId = await this.candidatesRepository.createCandidate(data);

            for (const jobOfferId of data.jobOfferIds) {
                await this.candidatesRepository.assignCandidateToJobOffer(candidateId, jobOfferId);
            }

            await this.legacyApiClient.createCandidate({
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email
            });

            await this.db.run('COMMIT');
            return this.candidatesRepository.findById(candidateId);
        } catch (error) {
            await this.db.run('ROLLBACK');
            throw error;
        }
    }
}