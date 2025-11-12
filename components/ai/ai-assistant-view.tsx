"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { 
  Bot, 
  Brain,
  Sparkles,
  MessageSquare,
  TrendingUp,
  Target,
  Mail,
  FileText,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
  RefreshCw,
  ChevronRight
} from "lucide-react"

const aiTools = [
  {
    id: "summarize",
    title: "Smart Summarization",
    description: "Get AI-powered summaries of contacts, deals, and activities",
    icon: FileText,
    color: "bg-blue-100 text-blue-600",
    endpoint: "/api/ai/summarize",
    examples: [
      "Summarize contact: John Smith",
      "Summarize all activities for TechCorp deal",
      "Create summary of this week's meetings"
    ]
  },
  {
    id: "next-action",
    title: "Next Actions",
    description: "Get intelligent recommendations for your next steps",
    icon: Zap,
    color: "bg-green-100 text-green-600", 
    endpoint: "/api/ai/next-action",
    examples: [
      "What should I do next for the TechCorp deal?",
      "Next actions for John Smith contact",
      "Follow-up recommendations for stalled deals"
    ]
  },
  {
    id: "draft-reply",
    title: "Email Assistant",
    description: "Draft professional emails with AI assistance",
    icon: Mail,
    color: "bg-purple-100 text-purple-600",
    endpoint: "/api/ai/draft-reply", 
    examples: [
      "Draft a follow-up email for proposal",
      "Write a thank you note after demo",
      "Compose a contract renewal reminder"
    ]
  },
  {
    id: "score-lead",
    title: "Lead Scoring",
    description: "Automatically score and prioritize your leads",
    icon: Target,
    color: "bg-orange-100 text-orange-600",
    endpoint: "/api/ai/score-lead",
    examples: [
      "Score lead: Sarah Johnson",
      "Analyze contact engagement level", 
      "Prioritize hot leads this week"
    ]
  }
]

const recentInsights = [
  {
    id: 1,
    type: "opportunity",
    title: "High-value upsell opportunity detected",
    description: "TechCorp has shown 3x increased engagement. Consider proposing enterprise features.",
    confidence: 87,
    action: "Schedule upsell call",
    time: "2 hours ago"
  },
  {
    id: 2, 
    type: "warning",
    title: "Deal at risk: GlobalTech contract",
    description: "No contact for 7 days. Last interaction showed pricing concerns.",
    confidence: 92,
    action: "Send pricing clarification",
    time: "4 hours ago"
  },
  {
    id: 3,
    type: "success",
    title: "Perfect timing for follow-up",
    description: "StartupCo just announced funding round. Great time to pitch premium plan.",
    confidence: 78,
    action: "Send congratulations + proposal",
    time: "Yesterday"
  }
]

const getInsightIcon = (type: string) => {
  switch (type) {
    case "opportunity": return TrendingUp
    case "warning": return AlertCircle  
    case "success": return CheckCircle
    default: return Brain
  }
}

const getInsightColor = (type: string) => {
  switch (type) {
    case "opportunity": return "bg-blue-50 border-blue-200 text-blue-800"
    case "warning": return "bg-red-50 border-red-200 text-red-800"
    case "success": return "bg-green-50 border-green-200 text-green-800"
    default: return "bg-gray-50 border-gray-200 text-gray-800"
  }
}

export function AIAssistantView() {
  const [selectedTool, setSelectedTool] = useState("")
  const [inputText, setInputText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState("")

  const handleToolAction = async (tool: typeof aiTools[0]) => {
    if (!inputText.trim()) return
    
    setIsLoading(true)
    setResponse("")
    
    // Simulate AI API call - in real app, call the actual endpoint
    setTimeout(() => {
      const mockResponses = {
        summarize: "📝 **Summary**: John Smith from TechCorp is a high-value prospect with 85% lead score. Recent activities show strong engagement with 3 meetings this month. Next steps: Schedule pricing discussion and send enterprise feature overview.",
        "next-action": "🎯 **Recommended Actions**:\n1. **High Priority**: Follow up on pricing questions (within 24 hours)\n2. Schedule technical demo with their dev team\n3. Send case study from similar company\n4. Prepare enterprise proposal draft",
        "draft-reply": "📧 **Suggested Email**:\n\nSubject: Re: Enterprise Features Discussion\n\nHi John,\n\nThank you for the productive meeting yesterday. I'm excited about the potential to support TechCorp's growth with our enterprise solution.\n\nAs discussed, I'm attaching the enterprise feature overview and pricing structure. The ROI calculator shows potential savings of $180K annually for your use case.\n\nWould next Tuesday at 2 PM work for a technical deep-dive with your development team?\n\nBest regards,",
        "score-lead": "🎯 **Lead Score: 87/100** (Hot Lead)\n\n**Strengths**: High engagement rate, decision maker role, enterprise company size, active in trials\n\n**Key Factors**: \n- 3 meetings in 2 weeks (+15 pts)\n- Enterprise company size (+20 pts) \n- Budget authority confirmed (+25 pts)\n\n**Recommendation**: Pursue aggressively - high conversion probability"
      }
      
      setResponse(mockResponses[tool.id as keyof typeof mockResponses] || "AI response would appear here...")
      setIsLoading(false)
    }, 2000)
  }

  return (
    <div className="space-y-6">
      {/* AI Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {aiTools.map((tool) => (
          <Card 
            key={tool.id} 
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedTool === tool.id ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => setSelectedTool(tool.id)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${tool.color}`}>
                  <tool.icon className="h-6 w-6" />
                </div>
                <Badge variant="secondary">AI</Badge>
              </div>
              <CardTitle className="text-lg">{tool.title}</CardTitle>
              <CardDescription className="text-sm">
                {tool.description}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Interaction Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bot className="h-5 w-5 mr-2 text-blue-600" />
                AI Assistant
              </CardTitle>
              <CardDescription>
                {selectedTool 
                  ? `Using ${aiTools.find(t => t.id === selectedTool)?.title}` 
                  : "Select an AI tool above to get started"
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedTool && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Your Request
                    </label>
                    <Textarea
                      placeholder={`Try: ${aiTools.find(t => t.id === selectedTool)?.examples[0]}`}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      onClick={() => handleToolAction(aiTools.find(t => t.id === selectedTool)!)}
                      disabled={isLoading || !inputText.trim()}
                      className="flex-1"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Generate Response
                        </>
                      )}
                    </Button>
                  </div>

                  {response && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-center mb-3">
                        <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-700">AI Response</span>
                      </div>
                      <div className="prose prose-sm max-w-none">
                        {response.split('\n').map((line, i) => (
                          <p key={i} className="mb-2 text-gray-800">
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedTool && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-600 mb-2">Try these examples:</p>
                      <div className="space-y-1">
                        {aiTools.find(t => t.id === selectedTool)?.examples.map((example, i) => (
                          <button
                            key={i}
                            onClick={() => setInputText(example)}
                            className="block text-left text-sm text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {!selectedTool && (
                <div className="text-center py-12 text-gray-500">
                  <Bot className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">Select an AI Tool</h3>
                  <p>Choose one of the AI tools above to get started with intelligent assistance.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Sidebar */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-purple-600" />
                Recent Insights
              </CardTitle>
              <CardDescription>
                AI-generated recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInsights.map((insight) => {
                  const InsightIcon = getInsightIcon(insight.type)
                  return (
                    <div 
                      key={insight.id} 
                      className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}
                    >
                      <div className="flex items-start space-x-3">
                        <InsightIcon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h4 className="text-sm font-medium mb-1">
                            {insight.title}
                          </h4>
                          <p className="text-sm opacity-90 mb-2">
                            {insight.description}
                          </p>
                          <div className="flex items-center justify-between text-xs">
                            <span className="opacity-75">{insight.confidence}% confidence</span>
                            <span className="opacity-75">{insight.time}</span>
                          </div>
                          <Button variant="outline" size="sm" className="mt-2 w-full">
                            {insight.action}
                            <ChevronRight className="h-3 w-3 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              
              <div className="mt-6">
                <Button variant="outline" className="w-full">
                  View All Insights
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* AI Usage Stats */}
      <Card>
        <CardHeader>
          <CardTitle>AI Usage Analytics</CardTitle>
          <CardDescription>
            Track your AI assistant usage and productivity gains
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <MessageSquare className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-600">47</p>
              <p className="text-sm text-gray-600">AI Requests This Month</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Clock className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">12.5hrs</p>
              <p className="text-sm text-gray-600">Time Saved</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-purple-600">23%</p>
              <p className="text-sm text-gray-600">Productivity Increase</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Target className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-600">8</p>
              <p className="text-sm text-gray-600">Deals Accelerated</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}