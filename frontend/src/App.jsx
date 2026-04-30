import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Cpu, TrendingUp, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import './App.css'

function App() {
  const [pricesInput, setPricesInput] = useState('')
  const [k, setK] = useState('')
  const [fee, setFee] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [chartData, setChartData] = useState([])
  const [expandedCard, setExpandedCard] = useState(null)

  const handleReset = () => {
    setPricesInput('')
    setK('')
    setFee('')
    setResults(null)
    setError('')
    setChartData([])
    setExpandedCard(null)
  }

  const calculateProfit = async () => {
    try {
      setLoading(true)
      setError('')
      setResults(null)
      setExpandedCard(null)
      
      const prices = pricesInput.split(/[ ,]+/).map(n => parseInt(n)).filter(n => !isNaN(n))
      
      if (prices.length === 0) {
        throw new Error('Please enter valid numerical prices')
      }

      // Update Chart Data
      setChartData(prices.map((p, i) => ({ day: i + 1, price: p })))

      const response = await fetch('http://localhost:3001/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prices, k: parseInt(k), fee: parseInt(fee) }),
      })

      if (!response.ok) throw new Error('Failed to execute C++ binary.')

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const renderDetails = (details, type) => {
    if (!details || details.length === 0) {
      return (
        <div className="expanded-details">
          <h4>Explanation</h4>
          <div className="trade-item">
            <span>No specific trades to show. This algorithm optimized mathematically using its rules.</span>
          </div>
        </div>
      );
    }
    
    return (
      <motion.div 
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="expanded-details"
      >
        <h4>Detailed Trades Log</h4>
        <div className="trade-list">
          {details.map((trade, idx) => {
            if (trade.action) {
              // Format 1: One Transaction (Array of {action, day, price, profit?})
              return (
                <div key={idx} className="trade-item">
                  <span>{trade.action} on Day {trade.day} (Price: {trade.price})</span>
                  {trade.profit && <strong>+{trade.profit} Profit</strong>}
                </div>
              );
            } else if (trade.buyDay) {
              // Format 2: Unlimited Transactions (Array of {buyDay, buyPrice, sellDay, sellPrice, profit})
              return (
                <div key={idx} className="trade-item" style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px'}}>
                  <div style={{width: '100%', display: 'flex', justifyContent: 'space-between'}}>
                    <span>Trade {idx + 1}: Buy Day {trade.buyDay} → Sell Day {trade.sellDay}</span>
                    <strong>+{trade.profit}</strong>
                  </div>
                  <span style={{fontSize: '0.75rem', color: '#94a3b8'}}>Bought at {trade.buyPrice}, Sold at {trade.sellPrice}</span>
                </div>
              );
            }
            return null;
          })}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="container">
      <header>
        <motion.div 
          initial={{ y: -50, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          transition={{ duration: 0.6 }}
        >
          <h1><TrendingUp className="icon-header" /> C++ Stock Optimizer</h1>
          <p>Powered by native C++ DP Algorithms</p>
        </motion.div>
      </header>

      <motion.div 
        className="glass-panel main-controls"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="input-grid">
          <div className="input-group full-width">
            <label>Stock Prices Timeline (Space Separated)</label>
            <input 
              type="text" 
              value={pricesInput} 
              onChange={(e) => setPricesInput(e.target.value)}
              placeholder="e.g. 7 1 5 3 6 4"
            />
          </div>
          <div className="input-group">
            <label>Max Transactions (K)</label>
            <div className="number-input-wrapper">
               <input type="number" min="0" value={k} onChange={(e) => setK(e.target.value)} />
            </div>
          </div>
          <div className="input-group">
            <label>Transaction Fee</label>
            <div className="number-input-wrapper">
               <input type="number" min="0" value={fee} onChange={(e) => setFee(e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px' }}>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={calculateProfit} 
            disabled={loading}
            className="calc-btn"
            style={{ flex: 3 }}
          >
            {loading ? <><RefreshCw className="spin" /> Crunching in C++...</> : <><Cpu /> Run C++ Optimizer</>}
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleReset} 
            className="calc-btn"
            style={{ flex: 1, background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', boxShadow: 'none' }}
          >
            Reset
          </motion.button>
        </div>
        {error && <motion.div initial={{opacity:0}} animate={{opacity:1}} className="error">{error}</motion.div>}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div 
          key="results"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="results-container"
        >
          {chartData.length > 0 && (
            <div className="glass-panel chart-panel">
              <h3>Price Timeline Visualization</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="day" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }} 
                      itemStyle={{ color: '#22c55e' }}
                    />
                    <Line type="monotone" dataKey="price" stroke="#6366f1" strokeWidth={3} dot={{ r: 5, fill: '#ec4899', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#6366f1' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {results && (
            <div className="results-grid">
              {[
                { id: 'one', title: "1. One Transaction", type: "Greedy", data: results.oneTrade, extra: "Found the single best buy and sell point." },
                { id: 'unlimited', title: "2. Unlimited Transactions", type: "Greedy", data: results.unlimitedTrades, extra: "Executed trades on every local valley and peak." },
                { id: 'k', title: `3. At Most K=${k} Transactions`, type: "DP", data: results.kTrades, extra: "Analyzed all paths using Dynamic Programming to find the optimal set of maximum K trades." },
                { id: 'cooldown', title: "4. Cooldown Rule", type: "DP", data: results.cooldown, extra: "Optimized using Dynamic Programming while accounting for a mandatory 1-day rest after each sell." },
                { id: 'fee', title: `5. Transaction Fee (Cost=${fee})`, type: "DP", data: results.fee, extra: "Optimized using Dynamic Programming to ensure trades remain profitable even after subtracting the fee per trade." }
              ].map((item, i) => {
                const isExpanded = expandedCard === item.id;
                return (
                  <motion.div 
                    key={item.id}
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(99, 102, 241, 0.4)" }}
                    onClick={() => setExpandedCard(isExpanded ? null : item.id)}
                    layout
                  >
                    <motion.div className="card-header" layout>
                      <h3>{item.title}</h3>
                      <span className={`badge ${item.type.toLowerCase()}`}>{item.type}</span>
                    </motion.div>
                    
                    <motion.div className="profit-display" layout>
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.2 + (i*0.1) }}
                      >
                        {item.data.profit}
                      </motion.span>
                      <span className="currency"> Profit</span>
                    </motion.div>
                    
                    <motion.div className="recommendation" layout>
                      {item.data.message || item.extra}
                      <div style={{display: 'flex', justifyContent: 'center', marginTop: '10px', color: '#818cf8'}}>
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </motion.div>

                    <AnimatePresence>
                      {isExpanded && renderDetails(item.data.details, item.type)}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default App
