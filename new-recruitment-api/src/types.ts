export type CandidateStatus = 'new' | 'inProgress' | 'accepted' | 'rejected';

export interface Candidate {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    agreementDate: string;
    yearsOfExperience: number;
    extraNotes: string;
    status: CandidateStatus;
}

export interface CreateCandidateRequest extends Omit<Candidate, 'id' | 'status'> {
    jobOfferIds: number[];
}

export interface JobOffer {
    id: number;
    title: string;
    description: string;
    salary_range?: string;
    location?: string;
    created_at: string;
}

export interface ValidationError {
    field: string;
    message: string;
}
