const request = require('supertest');
const app = require('./server');

describe('Todo API Automated Test Suite', () => {

  // Test 1: Health Check endpoint (Positive)
  test('GET /api/health should return status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('status');
    expect(res.body.status).toBe('ok');
  });

  // Test 2: Validation check - creating a todo without text (Negative)
  test('POST /api/todos with empty body should return 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/text is required/i);
  });

  // Test 3: Invalid ObjectId check (Negative)
  test('GET /api/todos/invalid-id-123 should return 400 Invalid ID format', async () => {
    const res = await request(app).get('/api/todos/invalid-id-123');
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Invalid Todo ID format/i);
  });

  // Test 4: Non-existent route 404
  test('GET /api/unknown-endpoint should return 404 Route Not Found', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

});
