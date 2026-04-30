const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// JS mirror of the C++ logic for Web UI compatibility

function oneTransaction(prices) {
    if (!prices || prices.length === 0) return { profit: 0, message: "No data", details: [] };
    let minPrice = prices[0];
    let maxProfit = 0;
    let buyDay = 0;
    let sellDay = 0;
    let currentBuyDay = 0;

    for (let i = 1; i < prices.length; i++) {
        if (prices[i] < minPrice) {
            minPrice = prices[i];
            currentBuyDay = i;
        } else if (prices[i] - minPrice > maxProfit) {
            maxProfit = prices[i] - minPrice;
            buyDay = currentBuyDay;
            sellDay = i;
        }
    }
    
    let details = [];
    let msg = "No profitable trades";
    if (maxProfit > 0) {
        msg = `Buy Day ${buyDay + 1}, Sell Day ${sellDay + 1}`;
        details = [
            { action: "Buy", day: buyDay + 1, price: prices[buyDay] },
            { action: "Sell", day: sellDay + 1, price: prices[sellDay], profit: maxProfit }
        ];
    }
    return { profit: maxProfit, message: msg, details };
}

function unlimitedTransactions(prices) {
    if (!prices || prices.length === 0) return { profit: 0, message: "No data", details: [] };
    let n = prices.length;
    let profit = 0;
    let trades_count = 0;
    let details = [];
    
    let i = 0;
    while (i < n - 1) {
        while (i < n - 1 && prices[i + 1] <= prices[i]) i++;
        if (i === n - 1) break;
        let buyDay = i;
        
        while (i < n - 1 && prices[i + 1] >= prices[i]) i++;
        let sellDay = i;
        
        let p = prices[sellDay] - prices[buyDay];
        profit += p;
        trades_count++;
        
        details.push({
            buyDay: buyDay + 1, buyPrice: prices[buyDay],
            sellDay: sellDay + 1, sellPrice: prices[sellDay], profit: p
        });
    }
    
    let msg = trades_count > 0 ? `${trades_count} trades made` : "No profitable trades";
    return { profit, message: msg, details };
}

function kTransactionsDP(prices, k) {
    let n = prices.length;
    if (n === 0 || k === 0) return { profit: 0, details: [] };
    
    if (k >= n / 2) {
        return unlimitedTransactions(prices);
    }

    let dp = Array(k + 1).fill().map(() => Array(n).fill(0));

    for (let i = 1; i <= k; i++) {
        let maxDiff = -prices[0];
        for (let j = 1; j < n; j++) {
            dp[i][j] = Math.max(dp[i][j - 1], prices[j] + maxDiff);
            maxDiff = Math.max(maxDiff, dp[i - 1][j] - prices[j]);
        }
    }

    return { profit: dp[k][n - 1], details: [] };
}

function cooldownDP(prices) {
    let n = prices.length;
    if (n <= 1) return { profit: 0, details: [] };

    let buy = Array(n).fill(0);
    let sell = Array(n).fill(0);

    buy[0] = -prices[0];
    sell[0] = 0;
    
    buy[1] = Math.max(-prices[0], -prices[1]);
    sell[1] = Math.max(0, prices[1] - prices[0]);

    for (let i = 2; i < n; i++) {
        buy[i] = Math.max(buy[i - 1], sell[i - 2] - prices[i]);
        sell[i] = Math.max(sell[i - 1], buy[i - 1] + prices[i]);
    }

    return { profit: sell[n - 1], details: [] };
}

function feeDP(prices, fee) {
    let n = prices.length;
    if (n <= 1) return { profit: 0, details: [] };

    let buy = -prices[0];
    let sell = 0;

    for (let i = 1; i < n; i++) {
        let next_buy = Math.max(buy, sell - prices[i]);
        let next_sell = Math.max(sell, buy + prices[i] - fee);
        buy = next_buy;
        sell = next_sell;
    }

    return { profit: sell, details: [] };
}

app.post('/api/calculate', (req, res) => {
    const { prices, k = 2, fee = 1 } = req.body;
    
    if (!prices || !Array.isArray(prices) || prices.length === 0) {
        return res.status(400).json({ error: "Invalid prices array" });
    }

    // Simulate heavy crunching slightly for UX
    setTimeout(() => {
        try {
            res.json({
                oneTrade: oneTransaction(prices),
                unlimitedTrades: unlimitedTransactions(prices),
                kTrades: kTransactionsDP(prices, k),
                cooldown: cooldownDP(prices),
                fee: feeDP(prices, fee)
            });
        } catch (e) {
            console.error("Calculation Error:", e);
            res.status(500).json({ error: "Calculation failed" });
        }
    }, 400);
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
