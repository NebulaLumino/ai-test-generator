'use client';

import { useState } from 'react';

export default function Home() {
  const [code, setCode] = useState('');
  const [testFramework, setTestFramework] = useState('jest');
  const [language, setLanguage] = useState('typescript');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setOutput('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, testFramework, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-green-400 mb-3">🧪 AI Test Case Generator</h1>
          <p className="text-gray-400 text-lg">Paste a function and get comprehensive test cases in seconds</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Function / Code</label>
            <textarea
              className="w-full h-72 bg-gray-800 border border-gray-700 rounded-xl p-4 text-gray-100 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder={'Paste your function here...\n\nExample:\nexport function add(a: number, b: number): number {\n  return a + b;\n}\n\nexport function divide(a: number, b: number): number {\n  if (b === 0) throw new Error("Division by zero");\n  return a / b;\n}'}
              value={code}
              onChange={e => setCode(e.target.value)}
            />
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
              <select
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                <option value="typescript">TypeScript</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="rust">Rust</option>
                <option value="go">Go</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Test Framework</label>
              <select
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={testFramework}
                onChange={e => setTestFramework(e.target.value)}
              >
                <option value="jest">Jest</option>
                <option value="vitest">Vitest</option>
                <option value="mocha">Mocha + Chai</option>
                <option value="pytest">pytest</option>
                <option value="unittest">unittest (Python)</option>
                <option value="rspec">RSpec</option>
                <option value="testing_library">React Testing Library</option>
              </select>
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading || !code.trim()}
              className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {loading ? '⏳ Generating tests...' : '🧪 Generate Test Cases'}
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </div>
        </div>

        {output && (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-green-400">Generated Tests</h2>
              <button
                onClick={copyOutput}
                className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-2 rounded-lg text-sm transition-colors"
              >
                📋 Copy
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-sm text-gray-200 font-mono bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
              {output}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
