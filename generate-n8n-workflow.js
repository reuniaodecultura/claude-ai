#!/usr/bin/env node
// Helper script: reads src/dashboard.html and generates n8n-workflow.json
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'src', 'dashboard.html'), 'utf8');

const workflow = {
  name: "Reunião de Cultura - Dashboard",
  nodes: [
    {
      parameters: {
        httpMethod: "GET",
        path: "dashboard",
        responseMode: "responseNode",
        options: {}
      },
      id: "a1b2c3d4-1111-4000-8000-000000000001",
      name: "Webhook",
      type: "n8n-nodes-base.webhook",
      typeVersion: 2,
      position: [250, 300],
      webhookId: "dashboard-webhook-id"
    },
    {
      parameters: {
        jsCode: "return [{ json: { html: " + JSON.stringify(html) + " } }];"
      },
      id: "a1b2c3d4-2222-4000-8000-000000000002",
      name: "Generate HTML",
      type: "n8n-nodes-base.code",
      typeVersion: 2,
      position: [480, 300]
    },
    {
      parameters: {
        respondWith: "text",
        responseBody: "={{ $json.html }}",
        options: {
          responseHeaders: {
            entries: [
              {
                name: "Content-Type",
                value: "text/html; charset=utf-8"
              }
            ]
          }
        }
      },
      id: "a1b2c3d4-3333-4000-8000-000000000003",
      name: "Respond to Webhook",
      type: "n8n-nodes-base.respondToWebhook",
      typeVersion: 1.1,
      position: [710, 300]
    }
  ],
  connections: {
    Webhook: {
      main: [
        [
          {
            node: "Generate HTML",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Generate HTML": {
      main: [
        [
          {
            node: "Respond to Webhook",
            type: "main",
            index: 0
          }
        ]
      ]
    }
  },
  active: false,
  settings: {
    executionOrder: "v1"
  },
  versionId: "1",
  meta: {
    instanceId: "reuniao-de-cultura-dashboard"
  },
  tags: []
};

fs.writeFileSync(
  path.join(__dirname, 'n8n-workflow.json'),
  JSON.stringify(workflow, null, 2),
  'utf8'
);

console.log('n8n-workflow.json generated successfully (' + Math.round(fs.statSync(path.join(__dirname, 'n8n-workflow.json')).size / 1024) + ' KB)');
