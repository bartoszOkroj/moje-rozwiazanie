import { Request, Response, Router } from "express";
import { Database } from "sqlite";
import { CreateCandidateRequest, Candidate } from "./types";
import { validateCreateCandidate } from "./validation";
import { MatchingService } from "./matching.service";

export class CandidatesController {
    readonly router = Router();
    private matchingService: MatchingService;

    constructor(private db: Database) {
        this.matchingService = new MatchingService(db);
        this.router.get('/candidates', this.getAll.bind(this));
        this.router.post('/candidates', this.create.bind(this));
        this.router.get('/candidates/:id/assigned-offer', this.getAssignedOffer.bind(this));
        this.router.get('/job-offers/:id/candidates', this.getCandidatesByOffer.bind(this));
    }

    async getAll(req: Request, res: Response) {
        try {
            const candidates = await this.db.all<Candidate[]>('SELECT * FROM Candidate');
            res.json(candidates);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async create(req: Request, res: Response) {
        const validationErrors = validateCreateCandidate(req.body);

        if (validationErrors.length > 0) {
            return res.status(400).json({ errors: validationErrors });
        }

        const candidateData: CreateCandidateRequest = req.body;

        try {
            for (const jobOfferId of candidateData.jobOfferIds) {
                const jobOffer = await this.db.get(
                    'SELECT id FROM JobOffer WHERE id = ?',
                    jobOfferId
                );
                if (!jobOffer) {
                    return res.status(400).json({ error: `Job offer with ID ${jobOfferId} not found` });
                }
            }

            const result = await this.db.run(
                'INSERT INTO Candidate (firstName, lastName, email, phone, agreementDate, yearsOfExperience, extraNotes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                candidateData.firstName,
                candidateData.lastName,
                candidateData.email,
                candidateData.phone,
                candidateData.agreementDate,
                candidateData.yearsOfExperience,
                candidateData.extraNotes,
                'new'
            );

            for (const jobOfferId of candidateData.jobOfferIds) {
                await this.db.run(
                    'INSERT INTO CandidateJobOffer (candidateId, jobOfferId) VALUES (?, ?)',
                    result.lastID,
                    jobOfferId
                );
            }

            const candidate = await this.db.get<Candidate>(
                'SELECT * FROM Candidate WHERE id = ?',
                result.lastID
            );

            try {
                await fetch('http://localhost:4040/candidates', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-key': '0194ec39-4437-7c7f-b720-7cd7b2c8d7f4'
                    },
                    body: JSON.stringify({
                        firstName: candidateData.firstName,
                        lastName: candidateData.lastName,
                        email: candidateData.email
                    })
                });
            } catch (error) {
                console.error('Failed to sync candidate to legacy API:', error);
            }

            res.status(201).json(candidate);
        } catch (error: any) {
            if (error.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Email already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async getAssignedOffer(req: Request, res: Response) {
        const candidateId = parseInt(req.params.id, 10);

        if (isNaN(candidateId)) {
            return res.status(400).json({ error: 'Invalid candidate ID' });
        }

        try {
            const candidate = await this.db.get('SELECT id FROM Candidate WHERE id = ?', candidateId);

            if (!candidate) {
                return res.status(404).json({ error: 'Candidate not found' });
            }

            const assignedOffer = await this.matchingService.getAssignedOffer(candidateId);

            if (!assignedOffer) {
                return res.status(404).json({ error: 'No job offer assigned to this candidate' });
            }

            res.json(assignedOffer);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async getCandidatesByOffer(req: Request, res: Response) {
        const jobOfferId = parseInt(req.params.id, 10);
        const offset = parseInt(req.query.offset as string) || 0;
        const limit = parseInt(req.query.limit as string) || 50;

        if (isNaN(jobOfferId)) {
            return res.status(400).json({ error: 'Invalid job offer ID' });
        }

        if (offset < 0 || limit < 1 || limit > 100) {
            return res.status(400).json({ error: 'Invalid pagination parameters. Limit must be 1-100.' });
        }

        try {
            const jobOffer = await this.db.get('SELECT id FROM JobOffer WHERE id = ?', jobOfferId);

            if (!jobOffer) {
                return res.status(404).json({ error: 'Job offer not found' });
            }

            const candidates = await this.db.all<Candidate[]>(
                `SELECT c.* FROM Candidate c
                INNER JOIN CandidateJobOffer cjo ON c.id = cjo.candidateId
                WHERE cjo.jobOfferId = ?
                ORDER BY c.id
                LIMIT ? OFFSET ?`,
                jobOfferId,
                limit,
                offset
            );

            const totalCount = await this.db.get<{ count: number }>(
                'SELECT COUNT(*) as count FROM CandidateJobOffer WHERE jobOfferId = ?',
                jobOfferId
            );

            res.json({
                candidates,
                pagination: {
                    offset,
                    limit,
                    total: totalCount?.count || 0
                }
            });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
