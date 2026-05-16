const swaggerJsdoc = require('swagger-jsdoc');
const env = require('../config/env');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Telemedicine API',
      version: '1.0.0',
      description: 'REST API for authentication, doctors, patients, appointments, chat, notifications, and admin operations.',
    },
    servers: [{ url: `http://localhost:${env.port}${env.apiPrefix}` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['doctor', 'patient'] },
            specialization: { type: 'string' },
            licenseNumber: { type: 'string' },
            consultationFee: { type: 'number' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/health': {
        get: {
          security: [],
          tags: ['System'],
          summary: 'Health check',
          responses: { 200: { description: 'API is healthy' } },
        },
      },
      '/auth/register': {
        post: {
          security: [],
          tags: ['Auth'],
          summary: 'Register patient or doctor',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
          },
          responses: { 201: { description: 'Registered' }, 409: { description: 'Email exists' } },
        },
      },
      '/auth/login': {
        post: {
          security: [],
          tags: ['Auth'],
          summary: 'Login',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
          },
          responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } },
        },
      },
      '/auth/refresh-token': {
        post: {
          security: [],
          tags: ['Auth'],
          summary: 'Rotate refresh token',
          responses: { 200: { description: 'New token pair' } },
        },
      },
      '/doctors': {
        get: {
          security: [],
          tags: ['Doctors'],
          summary: 'List/search doctors',
          parameters: [
            { in: 'query', name: 'search', schema: { type: 'string' } },
            { in: 'query', name: 'specialization', schema: { type: 'string' } },
            { in: 'query', name: 'page', schema: { type: 'integer' } },
            { in: 'query', name: 'limit', schema: { type: 'integer' } },
          ],
          responses: { 200: { description: 'Doctor list' } },
        },
      },
      '/appointments': {
        get: { tags: ['Appointments'], summary: 'List appointments', responses: { 200: { description: 'Appointment list' } } },
        post: { tags: ['Appointments'], summary: 'Create appointment', responses: { 201: { description: 'Appointment created' } } },
      },
      '/chat/conversations': {
        get: { tags: ['Chat'], summary: 'List conversations', responses: { 200: { description: 'Conversation list' } } },
      },
      '/notifications': {
        get: { tags: ['Notifications'], summary: 'List notifications', responses: { 200: { description: 'Notification list' } } },
      },
      '/admin/dashboard': {
        get: { tags: ['Admin'], summary: 'Dashboard counters', responses: { 200: { description: 'Counters' } } },
      },
    },
  },
  apis: [],
});

module.exports = swaggerSpec;
