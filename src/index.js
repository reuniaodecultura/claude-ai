#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

const startServer = (scriptPath, name) => {
  const child = spawn('node', [scriptPath], {
    stdio: 'inherit',
    cwd: path.dirname(scriptPath),
  });

  child.on('error', (err) => {
    console.error(`Error starting ${name}:`, err);
  });

  child.on('exit', (code) => {
    console.log(`${name} exited with code ${code}`);
  });

  return child;
};

const httpServer = startServer(path.join(__dirname, 'http-server.js'), 'HTTP Server');
const mcpServer = startServer(path.join(__dirname, 'mcp-server.js'), 'MCP Server');

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down all servers');
  httpServer.kill('SIGTERM');
  mcpServer.kill('SIGTERM');
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down all servers');
  httpServer.kill('SIGINT');
  mcpServer.kill('SIGINT');
});
