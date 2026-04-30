#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

// 1. One Transaction Only (Greedy)
void oneTransaction(const vector<int>& p) {
    if (p.empty()) return;
    int mn = p[0], mx = 0, b = 0, s = 0, cb = 0;
    for (int i = 1; i < p.size(); i++) {
        if (p[i] < mn) { mn = p[i]; cb = i; }
        else if (p[i] - mn > mx) { mx = p[i] - mn; b = cb; s = i; }
    }
    cout << "\n[Greedy] 1 Trade Max Profit: " << mx;
    if (mx > 0) cout << " (Buy Day " << b + 1 << ", Sell Day " << s + 1 << ")";
    cout << "\n";
}

// 2. Unlimited Transactions (Greedy)
void unlimitedTransactions(const vector<int>& p) {
    int ans = 0;
    cout << "\n[Greedy] Unlimited Trades:\n";
    for (int i = 1; i < p.size(); i++) {
        if (p[i] > p[i-1]) {
            ans += p[i] - p[i-1];
            cout << "  -> Buy Day " << i << " Sell Day " << i+1 << " (Profit: " << p[i]-p[i-1] << ")\n";
        }
    }
    cout << "Total Profit: " << ans << "\n";
}

// 3. At Most K Transactions (DP)
void kTransactionsDP(const vector<int>& p, int k) {
    int n = p.size();
    if (n == 0 || k == 0) return;
    if (k >= n / 2) { unlimitedTransactions(p); return; } // Optimization
    vector<vector<int>> dp(k + 1, vector<int>(n, 0));
    for (int i = 1; i <= k; i++) {
        int max_diff = -p[0];
        for (int j = 1; j < n; j++) {
            dp[i][j] = max(dp[i][j - 1], p[j] + max_diff);
            max_diff = max(max_diff, dp[i - 1][j] - p[j]);
        }
    }
    cout << "\n[DP] K=" << k << " Max Profit: " << dp[k][n - 1] << "\n";
}

// 4. Cooldown Rule (DP)
void cooldownDP(const vector<int>& p) {
    int n = p.size();
    if (n <= 1) { cout << "\n[DP] Cooldown Profit: 0\n"; return; }
    int s0 = 0, b0 = max(-p[0], -p[1]), s1 = max(0, p[1]-p[0]);
    for (int i = 2; i < n; i++) {
        int nb = max(b0, s0 - p[i]), ns = max(s1, b0 + p[i]);
        s0 = s1; s1 = ns; b0 = nb;
    }
    cout << "\n[DP] Cooldown Profit: " << s1 << "\n";
}

// 5. Transaction Fee (DP)
void feeDP(const vector<int>& p, int fee) {
    if (p.empty()) return;
    int b = -p[0], s = 0;
    for (int i = 1; i < p.size(); i++) {
        b = max(b, s - p[i]);
        s = max(s, b + p[i] - fee);
    }
    cout << "\n[DP] Fee=" << fee << " Profit: " << s << "\n";
}

int main() {
    int n, c;
    cout << "=================================\n";
    cout << " STOCK TRADING PROFIT OPTIMIZER\n";
    cout << "=================================\n";
    cout << "Enter number of days: ";
    if (!(cin >> n) || n <= 0) return 1;
    vector<int> p(n);
    cout << "Enter " << n << " stock prices: ";
    for (int i = 0; i < n; i++) cin >> p[i];
    
    do {
        cout << "\n1. One Trade\n2. Unlimited\n3. K Trades\n4. Cooldown\n5. Fee\n6. Compare All\n7. Exit\nChoice: ";
        cin >> c;
        if (c == 1) oneTransaction(p);
        else if (c == 2) unlimitedTransactions(p);
        else if (c == 3) { int k; cout << "Enter K: "; cin >> k; kTransactionsDP(p, k); }
        else if (c == 4) cooldownDP(p);
        else if (c == 5) { int f; cout << "Enter Fee: "; cin >> f; feeDP(p, f); }
        else if (c == 6) { oneTransaction(p); unlimitedTransactions(p); kTransactionsDP(p, 2); cooldownDP(p); feeDP(p, 1); }
    } while (c != 7);
    return 0;
}
