/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: 'https://edbe.itsyash.space',
    NEXT_PUBLIC_PAYMENT_GATEWAY_URL: 'http://localhost:5001'
  }
}

module.exports = nextConfig 