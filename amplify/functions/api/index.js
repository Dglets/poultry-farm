const express = require('express');
const serverless = require('serverless-http');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');

const app = express();
app.use(express.json());

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const db = DynamoDBDocumentClient.from(client);

app.use((req, res, next) => { req.db = db; next(); });

app.use('/api/batches',   require('./routes/batches'));
app.use('/api/records',   require('./routes/records'));
app.use('/api/expenses',  require('./routes/expenses'));
app.use('/api/sales',     require('./routes/sales'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/reports',   require('./routes/reports'));

module.exports.handler = serverless(app);
