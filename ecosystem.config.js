module.exports = {
  apps: [{
    name: 'ecotrack-backend',
    script: 'server.js',
    instances: 'max',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      DB_HOST: '86.75.61.19', 
      DB_USER: 'root',
      DB_PASSWORD: 'baldi1212',
      DB_NAME: 'ecotrack_wordpress',
      DB_PORT: 3306,
      REDIS_HOST: 'localhost',
      REDIS_PORT: 6379,
      JWT_SECRET: 'your_jwt_secret_key'
    }
  }]
};