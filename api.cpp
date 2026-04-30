#include <iostream>
#include <vector>
#include <algorithm>
#include <string>

using namespace std;

// Helper to escape strings if necessary
string quote(const string& s) {
    return "\"" + s + "\"";
}

// 1. One Transaction Only (Greedy)
string oneTransaction(const vector<int>& prices) {
    if (prices.empty()) return R"({"profit":0, "message":"No data", "details":[]})";
    int min_price = prices[0];
    int max_profit = 0;
    int buy_day = 0;
    int sell_day = 0;
    int current_buy_day = 0;

    for (int i = 1; i < prices.size(); ++i) {
        if (prices[i] < min_price) {
            min_price = prices[i];
            current_buy_day = i;
        } else if (prices[i] - min_price > max_profit) {
            max_profit = prices[i] - min_price;
            buy_day = current_buy_day;
            sell_day = i;
        }
    }
    
    string details = "[]";
    string msg = "No profitable trades";
    if (max_profit > 0) {
        msg = "Buy Day " + to_string(buy_day + 1) + ", Sell Day " + to_string(sell_day + 1);
        details = R"([{"action":"Buy", "day":)" + to_string(buy_day + 1) + R"(, "price":)" + to_string(prices[buy_day]) + R"(}, {"action":"Sell", "day":)" + to_string(sell_day + 1) + R"(, "price":)" + to_string(prices[sell_day]) + R"(, "profit":)" + to_string(prices[sell_day] - prices[buy_day]) + R"(}])";
    }
    return R"({"profit":)" + to_string(max_profit) + R"(, "message": ")" + msg + R"(", "details": )" + details + R"(})";
}

// 2. Unlimited Transactions (Greedy)
string unlimitedTransactions(const vector<int>& prices) {
    if (prices.empty()) return R"({"profit":0, "message":"No data", "details":[]})";
    int n = prices.size();
    int profit = 0;
    int trades_count = 0;
    string details = "[";
    
    int i = 0;
    while (i < n - 1) {
        while (i < n - 1 && prices[i + 1] <= prices[i]) i++;
        if (i == n - 1) break;
        int buy_day = i;
        
        while (i < n - 1 && prices[i + 1] >= prices[i]) i++;
        int sell_day = i;
        
        int p = prices[sell_day] - prices[buy_day];
        profit += p;
        trades_count++;
        
        if (trades_count > 1) details += ", ";
        details += R"({"buyDay":)" + to_string(buy_day + 1) + R"(, "buyPrice":)" + to_string(prices[buy_day]) + R"(, "sellDay":)" + to_string(sell_day + 1) + R"(, "sellPrice":)" + to_string(prices[sell_day]) + R"(, "profit":)" + to_string(p) + R"(})";
    }
    details += "]";
    
    string msg = trades_count > 0 ? to_string(trades_count) + " trades made" : "No profitable trades";
    return R"({"profit":)" + to_string(profit) + R"(, "message": ")" + msg + R"(", "details": )" + details + R"(})";
}

// 3. At Most K Transactions (DP)
string kTransactionsDP(const vector<int>& prices, int k) {
    int n = prices.size();
    if (n == 0 || k == 0) return R"({"profit":0, "details":[]})";
    
    if (k >= n / 2) {
        // Optimized to unlimited if k is large
        return unlimitedTransactions(prices);
    }

    vector<vector<int>> dp(k + 1, vector<int>(n, 0));

    for (int i = 1; i <= k; ++i) {
        int max_diff = -prices[0];
        for (int j = 1; j < n; ++j) {
            dp[i][j] = max(dp[i][j - 1], prices[j] + max_diff);
            max_diff = max(max_diff, dp[i - 1][j] - prices[j]);
        }
    }

    return R"({"profit":)" + to_string(dp[k][n - 1]) + R"(, "details":[]})";
}

// 4. Cooldown Rule (DP)
string cooldownDP(const vector<int>& prices) {
    int n = prices.size();
    if (n <= 1) return R"({"profit":0, "details":[]})";

    vector<int> buy(n, 0);
    vector<int> sell(n, 0);

    buy[0] = -prices[0];
    sell[0] = 0;
    
    buy[1] = max(-prices[0], -prices[1]);
    sell[1] = max(0, prices[1] - prices[0]);

    for (int i = 2; i < n; ++i) {
        buy[i] = max(buy[i - 1], sell[i - 2] - prices[i]);
        sell[i] = max(sell[i - 1], buy[i - 1] + prices[i]);
    }

    return R"({"profit":)" + to_string(sell[n - 1]) + R"(, "details":[]})";
}

// 5. Transaction Fee (DP)
string feeDP(const vector<int>& prices, int fee) {
    int n = prices.size();
    if (n <= 1) return R"({"profit":0, "details":[]})";

    int buy = -prices[0];
    int sell = 0;

    for (int i = 1; i < n; ++i) {
        int next_buy = max(buy, sell - prices[i]);
        int next_sell = max(sell, buy + prices[i] - fee);
        buy = next_buy;
        sell = next_sell;
    }

    return R"({"profit":)" + to_string(sell) + R"(, "details":[]})";
}

int main() {
    // Read from standard input
    int k, fee, n;
    if (!(cin >> k >> fee >> n)) return 1;

    vector<int> prices(n);
    for (int i = 0; i < n; ++i) {
        cin >> prices[i];
    }

    // Output raw JSON
    cout << "{\n";
    cout << "  \"oneTrade\": " << oneTransaction(prices) << ",\n";
    cout << "  \"unlimitedTrades\": " << unlimitedTransactions(prices) << ",\n";
    cout << "  \"kTrades\": " << kTransactionsDP(prices, k) << ",\n";
    cout << "  \"cooldown\": " << cooldownDP(prices) << ",\n";
    cout << "  \"fee\": " << feeDP(prices, fee) << "\n";
    cout << "}\n";

    return 0;
}
