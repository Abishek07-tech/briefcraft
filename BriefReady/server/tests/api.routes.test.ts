import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app';

describe('Backend API Validation & Error Handling', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('GET /api/projects/:id rejects invalid ObjectId with 400', async () => {
    const res = await request(app).get('/api/projects/not-a-valid-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INVALID_PARAMS');
  });

  it('POST /api/analysis rejects empty originalText with 400', async () => {
    const res = await request(app)
      .post('/api/analysis')
      .send({ originalText: '   ' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  it('PATCH /api/projects/:id/brief rejects protected fields like originalText', async () => {
    const validId = '507f1f77bcf86cd799439011';
    const res = await request(app)
      .patch(`/api/projects/${validId}/brief`)
      .send({ content: 'Updated brief', originalText: 'Hacked' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /api/client/public/:token rejects short/invalid token with 400', async () => {
    const res = await request(app).get('/api/client/public/short');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('Unknown route returns 404 ROUTE_NOT_FOUND', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'ROUTE_NOT_FOUND');
  });
});

