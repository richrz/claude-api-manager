#!/usr/bin/env node

/**
 * Claude API Manager (cam)
 * A CLI tool to easily switch between multiple Claude API configurations.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { execSync } from 'child_process';
import readline from 'readline';

// Configuration constants
const CONFIG_DIR = join(homedir(), '.claude');
const SETTINGS_FILE = join(CONFIG_DIR, 'settings.json');

// API Provider configurations
const API_PROVIDERS = {
  kimi: {
    name: 'Kimi (Moonshot AI)',
    baseUrl: 'https://api.moonshot.ai/anthropic',
    models: {
      opus: 'kimi-k2-turbo-preview',
      sonnet: 'kimi-k2-turbo-preview',
      haiku: 'kimi-k2-turbo-preview'
    }
  },
  glm: {
    name: 'GLM (Z.AI)',
    baseUrl: 'https://api.z.ai/api/anthropic',
    models: {
      opus: 'GLM-4.6',
      sonnet: 'GLM-4.6',
      haiku: 'GLM-4.5-Air'
    }
  },
  minimax: {
    name: 'Minimax',
    baseUrl: 'https://api.minimax.io/anthropic',
    models: {
      opus: 'MiniMax-M2',
      sonnet: 'MiniMax-M2',
      haiku: 'MiniMax-M2'
    }
  },
  claude: {
    name: 'Claude (Anthropic)',
    baseUrl: 'https://api.anthropic.com',
    models: {
      opus: 'claude-3-opus-20240229',
      sonnet: 'claude-3-5-sonnet-20241022',
      haiku: 'claude-3-haiku-20240307'
    }
  }
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function log(message, type = 'info') {
  const colors = {
    info: '\x1b[36m',
    success: '\x1b[32m',
    warning: '\x1b[33m',
    error: '\x1b[31m',
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}${message}${colors.reset}`);
}

function loadSettings() {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (existsSync(SETTINGS_FILE)) {
    const settings = JSON.parse(readFileSync(SETTINGS_FILE, 'utf8'));
    settings.apiKeys = settings.apiKeys || {};
    return settings;
  }
  return { env: {}, apiKeys: {} };
}

function saveSettings(settings) {
  writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
  log('Settings saved successfully.', 'success');
}

async function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function configure() {
  const settings = loadSettings();
  for (const provider in API_PROVIDERS) {
    const apiKey = await prompt(`Enter API key for ${API_PROVIDERS[provider].name}: `);
    if (apiKey) {
      settings.apiKeys[provider] = apiKey;
    }
  }
  saveSettings(settings);
  rl.close();
}

function updateShellEnvironment(provider) {
  const settings = loadSettings();
  const providerConfig = API_PROVIDERS[provider];
  const apiKey = settings.apiKeys[provider];

  if (!apiKey) {
    log(`API key for ${providerConfig.name} is not configured.`, 'error');
    process.exit(1);
  }

  settings.env.ANTHROPIC_BASE_URL = providerConfig.baseUrl;
  settings.env.ANTHROPIC_AUTH_TOKEN = apiKey;
  settings.env.ANTHROPIC_MODEL = providerConfig.models.opus;
  settings.env.ANTHROPIC_SMALL_FAST_MODEL = providerConfig.models.haiku;
  settings.env.ANTHROPIC_DEFAULT_OPUS_MODEL = providerConfig.models.opus;
  settings.env.ANTHROPIC_DEFAULT_SONNET_MODEL = providerConfig.models.sonnet;
  settings.env.ANTHROPIC_DEFAULT_HAIKU_MODEL = providerConfig.models.haiku;

  saveSettings(settings);
  log(`Switched to ${providerConfig.name}.`, 'success');
}

function testConnection() {
  const settings = loadSettings();
  const { ANTHROPIC_BASE_URL, ANTHROPIC_AUTH_TOKEN } = settings.env;

  if (!ANTHROPIC_BASE_URL || !ANTHROPIC_AUTH_TOKEN) {
    log('API endpoint or key not configured.', 'error');
    return;
  }

  log('Testing connection...', 'info');
  try {
    const command = `curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: ${ANTHROPIC_AUTH_TOKEN}" -H "Content-Type: application/json" "${ANTHROPIC_BASE_URL}/v1/models"`;
    const result = execSync(command, { encoding: 'utf8', timeout: 10000 });
    const statusCode = parseInt(result.trim());

    if (statusCode === 200) {
      log('Connection successful!', 'success');
    } else {
      log(`Connection failed with status code: ${statusCode}`, 'warning');
    }
  } catch (error) {
    log(`Connection test error: ${error.message}`, 'error');
  }
}

function showStatus() {
  const settings = loadSettings();
  const currentUrl = settings.env.ANTHROPIC_BASE_URL;
  let currentProvider = 'Unknown';

  for (const provider in API_PROVIDERS) {
    if (API_PROVIDERS[provider].baseUrl === currentUrl) {
      currentProvider = API_PROVIDERS[provider].name;
      break;
    }
  }

  console.log('\n📋 Current Configuration');
  console.log('=====================================');
  console.log(`Provider: ${currentProvider}`);
  console.log(`Base URL: ${settings.env.ANTHROPIC_BASE_URL || 'Not configured'}`);
  console.log(`Model: ${settings.env.ANTHROPIC_MODEL || 'Not configured'}`);
  if (settings.env.ANTHROPIC_AUTH_TOKEN) {
    console.log(`API Key: ${settings.env.ANTHROPIC_AUTH_TOKEN.substring(0, 8)}...`);
  } else {
    console.log('API Key: Not configured');
  }
  console.log('');
}

function listProviders() {
  console.log('\n📡 Available API Providers:');
  console.log('=====================================');
  for (const provider in API_PROVIDERS) {
    console.log(`- ${provider}: ${API_PROVIDERS[provider].name}`);
  }
  console.log('');
}

async function handleCLI() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === 'configure') {
    await configure();
    return;
  }

  if (args.length === 0) {
    // Interactive mode
    // ... (to be implemented)
    listProviders();
    rl.close();
    return;
  }

  switch (command) {
    case 'switch':
      const provider = args[1];
      if (provider && API_PROVIDERS[provider]) {
        updateShellEnvironment(provider);
      } else {
        log('Invalid provider specified.', 'error');
        listProviders();
      }
      break;
    case 'test':
      testConnection();
      break;
    case 'status':
      showStatus();
      break;
    case 'list-providers':
      listProviders();
      break;
    default:
      console.log(`
Usage: cam [command]

Commands:
  switch <provider>     Switch to a different API provider.
  test                  Test the connection to the current API provider.
  status                View the current configuration.
  list-providers        List all available providers.
  configure             Set API keys for all providers.
`);
  }
  rl.close();
}

handleCLI();