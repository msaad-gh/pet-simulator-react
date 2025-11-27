import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Brain, TrendingUp, PawPrint } from 'lucide-react';

// Merge Sort Implementation
const mergeSort = (arr, key) => {
  if (arr.length <= 1) return arr;
  
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid), key);
  const right = mergeSort(arr.slice(mid), key);
  
  return merge(left, right, key);
};

const merge = (left, right, key) => {
  const result = [];
  let i = 0, j = 0;
  
  while (i < left.length && j < right.length) {
    if (left[i][key] >= right[j][key]) {
      result.push(left[i]);
      i++;
    } else {
      result.push(right[j]);
      j++;
    }
  }
  
  return result.concat(left.slice(i)).concat(right.slice(j));
};

// Simple Neural Network (Pure JavaScript)
class SimpleNN {
  constructor() {
    this.weights1 = Array(6).fill(0).map(() => Math.random() * 0.5 - 0.25);
    this.weights2 = Array(4).fill(0).map(() => Math.random() * 0.5 - 0.25);
    this.bias1 = Array(4).fill(0).map(() => Math.random() * 0.1);
    this.bias2 = Math.random() * 0.1;
  }
  
  sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }
  
  forward(input) {
    // Hidden layer
    const hidden = this.weights1.slice(0, 4).map((w, i) => 
      this.sigmoid(input.reduce((sum, val, j) => sum + val * this.weights1[j % 6], 0) + this.bias1[i])
    );
    
    // Output layer
    const output = this.sigmoid(
      hidden.reduce((sum, val, i) => sum + val * this.weights2[i], 0) + this.bias2
    );
    
    return output;
  }
  
  train(data, epochs = 20) {
    const learningRate = 0.1;
    
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (let sample of data) {
        const prediction = this.forward(sample.input);
        const error = sample.output - prediction;
        
        // Simple gradient descent (simplified)
        this.weights1 = this.weights1.map(w => w + learningRate * error * 0.01);
        this.weights2 = this.weights2.map(w => w + learningRate * error * 0.01);
      }
    }
  }
  
  predict(input) {
    return this.forward(input);
  }
}

const PetSimulator = () => {
  const [petType, setPetType] = useState('dog');
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentDay, setCurrentDay] = useState(0);
  const [logs, setLogs] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [sortedPatterns, setSortedPatterns] = useState([]);
  const [stats, setStats] = useState({ interruptions: 0, aiCorrect: 0, aiTotal: 0 });
  const [nn, setNn] = useState(null);
  const [activeTab, setActiveTab] = useState('simulation');

  // Initialize NN and training data
  useEffect(() => {
    const neuralNet = new SimpleNN();
    const trainingData = generateTrainingData(150);
    neuralNet.train(trainingData, 20);
    setNn(neuralNet);
    
    // Generate initial historical data
    const initial = generateHistoricalData(30);
    setHistoricalData(initial);
    analyzePatternsFromHistory(initial);
  }, []);

  const behaviorTemplates = {
    dog: [
      { name: 'Eating', duration: 10, time: 'morning', icon: '🍖' },
      { name: 'Playing', duration: 20, time: 'morning', icon: '🎾' },
      { name: 'Walking', duration: 30, time: 'afternoon', icon: '🦮' },
      { name: 'Playing', duration: 15, time: 'afternoon', icon: '🎾' },
      { name: 'Eating', duration: 10, time: 'evening', icon: '🍖' },
      { name: 'Sleeping', duration: 480, time: 'night', icon: '😴' }
    ],
    cat: [
      { name: 'Eating', duration: 8, time: 'morning', icon: '🐟' },
      { name: 'Grooming', duration: 15, time: 'morning', icon: '🧼' },
      { name: 'Napping', duration: 120, time: 'afternoon', icon: '😺' },
      { name: 'Playing', duration: 10, time: 'afternoon', icon: '🧶' },
      { name: 'Eating', duration: 8, time: 'evening', icon: '🐟' },
      { name: 'Sleeping', duration: 600, time: 'night', icon: '😴' }
    ]
  };

  const interruptionTypes = [
    'Visitor arrives', 'Loud noise', 'Doorbell rings', 'Phone notification', 
    'Another pet', 'Delivery person'
  ];

  function generateTrainingData(count) {
    const data = [];
    const times = ['morning', 'afternoon', 'evening', 'night'];
    const behaviors = ['Eating', 'Playing', 'Sleeping', 'Walking', 'Grooming'];
    
    for (let i = 0; i < count; i++) {
      const timeIdx = Math.floor(Math.random() * times.length);
      const behaviorIdx = Math.floor(Math.random() * behaviors.length);
      const frequency = Math.random();
      
      // One-hot encode time (4 bits) + behavior encoded (1 value) + frequency (1 value)
      const input = [
        timeIdx === 0 ? 1 : 0,
        timeIdx === 1 ? 1 : 0,
        timeIdx === 2 ? 1 : 0,
        timeIdx === 3 ? 1 : 0,
        behaviorIdx / behaviors.length,
        frequency
      ];
      
      // Higher probability during afternoon/evening and high-frequency periods
      const output = (timeIdx >= 1 && timeIdx <= 2) || frequency > 0.6 ? 1 : 0;
      
      data.push({ input, output });
    }
    
    return data;
  }

  function generateHistoricalData(days) {
    const history = [];
    const times = ['morning', 'afternoon', 'evening', 'night'];
    const behaviors = ['Eating', 'Playing', 'Sleeping', 'Walking', 'Grooming'];
    
    for (let day = 0; day < days; day++) {
      for (let event = 0; event < 6; event++) {
        const behavior = behaviors[Math.floor(Math.random() * behaviors.length)];
        const time = times[Math.floor(Math.random() * times.length)];
        const hadInterruption = Math.random() > 0.7;
        
        history.push({
          day,
          behavior,
          time,
          interruption: hadInterruption ? interruptionTypes[Math.floor(Math.random() * interruptionTypes.length)] : null,
          interruptionCount: hadInterruption ? 1 : 0
        });
      }
    }
    
    return history;
  }

  function analyzePatternsFromHistory(history) {
    const patterns = {};
    
    history.forEach(entry => {
      if (!patterns[entry.behavior]) {
        patterns[entry.behavior] = { behavior: entry.behavior, interruptionCount: 0, total: 0 };
      }
      patterns[entry.behavior].total++;
      if (entry.interruption) {
        patterns[entry.behavior].interruptionCount++;
      }
    });
    
    const patternArray = Object.values(patterns).map(p => ({
      ...p,
      frequency: p.interruptionCount / p.total
    }));
    
    const sorted = mergeSort(patternArray, 'interruptionCount');
    setSortedPatterns(sorted);
  }

  function encodeInput(behavior, time) {
    const times = ['morning', 'afternoon', 'evening', 'night'];
    const behaviors = ['Eating', 'Playing', 'Sleeping', 'Walking', 'Grooming'];
    
    const timeIdx = times.indexOf(time);
    const behaviorIdx = behaviors.indexOf(behavior);
    
    const pattern = sortedPatterns.find(p => p.behavior === behavior);
    const frequency = pattern ? pattern.frequency : 0.3;
    
    return [
      timeIdx === 0 ? 1 : 0,
      timeIdx === 1 ? 1 : 0,
      timeIdx === 2 ? 1 : 0,
      timeIdx === 3 ? 1 : 0,
      behaviorIdx / behaviors.length,
      frequency
    ];
  }

  async function simulateDay() {
    if (!nn) return;
    
    setIsSimulating(true);
    setLogs([]);
    
    const routineQueue = [...behaviorTemplates[petType]];
    const interruptionStack = [];
    const dayLogs = [];
    let interruptionCount = 0;
    let aiCorrectCount = 0;
    let aiPredictionCount = 0;
    
    for (let i = 0; i < routineQueue.length; i++) {
      const behavior = routineQueue[i];
      
      // AI Prediction
      const input = encodeInput(behavior.name, behavior.time);
      const aiPrediction = nn.predict(input);
      const predictedInterruption = aiPrediction > 0.6;
      
      // Actual interruption (random with bias)
      const actualInterruption = Math.random() > 0.75;
      
      if (predictedInterruption) {
        aiPredictionCount++;
        if (actualInterruption) {
          aiCorrectCount++;
        }
      }
      
      // Log behavior start
      dayLogs.push({
        type: 'behavior',
        text: `${behavior.icon} ${behavior.time.toUpperCase()}: ${behavior.name} (${behavior.duration} min)`,
        time: new Date().toLocaleTimeString()
      });
      
      // Handle interruption
      if (actualInterruption && interruptionStack.length < 5) {
        interruptionCount++;
        const interruption = interruptionTypes[Math.floor(Math.random() * interruptionTypes.length)];
        interruptionStack.push(interruption);
        
        dayLogs.push({
          type: 'interruption',
          text: `⚠️ INTERRUPTED by ${interruption}! ${predictedInterruption ? '(Predicted by AI 🤖)' : '(Unexpected)'}`,
          time: new Date().toLocaleTimeString(),
          aiPredicted: predictedInterruption
        });
        
        // Resolve interruption
        const resolved = interruptionStack.pop();
        dayLogs.push({
          type: 'resolution',
          text: `✓ Resolved: ${resolved}`,
          time: new Date().toLocaleTimeString()
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 800));
      setLogs([...dayLogs]);
    }
    
    setStats({
      interruptions: interruptionCount,
      aiCorrect: aiCorrectCount,
      aiTotal: aiPredictionCount
    });
    
    // Add to historical data
    const newHistory = [...historicalData];
    routineQueue.forEach((b, idx) => {
      newHistory.push({
        day: currentDay,
        behavior: b.name,
        time: b.time,
        interruption: idx < interruptionCount ? interruptionTypes[0] : null,
        interruptionCount: idx < interruptionCount ? 1 : 0
      });
    });
    setHistoricalData(newHistory);
    analyzePatternsFromHistory(newHistory);
    
    setCurrentDay(currentDay + 1);
    setIsSimulating(false);
  }

  function reset() {
    setLogs([]);
    setCurrentDay(0);
    setStats({ interruptions: 0, aiCorrect: 0, aiTotal: 0 });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <PawPrint size={32} />
              <h1 className="text-3xl font-bold">Pet Behavior Simulator with AI</h1>
            </div>
            <p className="text-purple-100">DSA + Machine Learning Integration</p>
          </div>

          {/* Controls */}
          <div className="p-6 border-b bg-gray-50">
            <div className="flex flex-wrap gap-4 items-center">
              <div>
                <label className="block text-sm font-medium mb-2">Pet Type:</label>
                <select 
                  value={petType} 
                  onChange={(e) => setPetType(e.target.value)}
                  className="px-4 py-2 border rounded-lg"
                  disabled={isSimulating}
                >
                  <option value="dog">🐕 Dog</option>
                  <option value="cat">🐱 Cat</option>
                </select>
              </div>
              
              <div className="flex gap-2 ml-auto">
                <button
                  onClick={simulateDay}
                  disabled={isSimulating}
                  className="flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 transition"
                >
                  {isSimulating ? <Pause size={20} /> : <Play size={20} />}
                  {isSimulating ? 'Simulating...' : 'Simulate Day'}
                </button>
                
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                >
                  <RotateCcw size={20} />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('simulation')}
              className={`px-6 py-3 font-medium transition ${
                activeTab === 'simulation' 
                  ? 'border-b-2 border-purple-600 text-purple-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Simulation Log
            </button>
            <button
              onClick={() => setActiveTab('patterns')}
              className={`px-6 py-3 font-medium transition ${
                activeTab === 'patterns' 
                  ? 'border-b-2 border-purple-600 text-purple-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp size={18} className="inline mr-2" />
              Patterns Analysis
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`px-6 py-3 font-medium transition ${
                activeTab === 'ai' 
                  ? 'border-b-2 border-purple-600 text-purple-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Brain size={18} className="inline mr-2" />
              AI Stats
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'simulation' && (
              <div>
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Day: <strong>{currentDay}</strong></span>
                    <span>Total Interruptions: <strong>{stats.interruptions}</strong></span>
                    <span>AI Accuracy: <strong>
                      {stats.aiTotal > 0 ? Math.round((stats.aiCorrect / stats.aiTotal) * 100) : 0}%
                    </strong></span>
                  </div>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {logs.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      Click "Simulate Day" to start the simulation
                    </div>
                  ) : (
                    logs.map((log, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg ${
                          log.type === 'interruption' 
                            ? 'bg-red-50 border-l-4 border-red-500' 
                            : log.type === 'resolution'
                            ? 'bg-green-50 border-l-4 border-green-500'
                            : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="flex-1">{log.text}</span>
                          <span className="text-xs text-gray-500 ml-2">{log.time}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'patterns' && (
              <div>
                <h3 className="text-xl font-bold mb-4">Behavior Patterns (Sorted by Merge Sort)</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Historical data analyzed using merge sort algorithm to identify interruption patterns
                </p>
                
                <div className="space-y-2">
                  {sortedPatterns.map((pattern, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold">{pattern.behavior}</span>
                        <span className="text-sm text-gray-500">
                          {pattern.interruptionCount} / {pattern.total} events
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all"
                          style={{ width: `${pattern.frequency * 100}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Interruption Rate: {Math.round(pattern.frequency * 100)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div>
                <h3 className="text-xl font-bold mb-4">AI Neural Network Stats</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <div className="text-3xl font-bold text-blue-600">{stats.aiTotal}</div>
                    <div className="text-sm text-gray-600">Predictions Made</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <div className="text-3xl font-bold text-green-600">{stats.aiCorrect}</div>
                    <div className="text-sm text-gray-600">Correct Predictions</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {stats.aiTotal > 0 ? Math.round((stats.aiCorrect / stats.aiTotal) * 100) : 0}%
                    </div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Network Architecture:</h4>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>• Input Layer: 6 features (time one-hot, behavior, frequency)</li>
                    <li>• Hidden Layer: 4 neurons with sigmoid activation</li>
                    <li>• Output Layer: 1 neuron (interruption probability)</li>
                    <li>• Training: 150 samples, 20 epochs</li>
                    <li>• Algorithm: Simple gradient descent</li>
                  </ul>
                </div>

                <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>How it works:</strong> The neural network learns patterns from historical data
                    to predict when interruptions are likely to occur based on the pet's current behavior
                    and time of day. The sorted patterns (from merge sort) help inform the model's predictions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Educational Info */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-bold mb-2">🔄 Queue (FIFO)</h4>
            <p className="text-gray-600">Daily routine behaviors are managed in a queue structure</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-bold mb-2">📚 Stack (LIFO)</h4>
            <p className="text-gray-600">Interruptions are pushed/popped from a stack</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-bold mb-2">🔀 Merge Sort</h4>
            <p className="text-gray-600">Historical data sorted to identify patterns</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetSimulator;