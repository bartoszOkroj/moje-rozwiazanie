import { Database } from "sqlite";
import { Candidate, JobOffer } from "./types";

export class MatchingService {
    constructor(private db: Database) {}

    async getAssignedOffer(candidateId: number): Promise<JobOffer | null> {
        const candidate = await this.db.get<Candidate>(
            'SELECT * FROM Candidate WHERE id = ?',
            candidateId
        );

        if (!candidate) {
            return null;
        }

        const offer = await this.db.get<JobOffer>(
            'SELECT jo.* FROM JobOffer jo INNER JOIN CandidateJobOffer cjo ON jo.id = cjo.jobOfferId WHERE cjo.candidateId = ? LIMIT 1',
            candidateId
        );

        return offer || null;
    }
}
