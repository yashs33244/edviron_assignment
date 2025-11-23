# Edviron School Fee Management System

A comprehensive system for schools to manage fee collections, payments, and financial analytics.

<p align="center">
  <img src="docs/assets/Desktop_view.png" alt="Edviron Mobile View" width="600"/>
</p>


<p align="center">
  <img src="docs/assets/Dashboard.png" alt="Edviron Mobile View" width="600"/>
</p>


## Mobile View

<p align="center">
  <img src="docs/assets/mobile_view.png" alt="Edviron Mobile View" width="300"/>
</p>


[Watch Demo Video](https://drive.google.com/file/d/1YIGTznCTZk4CVkcLRADq8sK1DrNag82w/view?usp=sharing)

## Project Overview

Edviron is a full-stack application designed to simplify school fee management with a beautiful user interface and robust backend. The system helps educational institutions collect, track, and manage payments efficiently with advanced analytics and automation.

### Key Features

- **Mock Payment Gateway**: Built-in payment gateway for testing with OTP verification
- **Real-time Analytics**: Comprehensive dashboards with financial insights
- **Fee Structure Management**: Complex fee structures with components, discounts, and scholarships
- **Parent Portal**: Simple interface for parents to view and make payments
- **Webhook Integration**: Automatic payment status updates via webhooks
- **Instant Reconciliation**: Automatic payment processing with digital receipts

## Repository Structure

The repository is organized into three main services:

- [**Frontend**](./fe/README.md): Next.js application with a modern UI
- [**Backend**](./backend/README.md): Node.js/Express API with MongoDB database
- [**Payment Gateway**](./payment-gateway/README.md): Mock payment gateway service for testing (TypeScript + Bun.js)

## Tech Stack

### Frontend
- Next.js
- Tailwind CSS
- Motion for animations
- Lucide Icons

### Backend
- Node.js with Bun runtime
- Express.js
- MongoDB with Prisma ORM
- JWT authentication

### Payment Gateway
- Bun.js runtime
- Express.js
- TypeScript
- Mock OTP-based payment verification

## Quick Start

### Prerequisites
- Node.js 18.x or later
- Bun runtime (for backend)
- MongoDB connection

### Frontend Setup
```bash
cd fe
npm install
npm run dev
```
Frontend will be available at http://localhost:3000

### Backend Setup
```bash
cd backend
bun install
bunx prisma generate
bun dev
```
API will be available at http://localhost:4000

### Payment Gateway Setup
```bash
cd payment-gateway
bun install
bun dev
```
Payment Gateway will be available at http://localhost:5001

### Docker Compose (All Services)
```bash
docker-compose up -d
```

This will start all three services:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Payment Gateway: http://localhost:5001

## Environment Setup

Create appropriate `.env` files in all three service directories. See the respective READMEs for details.

For detailed setup instructions and testing the payment gateway, see [Payment Gateway Setup Guide](./PAYMENT_GATEWAY_SETUP.md).

## Deployment

The system is designed for easy deployment with Docker. See the detailed deployment instructions in each project's README.

## Screenshots


## Contributing

Contributions are welcome! Please check out our [contributing guidelines](CONTRIBUTING.md).


## Acknowledgements

- [Edviron Team](https://edviron.itsyash.space)
- All the open source libraries and frameworks used in this project 