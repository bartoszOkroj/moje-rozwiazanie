CREATE TABLE Recruiter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    company TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE JobOffer (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    salary_range TEXT,
    location TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Candidate (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    agreementDate DATE NOT NULL,
    yearsOfExperience INTEGER NOT NULL,
    extraNotes TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('new', 'inProgress', 'accepted', 'rejected')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE CandidateJobOffer (
   candidateId INTEGER NOT NULL,
   jobOfferId INTEGER NOT NULL,
   PRIMARY KEY (candidateId, jobOfferId),
   FOREIGN KEY (candidateId) REFERENCES Candidate(id),
   FOREIGN KEY (jobOfferId) REFERENCES JobOffer(id)
);

