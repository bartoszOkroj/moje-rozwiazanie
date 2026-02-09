import { CreateCandidateRequest, ValidationError } from "./types";

export const validateCreateCandidate = (data: any): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!data.firstName || typeof data.firstName !== 'string' || data.firstName.trim().length === 0) {
        errors.push({ field: 'firstName', message: 'First name is required' });
    }

    if (!data.lastName || typeof data.lastName !== 'string' || data.lastName.trim().length === 0) {
        errors.push({ field: 'lastName', message: 'Last name is required' });
    }

    if (!data.email || typeof data.email !== 'string') {
        errors.push({ field: 'email', message: 'Email is required' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.push({ field: 'email', message: 'Invalid email format' });
    }

    if (!data.phone || typeof data.phone !== 'string' || data.phone.trim().length === 0) {
        errors.push({ field: 'phone', message: 'Phone is required' });
    }

    if (!data.agreementDate || typeof data.agreementDate !== 'string') {
        errors.push({ field: 'agreementDate', message: 'Agreement date is required' });
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.agreementDate)) {
        errors.push({ field: 'agreementDate', message: 'Agreement date must be in YYYY-MM-DD format' });
    }

    if (data.yearsOfExperience === undefined || data.yearsOfExperience === null) {
        errors.push({ field: 'yearsOfExperience', message: 'Years of experience is required' });
    } else if (typeof data.yearsOfExperience !== 'number' || !Number.isInteger(data.yearsOfExperience) || data.yearsOfExperience < 0) {
        errors.push({ field: 'yearsOfExperience', message: 'Years of experience must be a non-negative integer' });
    }

    if (!data.extraNotes || typeof data.extraNotes !== 'string' || data.extraNotes.trim().length === 0) {
        errors.push({ field: 'extraNotes', message: 'Extra notes is required' });
    }

    if (!data.jobOfferIds || !Array.isArray(data.jobOfferIds) || data.jobOfferIds.length === 0) {
        errors.push({ field: 'jobOfferIds', message: 'At least one job offer ID is required' });
    } else {
        for (let i = 0; i < data.jobOfferIds.length; i++) {
            const id = data.jobOfferIds[i];
            if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
                errors.push({ field: 'jobOfferIds', message: `Job offer ID at index ${i} must be a positive integer` });
            }
        }
    }

    return errors;
};
