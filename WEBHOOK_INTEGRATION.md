# n8n Webhook Integration Documentation

## Overview

This document describes the HTTP webhook endpoints that allow n8n to communicate bidirectionally with the MCP (Model Context Protocol) server for user validation services.

## Architecture

The system consists of two parallel servers:

1. **HTTP Server** (Port 3000): Exposes REST webhook endpoints for n8n integration
2. **MCP Server**: Provides validation tools via the Model Context Protocol

Both servers run in the same Node.js process and use a shared event emitter for internal communication.

## Getting Started

### Installation

```bash
npm install
```

### Running the Servers

**Start both HTTP and MCP servers:**
```bash
npm start
```

**Start only the HTTP server:**
```bash
npm run start:http
```

**Start only the MCP server:**
```bash
npm run start:mcp
```

### Configuration

Set up environment variables by creating a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=production
PORT=3000
API_KEY=your-secure-api-key-here
WEBHOOK_SECRET=your-webhook-secret-here
N8N_WEBHOOK_URL=https://n8n.example.com
CORS_ORIGINS=https://n8n.example.com,https://app.example.com
LOG_LEVEL=info
```

## API Endpoints

### 1. Health Check

Check the server status.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-06-05T19:57:28.534Z",
  "environment": "production"
}
```

### 2. Validation Webhook

Execute validation operations.

**Endpoint:** `POST /webhook/validate`

**Headers:**
```
Authorization: Bearer <API_KEY>
Content-Type: application/json
```

**Request Body:**
```json
{
  "action": "validate_user_registration",
  "payload": {
    "username": "johndoe",
    "email": "john@example.com",
    "password": "Secure@Pass123"
  },
  "callbackUrl": "https://n8n.example.com/webhook/callback"
}
```

**Response:**
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "success",
  "result": {
    "isValid": true,
    "errors": {}
  },
  "timestamp": "2026-06-05T19:57:30.891Z"
}
```

## Supported Validation Actions

### 1. validate_email

Validates email address format (RFC 5322 simplified).

**Payload:** Email address as string

**Example:**
```bash
curl -X POST http://localhost:3000/webhook/validate \
  -H "Authorization: Bearer test-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "validate_email",
    "payload": "test@example.com"
  }'
```

### 2. validate_password_strength

Checks password strength against security requirements:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- At least one special character

**Payload:** Password as string

### 3. validate_username

Validates username format:
- 3-30 characters
- Starts with a letter
- Contains only alphanumeric characters, underscores, or hyphens

**Payload:** Username as string

### 4. validate_user_registration

Validates complete user registration data:
- Username validation
- Email validation
- Password strength validation

**Payload:** Object with username, email, password

### 5. sanitize_input

Sanitizes user input to prevent XSS attacks by encoding HTML entities.

**Payload:** String to sanitize

### 6. check_common_password

Checks if a password is in a list of commonly compromised passwords.

**Payload:** Password as string

### 7. normalize_email

Normalizes email address (trim whitespace and convert to lowercase).

**Payload:** Email address as string

## Error Handling

### Missing API Key
```json
{
  "status": "error",
  "message": "Missing or invalid authorization header",
  "timestamp": "..."
}
```

### Invalid API Key
```json
{
  "status": "error",
  "message": "Invalid API key",
  "timestamp": "..."
}
```

### Invalid Action
```json
{
  "requestId": "...",
  "status": "error",
  "message": "Invalid action: unknown_action. Supported actions: validate_email, ...",
  "timestamp": "..."
}
```

## n8n Workflow Example

Here's an example of how to use these webhooks in an n8n workflow:

### Step 1: HTTP Request to Validate Email

```
HTTP Request node
- Method: POST
- URL: https://your-server.com/webhook/validate
- Headers: 
  - Authorization: Bearer YOUR_API_KEY
  - Content-Type: application/json
- Body: {
    "action": "validate_email",
    "payload": "{{ $json.email }}"
  }
```

### Step 2: Check Response

```
Switch/If node
- Condition: data.status === 'success' && data.result === true
- If true: Continue with registration
- If false: Return error
```

### Step 3: Validate User Registration

```
HTTP Request node
- Method: POST
- URL: https://your-server.com/webhook/validate
- Headers:
  - Authorization: Bearer YOUR_API_KEY
  - Content-Type: application/json
- Body: {
    "action": "validate_user_registration",
    "payload": {
      "username": "{{ $json.username }}",
      "email": "{{ $json.email }}",
      "password": "{{ $json.password }}"
    }
  }
```

## Security Considerations

1. **API Key**: Always use a strong, unique API key in production
2. **HTTPS**: Always use HTTPS in production
3. **Environment Variables**: Keep sensitive data in environment variables, not in code
4. **CORS**: Configure allowed origins in the environment
5. **Input Validation**: The server validates all inputs before processing
6. **XSS Protection**: Use the `sanitize_input` action to prevent XSS attacks

## Testing

Run the test suite:

```bash
npm test
```

## Production Deployment

For production use:

1. Set `NODE_ENV=production` in environment
2. Use a strong, randomly generated API key
3. Configure SSL/TLS certificates
4. Set up proper logging and monitoring
5. Use a process manager (e.g., PM2, systemd)
6. Configure rate limiting (future enhancement)
7. Set up health check monitoring

## Support

For issues or feature requests, please create an issue in the repository or contact the development team.
