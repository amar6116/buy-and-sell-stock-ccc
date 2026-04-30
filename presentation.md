# 📈 Stock Trading Profit Optimizer
## Dynamic Programming & Greedy Algorithms applied to Financial Modeling

---

## 🎯 Project Overview
A C++ application that calculates the **maximum possible profit** from a series of stock prices over a given number of days.
It explores various constraints and trading rules, acting as a practical demonstration of algorithm optimization.

---

## 🛠️ Key Features
- **One Transaction:** Buy once, sell once (Greedy approach).
- **Unlimited Transactions:** Buy and sell on every profitable trend (Greedy approach).
- **At Most K Transactions:** Limit the total number of trades (Dynamic Programming).
- **Cooldown Rule:** Forced rest day after selling (Dynamic Programming).
- **Transaction Fee:** Flat cost applied per trade (Dynamic Programming).

---

## 🧠 Why Dynamic Programming (DP)?
While simple cases can be solved greedily (e.g., finding local maximums), complex constraints like **Limited Trades (K)** or **Cooldowns** require us to track overlapping subproblems. 

**DP allows us to say:** 
> *"What is my max profit today, given the state of my transactions yesterday?"*

---

## 📊 Visual Price Tracking
Our project includes a visual terminal-based graph!
It allows users to clearly see the peaks and valleys of the stock market, validating why certain days were chosen for buying and selling.

---

## 🎓 Common Viva Questions
1. **Why does Greedy fail for K transactions?**
   *Greedy just takes local profits. It might take two small profits, wasting the limited 'K' trades, missing out on a massive profit later on.*
2. **What is the Time Complexity?**
   *Greedy algorithms run in `O(N)` time. DP runs in `O(N)` for Cooldown/Fee, and `O(N * K)` for K-transactions.*
3. **What real-world value does this have?**
   *It models algorithmic trading concepts used by quantitative analysts to backtest strategies against historical data.*

---

## ⭐ End-Semester Rating: 9/10
✅ Combines Arrays & Optimization Logic
✅ Practical Real-World Application
✅ Clearly contrasts Greedy vs DP

*Ready to run!*
