
```javascript
const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic();

// Simulated cryptocurrency price data
const priceDatabase = {
  BTC: { price: 42500, name: "Bitcoin" },
  ETH: { price: 2250, name: "Ethereum" },
  XRP: { price: 0.52, name: "Ripple" },
  ADA: { price: 0.45, name: "Cardano" },
  SOL: { price: 98.5, name: "Solana" },
};

// User price alerts
const userAlerts = {};

// Tool functions
function getPriceData(cryptoSymbol) {
  const symbol = cryptoSymbol.toUpperCase();
  if (priceDatabase[symbol]) {
    return JSON.stringify({
      symbol,
      name: priceDatabase[symbol].name,
      price: priceDatabase[symbol].price,
      currency: "USD",
    });
  }
  return JSON.stringify({ error: `Cryptocurrency ${symbol} not found` });
}

function setPriceAlert(cryptoSymbol, priceThreshold, alertType) {
  const symbol = cryptoSymbol.toUpperCase();
  if (!priceDatabase[symbol]) {
    return JSON.stringify({ error: `Cryptocurrency ${symbol} not found` });
  }
  const alertKey = `${symbol}_${alertType}`;
  userAlerts[alertKey] = {
    crypto: symbol,
    threshold: parseFloat(priceThreshold),
    type: alertType,
    currentPrice: priceDatabase[symbol].price,
  };
  return JSON.stringify({
    success: true,
    message: `Alert set for ${symbol} at ${alertType} ${priceThreshold}`,
    alertKey,
  });
}

function checkAlerts() {
  const triggeredAlerts = [];
  for (const [key, alert] of Object.entries(userAlerts)) {
    const currentPrice = priceDatabase[alert.crypto].price;
    if (alert.type === "above" && currentPrice > alert.threshold) {
      triggeredAlerts.push(
        `Alert: ${alert.crypto} price (${currentPrice}) exceeded ${alert.threshold}`
      );
    } else if (alert.type === "below" && currentPrice < alert.threshold) {
      triggeredAlerts.push(
        `Alert: ${alert.crypto} price (${currentPrice}) fell below ${alert.threshold}`
      );
    }
  }
  return JSON.stringify({
    alerts: triggeredAlerts,
    totalAlerts: Object.keys(userAlerts).length,
  });
}

function simulatePriceChange(cryptoSymbol, percentageChange) {
  const symbol = cryptoSymbol.toUpperCase();
  if (!priceDatabase[symbol]) {
    return JSON.stringify({ error: `Cryptocurrency ${symbol} not found` });
  }
  const change = (priceDatabase[symbol].price * percentageChange) / 100;
  priceDatabase[symbol].price = Math.max(
    0,
    parseFloat((priceDatabase[symbol].price + change).toFixed(2))
  );
  return JSON.stringify({
    success: true,
    symbol,
    newPrice: priceDatabase[symbol].price,
    change: percentageChange + "%",
  });
}

function listAllCryptos() {
  const cryptos = Object.entries(priceDatabase).map(([symbol, data]) => ({
    symbol,
    name: data.name,
    price: data.price,
  }));
  return JSON.stringify(cryptos);
}

// Tool definitions
const tools = [
  {
    name: "get_crypto_price",
    description:
      "Get the current price of a cryptocurrency by its symbol (BTC, ETH, XRP, ADA, SOL)",
    input_schema: {
      type: "object",
      properties: {
        crypto_symbol: {
          type: "string",
          description: "The cryptocurrency symbol (e.g., BTC, ETH)",
        },
      },
      required: ["crypto_symbol"],
    },
  },
  {
    name: "set_price_alert",
    description:
      "Set a price alert for a cryptocurrency. Alert triggers when price goes above or below threshold.",
    input_schema: {
      type: "object",
      properties: {
        crypto_symbol: {
          type: "string",
          description: "The cryptocurrency symbol",
        },
        price_threshold: {
          type: "number",
          description: "The price threshold for the alert",
        },
        alert_type: {
          type: "string",
          enum: ["above", "below"],
          description: 'Alert when price goes "above" or "below" threshold',
        },
      },
      required: ["crypto_symbol", "price_threshold", "alert_type"],
    },
  },
  {
    name: "check_alerts",
    description: "Check which price alerts have been triggered",
    input_schema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "simulate_price_change",
    description: "Simulate a price change for testing alerts",
    input_schema: {
      type: "object",
      properties: {
        crypto_symbol: {
          type: "string",
          description: "The cryptocurrency symbol",
        },
        percentage_change: {
          type: "number",
          description: "Percentage change (positive or negative)",
        },
      },
      required: ["crypto_symbol", "percentage_change"],
    },
  },
  {
    name: "list_all_cryptos",
    description: "List all available cryptocurrencies and their current prices",
    input_schema: {
      type: "object",
      properties: {},
    },
  },
];

// Process tool calls
function processToolCall(toolName, toolInput) {
  switch (toolName) {
    case "get_crypto_price":
      return getPriceData(toolInput.crypto_symbol);