import { Database } from "sqlite";
import { CreateCandidateRequest, Candidate } from "./types";

export class CandidatesRepository {
    constructor(private db: Database) {}

    async findAll(): Promise<Candidate[]> {
        return this.db.all<Candidate[]>('SELECT ' +
            'id, ' +
            'firstname, ' +
            'lastname, ' +
            'email, ' +
            'phone, ' +
            'agreementDate, ' +
            'yearsOfExperience, ' +
            'extraNotes, ' +
            'status, ' +
            'created_at ' +
            'FROM Candidate');
    }

    async findById(id:number): Promise<Candidate> {
        return this.db.get<Candidate>('SELECT ' +
            'id, ' +
            'firstname, ' +
            'lastname, ' +
            'email, ' +
            'phone, ' +
            'agreementDate, ' +
            'yearsOfExperience, ' +
            'extraNotes,' +
            'status,' +
            'created_at ' +
            'FROM Candidate WHERE id = ?', id
        );
    }

    async findByJobOfffer(jobOfferId: number, limit: number, offset: number): Promise<Candidate[]> {
        return this.db.all<Candidate[]>(
            'SELECT c.id, ' +
            'c.firstName, ' +
            'c.lastName, ' +
            'c.email, ' +
            'c.phone, ' +
            'c.agreementDate, ' +
            'c.yearsOfExperience, ' +
            'c.extraNotes, ' +
            'c.status, ' +
            'c.created_at ' +
            'FROM Candidate c ' +
            'INNER JOIN CandidateJobOffer cjo ON c.id = cjo.candidateId ' +
            'WHERE cjo.jobOfferId = ? ' +
            'ORDER BY c.id ' +
            'LIMIT ? OFFSET ?',
            jobOfferId,
            limit,
            offset
            )
    }

    async countByJobOffer(jobOfferId: number) :Promise<number> {
        const row = await this.db.get<{ count: number }>(
            'SELECT COUNT(*) as count FROM CandidateJobOffer WHERE jobOfferId = ?', jobOfferId
            );
            return row?.count || 0;
    }

    async createCandidate(data: CreateCandidateRequest): Promise<number> {
        const result = await this.db.run(
            `INSERT INTO Candidate
            (firstName, lastName, email, phone, agreementDate, yearsOfExperience, extraNotes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            data.firstName,
            data.lastName,
            data.email,
            data.phone,
            data.agreementDate,
            data.yearsOfExperience,
            data.extraNotes,
            'new'
        );

        return result.lastID!;
    }

    async assignCandidateToJobOffer(candidateId: number, jobOfferId: number) {
        await this.db.run(
            'INSERT INTO CandidateJobOffer (candidateId, jobOfferId) VALUES (?, ?)',
            candidateId,
            jobOfferId
        );
    }


    async jobOfferExists(jobOfferId: number): Promise<boolean> {
        const row = await this.db.get(
            'SELECT id FROM JobOffer WHERE id = ?',
            jobOfferId
        );
        return !!row;
    }

    async candidateExists(candidateId: number): Promise<boolean> {
        const row = await this.db.get(
            'SELECT id FROM Candidate WHERE id = ?',
            candidateId
        );
        return !!row;
    }
}