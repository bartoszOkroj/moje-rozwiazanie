import { Application } from "express";
import { setupApp } from "../app";
import { setupDb } from "../db";
import request from "supertest";
import { Database } from "sqlite";

describe('Create Candidate', () => {
    let app: Application;
    let db: Database;

    beforeAll(async () => {
        db = await setupDb();
        app = await setupApp(db);
    })

    it('should create a new candidate successfully', async () => {
        const jobOfferResult = await db.run(
            'INSERT INTO JobOffer (title, description, requiredExperience, status) VALUES (?, ?, ?, ?)',
            'Test Job Offer',
            'Test Description',
            3,
            'active'
        );

        const candidateData = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '+48123456789',
            agreementDate: '2024-01-15',
            yearsOfExperience: 5,
            extraNotes: 'Test candidate',
            jobOfferIds: [jobOfferResult.lastID]
        };

        const response = await request(app)
            .post('/candidates')
            .send(candidateData)
            .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body.firstName).toBe('John');
        expect(response.body.lastName).toBe('Doe');
        expect(response.body.email).toBe('john.doe@example.com');
        expect(response.body.status).toBe('new');
    })
})
