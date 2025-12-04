# Football Online Manager API

A Nest.js-based backend API for a football (soccer) team management system with transfer market functionality.

## Features

- **User Authentication**: Combined registration/login flow using email and password
- **Team Management**: Automatic team creation with 20 players (3 GK, 6 DEF, 6 MID, 5 ATT)
- **Transfer Market**: Buy/sell players with filtering and 95% price rule
- **Background Processing**: Team creation handled asynchronously
- **API Documentation**: Swagger/OpenAPI documentation

## Technical Stack

- **Backend**: Nest.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication
- **Background Jobs**: Bull queue with Redis
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Redis (for background job processing)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/husseinhegazy-dm/football-online-manager.git
cd football-manager
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/football-manager

# JWT
JWT_SECRET=b1c3e98f4c6d2f9a7e1b4d26c8f0a39dd4e5f7a1b2c9d8e7f1a6c3b49d7e2c5a #Change this in production
JWT_EXPIRES_IN=7d

# Redis (for background jobs)
REDIS_HOST=localhost
REDIS_PORT=6379

# Server
PORT=3000
```

4. Start MongoDB and Redis services

5. Run the application:
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## API Documentation

Once the application is running, you can access the Swagger documentation at:
```
http://localhost:3000/api
```

## API Endpoints

### Authentication
- `POST /auth/login` - Register/login user (combined flow)
- `GET /auth/profile` - Get user profile

### Teams
- `PATCH /teams/name` - Update team's name
- `GET /teams/my-team` - Get user's team
- `GET /teams/my-players` - Get user's team players

### Transfer Market
- `GET /transfers/market` - Get transfer listed players
- `GET /transfers/players/:id` - Get player details
- `POST /transfers/players/:id/list` - List player for transfer
- `POST /transfers/players/:id/unlist` - Remove player from transfer list
- `POST /transfers/players/:id/buy` - Buy player from transfer market

## Team Creation Process

When a user registers/logs in for the first time:
1. User can create a team with a custom name
2. Team is created with $5,000,000 budget
3. Background job generates 20 players:
   - 3 Goalkeepers
   - 6 Defenders
   - 6 Midfielders
   - 5 Attackers
4. Player values are randomly generated based on position
5. Team status changes from "creating" to "active" when complete

## Transfer Market Rules

- Players can be listed for transfer at any price
- Buying price is 95% of the asking price
- Teams must maintain 15-25 players at all times
- Users can only buy/sell players from their own team
- Transfer fees are deducted from buyer's budget and added to seller's budget

## Development

### Running Tests
```bash
npm run test
npm run test:e2e
npm run test:cov
```

### Code Quality
```bash
npm run lint
npm run format
```

## Time Report

| Section | Time Spent | Description |
|---------|------------|-------------|
| Project Setup | 30 min | Nest.js initialization, dependency installation, Git setup |
| Database Schema Design | 90 min | User, Team, Player, Transfer schemas with relationships |
| Authentication System | 60 min | JWT auth, combined login/register flow, guards |
| Team Creation Logic | 60 min | Player generation, background job processing |
| Transfer Market | 120 min | Buy/sell logic, price calculations, team constraints |
| API Documentation | 30 min | Swagger setup, DTOs, endpoint documentation |
| Testing & Debugging | 60 min | Type fixes, dependency resolution, basic testing |
| Documentation | 30 min | README creation, setup instructions, time tracking |

**Total Time: 8 hours**

## License

This project is created for demonstration purposes.

## Support

For issues or questions, please create an issue in the repository.