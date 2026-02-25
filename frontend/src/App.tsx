import { useState } from 'react'
import axios from 'axios'

interface Issue {
  type: string
  severity: string
  line: number | null
  message: string
  suggestion: string
}

const LANGUAGES = [
  { id: 'python', name: 'Python' },
  { id: 'javascript', name: 'JavaScript' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'go', name: 'Go' },
  { id: 'java', name: 'Java' },
]

function App() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('python')
  const [issues, setIssues] = useState<Issue[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleReview = async () => {
    if (!code.trim()) return
    
    setIsLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/review', {
        code,
        language
      })
      setIssues(response.data.issues || [])
    } catch (error) {
      console.error('Review error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-700 border-red-300'
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      default: return 'bg-blue-100 text-blue-700 border-blue-300'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return '🐛'
      case 'security': return '🔒'
      case 'optimization': return '⚡'
      default: return '💡'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">
            💻 CodeBuddy - AI编程伴侣
          </h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 代码输入 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium text-gray-700">代码输入</h2>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-300"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="粘贴您的代码..."
              className="w-full h-96 px-4 py-3 font-mono text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
            <button
              onClick={handleReview}
              disabled={isLoading || !code.trim()}
              className="mt-4 w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors"
            >
              {isLoading ? '审查中...' : '🔍 开始审查'}
            </button>
          </div>

          {/* 审查结果 */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h2 className="font-medium text-gray-700 mb-4">
              审查结果 {issues.length > 0 && `(${issues.length}个问题)`}
            </h2>
            
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
              </div>
            ) : issues.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                <div className="text-4xl mb-4">✅</div>
                <p>暂无问题，点击开始审查</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {issues.map((issue, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl">{getTypeIcon(issue.type)}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium capitalize">{issue.type}</span>
                          {issue.line && (
                            <span className="text-xs bg-white/50 px-2 py-0.5 rounded">
                              第{issue.line}行
                            </span>
                          )}
                        </div>
                        <p className="text-sm">{issue.message}</p>
                        {issue.suggestion && (
                          <p className="text-xs mt-2 opacity-75">
                            💡 建议: {issue.suggestion}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
