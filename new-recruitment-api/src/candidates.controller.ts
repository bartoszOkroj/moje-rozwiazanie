import { Request, Response, Router } from "express";
import { CandidatesService, JobOfferNotFoundError } from "./candidates.service";
import { CandidatesRepository } from "./candidates.repository";
import { LegacyApiClient } from "./legacy-api.client";
import { Database } from "sqlite";
import { validateCreateCandidate } from "./validation";

export class CandidatesController {
    readonly router = Router();
    private candidatesService: CandidatesService;
    private candidatesRepository: CandidatesRepository;

    constructor(db: Database) {
        const apiKey = process.env.LEGACY_API_KEY || '';

        this.candidatesRepository = new CandidatesRepository(db);
        const legacyApiClient = new LegacyApiClient(apiKey);
        this.candidatesService = new CandidatesService(db, this.candidatesRepository, legacyApiClient);

        this.router.get('/candidates', this.getAll.bind(this));
        this.router.post('/candidates', this.create.bind(this));
        this.router.get('/job-offers/:id/candidates', this.getByJobOffer.bind(this));
    }

    async getAll(req: Request, res: Response) {
        try {
            const candidates = await this.candidatesRepository.findAll();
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

        try {
            const candidate = await this.candidatesService.createCandidate(req.body);
            res.status(201).json(candidate);
        } catch (error: any) {
            if (error instanceof JobOfferNotFoundError) {
                return res.status(400).json({ error: error.message });
            }

            if (error.message?.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Email already exists' });
            }

            if (error.message?.includes('Legacy API error')) {
                if (error.message.includes('400')) {
                    return res.status(400).json({ error: 'Validation failed for legacy system.' });
                }
                else if (error.message.includes('403')) {
                    return res.status(403).json({ error: 'Forbidden: Invalid API Key for legacy system' });
                }
                else if(error.message.includes('409')) {
                    return res.status(409).json({ error: 'Email already exists in legacy system.' });
                }
                else if(error.message.includes('504')) {
                    return res.status(504).json({ error: 'Service unavailable for legacy system.' });
                }
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async getByJobOffer(req: Request, res: Response) {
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
            const exists = await this.candidatesRepository.jobOfferExists(jobOfferId);
            if (!exists) {
                return res.status(404).json({ error: 'Job offer not found' });
            }

            const candidates = await this.candidatesRepository.findByJobOfffer(jobOfferId, limit, offset);
            const total = await this.candidatesRepository.countByJobOffer(jobOfferId);

            res.json({
                candidates,
                pagination: {
                    offset,
                    limit,
                    total
                }
            });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}