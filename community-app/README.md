# Community Web App 🌍

A professional full-stack community platform for local professional networking with map-based discovery, real-time chat, marketplace, events, and group management.

## 🎯 Features

### Core Features
- **Interactive World Map** - Discover professionals and services with location-based filtering by profession/skills
- **User Profiles** - Complete profiles with profession, skills, location, and bio
- **Real-time Chat System** - 1-on-1 messaging and group conversations with Socket.IO
- **Marketplace** - Buy/sell products and offer/request services
- **Event Calendar** - Create, discover, and RSVP to community events
- **Voting/Polls** - Create polls and participate in community decision-making
- **Groups** - Create and join interest-based community groups

### Technical Highlights
- Modern, responsive UI (mobile-friendly)
- Real-time updates via WebSocket
- Secure authentication (JWT)
- Interactive map with Leaflet
- Professional-grade architecture
- Docker-ready deployment

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first styling
- **Leaflet** - Interactive maps
- **Socket.IO Client** - Real-time communication
- **Zustand** - State management
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Relational database
- **Socket.IO** - Real-time engine
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### DevOps
- **Docker & Docker Compose** - Containerization
- **PostgreSQL 15** - Database

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Docker** and Docker Compose (recommended)
- **PostgreSQL** 15+ (if not using Docker)
- **Git**

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd community-app
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and set secure values for DB_PASSWORD and JWT_SECRET
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Run database migrations**
   ```bash
   docker-compose exec backend npm run migrate
   ```

5. **Seed demo data (optional)**
   ```bash
   docker-compose exec backend npm run seed
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Database: localhost:5432

### Option 2: Manual Setup

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run migrations**
   ```bash
   npm run migrate
   ```

5. **Seed demo data (optional)**
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.local.example .env.local
   # Verify API and Socket URLs
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔐 Demo Account

After seeding the database, you can login with:

- **Email:** john@example.com
- **Password:** demo123

## 📁 Project Structure

```
community-app/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── database/       # Database schema & migrations
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── socket/         # Socket.IO handlers
│   │   └── server.js       # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/               # Next.js Frontend
│   ├── app/               # App Router pages
│   │   ├── dashboard/     # Main dashboard
│   │   ├── map/           # Interactive map
│   │   ├── groups/        # Groups management
│   │   ├── events/        # Events calendar
│   │   ├── marketplace/   # Marketplace
│   │   ├── messages/      # Chat system
│   │   └── ...
│   ├── components/        # React components
│   ├── lib/              # Utilities & API client
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml     # Docker orchestration
├── .env.example          # Environment template
└── README.md            # This file
```

## 🗄️ Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User profiles with location data
- **groups** - Community groups
- **group_members** - Group membership
- **events** - Community events
- **event_rsvps** - Event attendance
- **marketplace_items** - Products and services
- **polls** - Voting polls
- **poll_options** - Poll choices
- **poll_votes** - User votes
- **conversations** - Chat conversations
- **messages** - Chat messages
- **connections** - User connections/friendships
- **notifications** - User notifications

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List users (with filters)
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/meta/professions` - List professions

### Groups
- `GET /api/groups` - List groups
- `POST /api/groups` - Create group
- `GET /api/groups/:id` - Get group details
- `POST /api/groups/:id/join` - Join group
- `POST /api/groups/:id/leave` - Leave group

### Events
- `GET /api/events` - List events
- `POST /api/events` - Create event
- `GET /api/events/:id` - Get event details
- `POST /api/events/:id/rsvp` - RSVP to event

### Marketplace
- `GET /api/marketplace` - List items
- `POST /api/marketplace` - Create listing
- `GET /api/marketplace/:id` - Get item details
- `PUT /api/marketplace/:id` - Update listing
- `DELETE /api/marketplace/:id` - Delete listing

### Polls
- `GET /api/polls` - List polls
- `POST /api/polls` - Create poll
- `GET /api/polls/:id` - Get poll details
- `POST /api/polls/:id/vote` - Vote on poll

### Messages
- `GET /api/messages/conversations` - List conversations
- `POST /api/messages/conversations/direct` - Create direct message
- `GET /api/messages/conversations/:id/messages` - Get messages
- `POST /api/messages/conversations/:id/messages` - Send message

## 🔄 Real-time Events (Socket.IO)

The application uses Socket.IO for real-time features:

- New messages in conversations
- Typing indicators
- User online/offline status
- Message read receipts

## 🎨 UI/UX Features

- Responsive design (mobile, tablet, desktop)
- Interactive map with custom markers
- Real-time chat with scroll-to-bottom
- Toast notifications
- Loading states
- Error handling
- Professional color scheme

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting
- CORS configuration
- Input validation
- SQL injection prevention
- Helmet.js security headers

## 🚢 Deployment

### Docker Production Build

1. **Update environment variables**
   ```bash
   # Set NODE_ENV=production in .env
   # Use strong passwords and secrets
   ```

2. **Build production images**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```

3. **Start services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Manual Deployment

#### Backend
```bash
cd backend
npm install --production
npm run migrate
npm start
```

#### Frontend
```bash
cd frontend
npm install
npm run build
npm start
```

## 🧪 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Next.js fast refresh
```

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
DB_HOST=postgres
DB_PORT=5432
DB_NAME=community_app
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🐛 Troubleshooting

### Docker Issues
- **Port conflicts**: Change ports in docker-compose.yml
- **Database not ready**: Wait for health check, or restart backend service

### Connection Issues
- **CORS errors**: Check CORS_ORIGIN in backend .env
- **Socket not connecting**: Verify NEXT_PUBLIC_SOCKET_URL

### Database Issues
- **Migration fails**: Check database credentials
- **Connection refused**: Ensure PostgreSQL is running

## 📚 Future Enhancements

- [ ] File uploads for avatars and images
- [ ] Email notifications
- [ ] Advanced search and filters
- [ ] User recommendations
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Video calls
- [ ] Payment integration for marketplace

## 👥 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Leaflet for map functionality
- Socket.IO for real-time features
- Next.js team for the excellent framework
- PostgreSQL community

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review the troubleshooting section

---

**Built with ❤️ for community building**
