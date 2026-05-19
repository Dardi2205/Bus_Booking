# Zhitia Turist

A full-stack tour booking marketplace built with Next.js 14, Prisma, NextAuth, and Stripe.

## Quick Start

### 1. Install & Configure

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL and NEXTAUTH_SECRET
```

### 2. Set up Database

```bash
npx prisma db push    # Create tables
npm run seed          # Load sample data and create test credentials
```

> Seeded users:
> - Admin: admin@zhitiaturist.com / admin123
> - Customer: customer@zhitiaturist.com / customer123

### 3. Run

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
