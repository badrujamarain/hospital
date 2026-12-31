# Hospital Patient Management

This CN5006 coursework project uses React and Axios for the frontend and an Express API with Mongoose and MongoDB for patient records and department reports.

[GitHub Pages demo](https://badrujamarain.github.io/hospital/) · [Vercel demo](https://badrujama-hospital.vercel.app/)

## What you can explore

- Patient forms for adding, updating and deleting records
- Department summary and statistics views
- Length of stay and treatment cost views
- Responsive navigation and light and dark themes

## About the live demo

Both live sites connect to the same Express API on Vercel and share a MongoDB Atlas database. The demo was seeded from `UKHospitalData.csv`, which contains 500 synthetic patient records across 15 departments. Use fictional data only.

The root `index.html` serves the published GitHub Pages build. The editable code lives in [Frontend](Frontend/) and [Backend](Backend/). See the [system architecture diagram](Hospital%20System%20Architecture.png) for the data flow.

## Run locally

Use Node.js 20 or later and start a local MongoDB instance. From the repository root, install the API dependencies, import the sample data and start the server.

```sh
cd Backend
npm ci
cp .env.example .env
npm run import
npm start
```

The sample configuration uses the local `HospitalDB` database and port 5000. Repeating the import preserves existing patient IDs and their saved changes.

In a second terminal, start from the repository root and run the frontend.

```sh
cd Frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open [the local app](http://localhost:5173). The frontend example sets `VITE_API_URL` to `http://localhost:5000` to match the backend. If you change the API port, update both settings and restart both processes.
