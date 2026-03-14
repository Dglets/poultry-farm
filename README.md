# Poultry Farm Manager

A farm management system built with Node.js, Express, and Amazon DynamoDB — hosted on AWS Amplify.

## Local Development

```bash
npm install
npm run dev
```

## Deploying to AWS Amplify

### 1. Create DynamoDB Tables
Deploy the CloudFormation stack to create all 4 tables:
```bash
aws cloudformation deploy \
  --template-file amplify/backend/dynamodb-tables.yml \
  --stack-name poultry-farm-tables \
  --region us-east-1
```

### 2. Deploy the Lambda Function
- Go to AWS Lambda → Create function
- Runtime: Node.js 20.x
- Upload `amplify/functions/api/` as a zip
- Set handler to `index.handler`
- Add IAM permission: `AmazonDynamoDBFullAccess`
- Add environment variables:
  - `TABLE_BATCHES` = `poultry-batches`
  - `TABLE_RECORDS` = `poultry-records`
  - `TABLE_EXPENSES` = `poultry-expenses`
  - `TABLE_SALES` = `poultry-sales`

### 3. Create API Gateway
- Create a REST API in API Gateway
- Add a proxy resource `/{proxy+}` pointing to your Lambda
- Deploy to a stage (e.g. `prod`)
- Copy the Invoke URL (e.g. `https://abc123.execute-api.us-east-1.amazonaws.com/prod`)

### 4. Update Frontend Config
Edit `frontend/config.js`:
```js
window.API_BASE = 'https://abc123.execute-api.us-east-1.amazonaws.com/prod';
```

### 5. Connect to Amplify Hosting
- Go to AWS Amplify Console → New App → Host web app
- Connect your GitHub repo (`Dglets/poultry-farm`)
- Amplify will use `amplify.yml` to build and deploy the frontend automatically

### Deploying future changes
```bash
git add .
git commit -m "your change description"
git push
```
Amplify auto-deploys on every push to `main`.
