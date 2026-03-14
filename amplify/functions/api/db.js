const {
  PutCommand, GetCommand, DeleteCommand,
  ScanCommand, QueryCommand, UpdateCommand
} = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const now = () => new Date().toISOString();
const id  = () => uuidv4();

// Table names (set via env or defaults)
const TABLES = {
  batches: process.env.TABLE_BATCHES   || 'poultry-batches',
  records: process.env.TABLE_RECORDS   || 'poultry-records',
  expenses: process.env.TABLE_EXPENSES || 'poultry-expenses',
  sales:   process.env.TABLE_SALES     || 'poultry-sales',
};

async function put(db, table, item) {
  await db.send(new PutCommand({ TableName: table, Item: item }));
  return item;
}

async function get(db, table, key) {
  const r = await db.send(new GetCommand({ TableName: table, Key: key }));
  return r.Item;
}

async function remove(db, table, key) {
  await db.send(new DeleteCommand({ TableName: table, Key: key }));
}

async function scan(db, table, filter) {
  const params = { TableName: table, ...filter };
  const r = await db.send(new ScanCommand(params));
  return r.Items || [];
}

async function query(db, table, params) {
  const r = await db.send(new QueryCommand({ TableName: table, ...params }));
  return r.Items || [];
}

async function update(db, table, key, expression, values, names) {
  await db.send(new UpdateCommand({
    TableName: table,
    Key: key,
    UpdateExpression: expression,
    ExpressionAttributeValues: values,
    ...(names && { ExpressionAttributeNames: names })
  }));
}

module.exports = { TABLES, now, id, put, get, remove, scan, query, update };
