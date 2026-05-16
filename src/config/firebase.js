const admin = require('firebase-admin');
const env = require('./env');
const logger = require('../utils/logger');

const hasFirebaseConfig = env.firebase.projectId && env.firebase.clientEmail && env.firebase.privateKey;

if (!admin.apps.length && hasFirebaseConfig) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey,
    }),
  });
  logger.info('Firebase Admin initialized');
}

module.exports = admin;
