# 🌫️ FogLens — Fog-Aware Intelligent Navigation

> See beyond the fog. Make more informed journeys.

FogLens is a weather-aware navigation application that helps
travelers understand fog-related risks and visibility conditions
along their planned routes.

It combines interactive mapping, weather observations, route
analysis, and nearby stopping location discovery into a unified
navigation platform.

Built for **AWS Winter Hacks 2026**.

## Live Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-FogLens-38BDF8?style=for-the-badge)](https://foglens-frontend.amplify.app/)

**Website:** https://foglens-frontend.amplify.app/

## Demo Video

[Watch the FogLens Demo on YouTube]([YOUR_YOUTUBE_VIDEO_LINK](https://youtu.be/-Xq2VmcjbJk))


## Technology Stack

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-FF9900?style=flat-square&logo=amazonwebservices&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=flat-square&logo=amazondynamodb&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

---

## Problem Statement

Fog and reduced visibility create significant challenges for
travelers, particularly on highways and unfamiliar routes.

Conventional navigation applications primarily focus on
directions, distance, and estimated travel time. Travelers may
have limited information about weather-related risks at
different locations along their journey.

FogLens aims to address this information gap through
weather-aware route assessment.

## Our Solution

FogLens analyzes sampled weather observations along a selected
route and presents fog-related risk information through an
interactive dashboard.

Users can:

- Search for source and destination locations by name.
- Visualize their selected route on an interactive map.
- Understand reported visibility and potential fog risks.
- Review route distance and estimated travel duration.
- Explore potential stopping facilities near sampled locations.
- Make more informed travel planning decisions.

---

## Key Features

### User Authentication

- User registration and login.
- JWT-based authentication.
- Protected navigation dashboard.
- Session management and logout.
- Password visibility and confirmation validation.

### Intelligent Route Planning

- Source and destination place-name autocomplete.
- Interactive map-based location selection.
- Browser geolocation support.
- Source and destination swapping.
- Route distance and estimated travel duration.
- Interactive route geometry visualization.

### Fog Risk Assessment

- Weather-based visibility analysis.
- Sampled locations along the selected route.
- Low, Medium, High, and Unknown risk classifications.
- Color-coded risk markers.
- Risk distribution visualization.
- Route-specific weather advisories.
- Reverse geocoding for sampled location names.

### Nearby Stopping Locations

- Discovery of potential stopping facilities.
- Search near selected route sample points.
- Location information and distance when available.
- Interactive map markers when coordinates are available.

### Responsive Interface

- Modern landing page.
- Responsive navigation bar.
- Map-first navigation dashboard.
- Premium authentication pages.
- Loading, error, and empty states.
- Desktop, tablet, and mobile support.

---

## Application Screenshots

### Landing Page

![Landing Page](docs/screenshots/landing.png)

### Login

![Login Page](docs/screenshots/login.png)

### Registration

![Registration Page](docs/screenshots/register.png)

### Navigation Dashboard

![Navigation Dashboard](docs/screenshots/dashboard.png)

### Route Analysis

![Route Analysis](docs/screenshots/route-analysis.png)

## System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[React and Vite Frontend]
    B --> C[AWS Amplify Hosting]
    B --> D[AWS API Gateway]

    D --> E[Node.js and Express Backend]

    E --> F[Authentication Service]
    E --> G[Route Analysis Service]
    E --> H[Fog Risk Assessment Service]
    E --> I[Stopping Location Service]

    F --> J[(AWS DynamoDB)]
    G --> K[External Routing API]
    H --> L[External Weather API]

    B --> M[Leaflet and OpenStreetMap]
    B --> N[Photon Geocoding API]
```

## Technology Overview

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Navigation | React Router |
| HTTP Client | Axios |
| Interactive Maps | Leaflet, OpenStreetMap |
| Geocoding | Photon |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Authentication | JSON Web Tokens |
| Database | AWS DynamoDB |
| API Infrastructure | AWS API Gateway |
| Frontend Hosting | AWS Amplify |
| Version Control | Git and GitHub |

---

## Project Structure

```text
fog-lens/
│
├── Backend/
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   └── landing/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Node.js 22.12+ or Node.js 24.x
- npm
- Git
- A modern web browser

For local backend development, access to the required AWS
resources and external API configuration is also necessary.

### 1. Clone the Repository

```bash
git clone https://github.com/jaiganesh0517/fog-lens.git
cd fog-lens
```

### 2. Frontend Setup

```bash
cd Frontend
npm ci
```

Create a `.env.local` file in the Frontend directory.

For a local backend:

```env
VITE_API_URL=http://localhost:5000/api
```

Alternatively, use the configured deployed FogLens API URL.

Start the frontend development server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### 3. Backend Setup

From the repository root:

```bash
cd Backend
npm install
```

Configure the backend environment variables according to the
backend configuration requirements.

The backend requires appropriate configuration for AWS
resources, authentication, and external API services.

Start the backend:

```bash
node server.js
```

The local backend is expected to run on:

```text
http://localhost:5000
```

Never commit private AWS credentials, JWT secrets, or external
API keys to the repository.

---

## API Overview

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Authenticate a user | No |
| POST | `/auth/logout` | Log out a user | Yes |
| POST | `/route/analyze` | Analyze a selected route | Yes |
| POST | `/fog/analyze` | Analyze fog-related risks | Yes |
| GET | `/shelter/nearby` | Discover nearby stopping locations | Yes |

Endpoints are relative to the configured API base URL.
The local development API uses the `/api` prefix.

### Example Route Analysis Request

```json
{
  "source": {
    "latitude": 26.8467,
    "longitude": 80.9462
  },
  "destination": {
    "latitude": 26.4499,
    "longitude": 80.3319
  }
}
```

Protected requests use the JWT authorization header:

```http
Authorization: Bearer <access-token>
Content-Type: application/json
```

The frontend automatically retrieves coordinates through
place-name search or interactive map selection. Users do
not need to manually enter latitude or longitude.

---

## How FogLens Works

1. Register or sign in to the application.
2. Open the navigation dashboard.
3. Search for source and destination locations.
4. Select locations from autocomplete suggestions or the map.
5. Click **Analyze Route**.
6. Review route distance, estimated duration, and fog risks.
7. Explore weather observations at sampled locations.
8. Search for potential nearby stopping facilities.

---

## Fog Risk Classification

| Risk Level | Indicator | Description |
|---|---|---|
| Low | 🟢 | Lower fog-related risk based on available observations |
| Medium | 🟡 | Elevated fog-related risk |
| High | 🔴 | Higher fog-related risk requiring additional caution |
| Unknown | ⚪ | Insufficient weather information for assessment |

These classifications are based on available sampled weather
observations and do not represent guaranteed road conditions.

---

## Testing and Production Build

Run frontend lint checks:

```bash
npm run lint
```

Generate the production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Functional Testing Areas

- User registration and login.
- Protected dashboard access.
- Place-name autocomplete.
- Route analysis.
- Interactive mapping.
- Fog risk visualization.
- Nearby stopping location discovery.
- Responsive layouts.
- Error handling.

---

## Deployment

### Frontend

The frontend is hosted using **AWS Amplify Hosting**.

Live application:

https://foglens-frontend.amplify.app/

### Backend

The backend uses AWS infrastructure, including:

- AWS API Gateway
- AWS DynamoDB

The frontend communicates with the backend through the
configured REST API endpoint.

---

## Security Considerations

- JWT-based authentication.
- Protected backend operations.
- Environment-based API configuration.
- Private credentials excluded from version control.
- Input validation and API error handling.

Sensitive credentials must remain on the backend and must
never be included in frontend environment variables.

---

## Current Limitations

- Risk assessments depend on available weather observations.
- Weather information may change after route analysis.
- Sampled locations do not represent continuous monitoring
  of the entire route.
- Stopping facility availability and accessibility are not
  independently guaranteed.
- Internet connectivity is required for external services.

## Future Enhancements

- Real-time weather alerts.
- Alternative route comparison.
- Route history and saved journeys.
- Predictive fog-risk assessment.
- Multilingual support.
- Progressive Web App support.
- Light and dark theme preferences.

---

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Commit using descriptive commit messages.
5. Submit a pull request.

---

## Disclaimer

FogLens is an informational travel advisory application.

It does not guarantee road safety, visibility conditions,
weather accuracy, or stopping facility availability.

Users should follow official weather advisories, local
traffic guidance, and actual road conditions.

---

## Acknowledgements

- Amazon Web Services
- OpenStreetMap contributors
- Leaflet
- Photon Geocoding
- React and the open-source developer community

---

## Team & Contributions

| Team Member | Role | Contributions |
|---|---|---|
| Jaiganesh | Frontend Developer(Team Leader) | UI, dashboard, API integration |
| Mayank Mishra | Backend Developer | REST APIs, authentication |
| Asmit Mishra | Backend Developer | REST APIs, authentication |
| Abhay Pal | Cloud Developer & Testing | AWS infrastructure and deployment |

<p align="center">
  <strong>FogLens — See Beyond the Fog.</strong>
  <br>
  Built for AWS Winter Hacks 2026
</p>
