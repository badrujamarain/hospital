# Hospital Patient Management

We built this app for our CN5006 coursework. You can manage patient records and compare hospital stays and treatment costs across 15 departments.

[Try the app](https://badrujama-hospital.vercel.app/) · [GitHub Pages](https://badrujamarain.github.io/hospital/)

Both demos share a database. Please use fictional data only.

## Try the filters

Choose **Cardiology** in each report.

- **Length of stay** shows up to 10 patients who stayed longer than your chosen number of days.
- **Treatment cost** checks the department average. Enter 14000 to see all 18 patients in the [sample data](UKHospitalData.csv), because the average is £14,517.50.

## Run locally

With Node.js 22+ installed and MongoDB running, open the project folder.

```sh
cd Backend
npm ci
cp .env.example .env
npm run import
npm start
```

Open a second terminal in the same project folder.

```sh
cd Frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open the [React app](http://localhost:5173). The Express API runs on port 5000.
