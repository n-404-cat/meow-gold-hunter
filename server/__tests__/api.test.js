const request = require('supertest');
const app = require('../app');

describe('Health Check', () => {
  test('GET /health should return 200', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('message', 'Coin Game Server is running');
  });
});

describe('Auth Routes', () => {
  test('POST /api/auth/login with missing code should return 400', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty('error', 'Code is required');
  });
});

describe('User Routes', () => {
  test('GET /api/user/leaderboard without auth should return 200', async () => {
    const response = await request(app)
      .get('/api/user/leaderboard')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });
});