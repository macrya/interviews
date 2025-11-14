# AI Interview Coach

A comprehensive AI-powered interview coaching platform that helps candidates practice technical interviews with intelligent feedback and performance analytics. Built with React, Node.js, Express, MongoDB, and OpenAI GPT-4.

## Features

### Core Features

#### 1. Technical Question Generator
- AI-powered question generation using GPT-4
- Customizable by:
  - Interview type (technical, behavioral, system design, coding, mixed)
  - Difficulty level (easy, medium, hard)
  - Target role
  - Category
- Pre-generated question library
- Custom question creation (Premium feature)

#### 2. Mock Interview Sessions
- Real-time interview simulation
- AI-powered answer evaluation
- Instant feedback on each question
- Performance scoring (0-100 scale)
- Time tracking per question
- Overall interview summary with:
  - Key strengths
  - Areas for improvement
  - Specific recommendations

#### 3. Performance Analytics
- Comprehensive dashboard with:
  - Total interviews completed
  - Average score across all interviews
  - Improvement rate tracking
  - Performance by interview type
  - Performance by difficulty level
- Trend analysis over time
- Question-level analytics
- Identification of top strengths and weaknesses

#### 4. User Roles

**Candidates:**
- Practice interviews unlimited times (Premium)
- Track performance over time
- Review detailed feedback
- Customize interview parameters

**Recruiters:**
- View candidate performance
- Access candidate interview history
- Review AI-generated summaries
- Manage custom question banks
- Generate custom interviews for candidates

### Monetization

#### Subscription Tiers

**Free Plan:**
- 5 interviews per month
- Basic question library
- Performance tracking
- AI-powered feedback

**Premium Plan ($29.99/month):**
- Unlimited interviews
- Advanced question library
- Detailed analytics
- Priority AI evaluation
- Custom question creation
- Interview recording
- Resume analysis

**Enterprise Plan ($99.99/month):**
- Everything in Premium
- Recruiter dashboard
- Candidate management
- Custom question banks
- Team analytics
- API access
- Dedicated support

## Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **AI:** OpenAI GPT-4 API
- **Payments:** Stripe (integration ready)

### Frontend
- **Framework:** React 18
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Charts:** Recharts
- **Icons:** Lucide React
- **Styling:** Custom CSS with responsive design

## Project Structure

```
ai-interview-coach/
├── server/
│   ├── index.js                 # Express server setup
│   ├── models/
│   │   ├── User.js             # User model (candidates & recruiters)
│   │   ├── Interview.js        # Interview session model
│   │   └── Question.js         # Question model
│   ├── routes/
│   │   ├── auth.js             # Authentication routes
│   │   ├── questions.js        # Question generation & management
│   │   ├── interviews.js       # Interview session management
│   │   ├── analytics.js        # Performance analytics
│   │   └── premium.js          # Premium features & subscriptions
│   └── middleware/
│       └── auth.js             # JWT authentication middleware
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   └── Navbar.js       # Navigation component
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   ├── NewInterview.js
│       │   ├── Interview.js
│       │   ├── InterviewResults.js
│       │   ├── Analytics.js
│       │   ├── Premium.js
│       │   └── RecruiterDashboard.js
│       ├── App.js
│       ├── index.js
│       └── index.css
├── package.json
├── .env.example
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- OpenAI API key
- Stripe account (for payments, optional)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-interview-coach
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-interview-coach
   JWT_SECRET=your-secret-key
   OPENAI_API_KEY=your-openai-api-key
   STRIPE_SECRET_KEY=your-stripe-secret-key (optional)
   CLIENT_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Run the application**

   Development mode (runs both frontend and backend):
   ```bash
   npm run dev
   ```

   Or run separately:
   ```bash
   # Backend only
   npm run server

   # Frontend only (in another terminal)
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Documentation

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "candidate"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Questions

#### Generate Questions
```http
POST /api/questions/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "technical",
  "difficulty": "medium",
  "targetRole": "Software Engineer",
  "count": 5
}
```

#### Get Questions
```http
GET /api/questions?type=technical&difficulty=medium&limit=10
Authorization: Bearer <token>
```

### Interviews

#### Start Interview
```http
POST /api/interviews/start
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Practice Interview",
  "type": "technical",
  "difficulty": "medium",
  "targetRole": "Software Engineer",
  "questionCount": 5
}
```

#### Submit Answer
```http
POST /api/interviews/:interviewId/answer
Authorization: Bearer <token>
Content-Type: application/json

{
  "questionId": "question-id",
  "answer": "My answer...",
  "timeSpent": 120
}
```

#### Complete Interview
```http
POST /api/interviews/:interviewId/complete
Authorization: Bearer <token>
Content-Type: application/json

{
  "duration": 1800
}
```

### Analytics

#### Get Dashboard
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

#### Get Trends
```http
GET /api/analytics/trends?period=30d
Authorization: Bearer <token>
```

### Premium

#### Get Plans
```http
GET /api/premium/plans
```

#### Create Checkout Session
```http
POST /api/premium/checkout
Authorization: Bearer <token>
Content-Type: application/json

{
  "planId": "premium"
}
```

#### Recruiter - Get Candidates
```http
GET /api/premium/recruiter/candidates
Authorization: Bearer <token>
```

## Usage Guide

### For Candidates

1. **Register/Login**: Create an account or login
2. **Start Interview**: Click "Start New Interview" and configure your interview
3. **Answer Questions**: Respond to each question thoughtfully
4. **Get Feedback**: Receive instant AI-powered feedback on each answer
5. **Review Results**: See your overall score and detailed breakdown
6. **Track Progress**: View analytics to identify strengths and weaknesses

### For Recruiters

1. **Register as Recruiter**: Create an account with recruiter role
2. **View Candidates**: Access the recruiter dashboard
3. **Review Performance**: See candidate interview history and scores
4. **Create Custom Questions**: Build custom question banks (Premium)
5. **Generate Custom Interviews**: Create tailored interviews for candidates

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

### Code Structure Guidelines

- **Models**: Define database schemas and business logic
- **Routes**: Handle HTTP requests and responses
- **Middleware**: Authentication, validation, error handling
- **Components**: Reusable React UI components
- **Pages**: Full page React components with routing

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected API routes
- Role-based access control
- Input validation
- SQL injection prevention through Mongoose
- XSS protection

## Future Enhancements

- [ ] Video interview recording and playback
- [ ] Speech-to-text for verbal responses
- [ ] Resume parsing and analysis
- [ ] Calendar integration for scheduled interviews
- [ ] Peer-to-peer mock interviews
- [ ] Interview preparation courses
- [ ] Mobile application
- [ ] Integration with job boards
- [ ] Company-specific interview preparation
- [ ] Interview coaching sessions with human experts

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, please email support@aiinterviewcoach.com or open an issue in the repository.

## Acknowledgments

- OpenAI for GPT-4 API
- MongoDB for database
- React team for the amazing framework
- All contributors and users

---

Built with ❤️ for helping people succeed in their interviews
