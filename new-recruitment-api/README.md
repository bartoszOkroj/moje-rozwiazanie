Hi, this is the solution for the task with new recruitment process app.
If you're running this app first time start with: 
- npm install

then to start dev server:
- npm run dev

to start in prod mode:
- npm start

How to test api manually: 

1. Adding new candidates in : POST http://localhost:3000/candidates (port might be different at your machine, for example 3001, if 3000 is being used. )
2. Get list of all candidates: GET http://localhost:3000/candidates
3. Getting list of candidates assigned to one offer: GET http://localhost:3000/job-offers/offerId/candidates (works with pagination added as query params for example http://localhost:3000/job-offers/offerId/candidates?offset=1$limit=3)

Future enhancements:
- Add full CRUD api for candidates (example put, delete)
- Add auth can be similar as in legacy (with key not exposed in code, but as env variable) or some other auth for example using JWT.
- As CRUD api getting bigger and complete, it might be good idea to have enpoints in seperate directory not in controller. 
- Maybe add CV to candidate and propose some basic script looking through key words and propose a match in job offers to help recruiters match th ecandidate with offer. 