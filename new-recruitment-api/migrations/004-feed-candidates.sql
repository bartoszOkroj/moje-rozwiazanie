INSERT INTO Candidate (
    firstName,
    lastName,
    email,
    phone,
    agreementDate,
    yearsOfExperience,
    extraNotes,
    status
)
VALUES
    ('Jan', 'Kowalski', 'jan.kowalski@example.com', '+48123456789', '2023-03-15', 5, 'Backend developer z doświadczeniem w Node.js i SQL.', 'new'),
    ('Anna', 'Nowak', 'anna.nowak@example.com', '+48666777888', '2022-11-02', 8, 'Senior frontend developer, React + TypeScript.', 'inProgress'),
    ('Piotr', 'Wiśniewski', 'piotr.wisniewski@example.com', '+48555111222', '2021-06-20', 12, 'Architekt systemów, doświadczenie w chmurze.', 'accepted'),
    ('Katarzyna', 'Zielińska', 'katarzyna.zielinska@example.com', '+48777123456', '2024-01-10', 3, 'Junior QA, manual + automaty.', 'new'),
    ('Michał', 'Wójcik', 'michal.wojcik@example.com', '+48999123456', '2020-09-01', 10, 'DevOps, CI/CD, Docker, Kubernetes.', 'inProgress'),
    ('Agnieszka', 'Kamińska', 'agnieszka.kaminska@example.com', '+48500400300', '2019-04-12', 7, 'UX Designer z doświadczeniem w produktach SaaS.', 'accepted'),
    ('Tomasz', 'Lewandowski', 'tomasz.lewandowski@example.com', '+48700200300', '2023-08-05', 4, 'Fullstack developer, Node.js + Vue.', 'new'),
    ('Magdalena', 'Dąbrowska', 'magdalena.dabrowska@example.com', '+48660100200', '2018-02-19', 15, 'Tech Lead, prowadziła zespoły 5–10 osób.', 'rejected'),
    ('Paweł', 'Kaczmarek', 'pawel.kaczmarek@example.com', '+48555123400', '2022-05-30', 6, 'Specjalista od integracji systemów.', 'inProgress'),
    ('Natalia', 'Piotrowska', 'natalia.piotrowska@example.com', '+48777111999', '2024-02-01', 2, 'Studentka informatyki, szuka pierwszej pracy w IT.', 'new');

INSERT INTO CandidateJobOffer (candidateId, jobOfferId)
VALUES
    (1, 1),
    (1, 2),
    (2, 3),
    (3, 1),
    (4, 5),
    (5, 2),
    (6, 4),
    (7, 6),
    (8, 1),
    (9, 7),
    (10, 3);