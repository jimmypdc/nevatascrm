"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CalendarDays, 
  Users, 
  DollarSign, 
  CheckCircle, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Phone,
  Mail,
  Bot,
  Plus,
  Activity
} from "lucide-react";

export function DashboardOverview() {
  // In a real app, these would come from API calls
  const stats = [
    {
      title: "Total Revenue",
      value: "$124,250",
      change: "+12.5%",
      changeType: "positive" as const,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Active Deals",
      value: "23",
      change: "+3",
      changeType: "positive" as const,
      icon: TrendingUp,
      color: "text-blue-600",
    },
    {
      title: "New Contacts",
      value: "156",
      change: "+8.2%",
      changeType: "positive" as const,
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Tasks Due",
      value: "7",
      change: "-2",
      changeType: "negative" as const,
      icon: CheckCircle,
      color: "text-orange-600",
    },
  ];

  const recentActivities = [
    {
      id: 1,
      type: "call",
      title: "Called John Smith at TechCorp",
      description: "Discussed Q4 requirements and budget approval",
      time: "2 hours ago",
      contact: "John Smith",
      company: "TechCorp",
      status: "completed",
    },
    {
      id: 2,
      type: "email",
      title: "Sent proposal to Sarah Johnson",
      description: "Enterprise package proposal for 500 users",
      time: "4 hours ago",
      contact: "Sarah Johnson", 
      company: "StartupCo",
      status: "sent",
    },
    {
      id: 3,
      type: "meeting",
      title: "Product demo with Mike Brown",
      description: "Showcased new AI features and automation",
      time: "Yesterday",
      contact: "Mike Brown",
      company: "InnovateInc",
      status: "completed",
    },
  ];

  const aiSuggestions = [
    {
      id: 1,
      title: "Follow up with TechCorp",
      description: "John Smith hasn't responded to your proposal. Consider a follow-up call.",
      priority: "high",
      confidence: 85,
    },
    {
      id: 2,
      title: "Upsell opportunity at StartupCo", 
      description: "Sarah Johnson mentioned team growth. Suggest premium features.",
      priority: "medium",
      confidence: 72,
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "call": return Phone
      case "email": return Mail
      case "meeting": return Users
      default: return Activity
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200"
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low": return "bg-green-100 text-green-800 border-green-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center text-xs text-gray-600">
                {stat.changeType === "positive" ? (
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                )}
                <span
                  className={
                    stat.changeType === "positive" ? "text-green-600" : "text-red-600"
                  }
                >
                  {stat.change}
                </span>
                <span className="ml-1">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities - Takes 2 columns */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                  Your latest interactions and updates
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Activity
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => {
                  const ActivityIcon = getActivityIcon(activity.type);
                  return (
                    <div key={activity.id} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                          <ActivityIcon className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {activity.description}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-gray-400">
                          <span>{activity.contact}</span>
                          <span>•</span>
                          <span>{activity.company}</span>
                          <span>•</span>
                          <span>{activity.time}</span>
                        </div>
                      </div>
                      <Badge
                        variant={activity.status === "completed" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {activity.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6">
                <Button variant="outline" className="w-full">
                  View All Activities
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Sidebar */}
        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center">
                  <Bot className="h-5 w-5 mr-2 text-blue-600" />
                  AI Insights
                </CardTitle>
                <CardDescription>
                  Smart recommendations
                </CardDescription>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Beta
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {aiSuggestions.map((suggestion) => (
                  <div key={suggestion.id} className="p-3 bg-gray-50 rounded-lg border">
                    <p className="text-sm font-medium text-gray-900">
                      {suggestion.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {suggestion.description}
                    </p>
                    <div className="flex items-center mt-2 space-x-2">
                      <Badge
                        variant="outline"
                        className={getPriorityColor(suggestion.priority)}
                      >
                        {suggestion.priority}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {suggestion.confidence}% confidence
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button variant="outline" className="w-full">
                  View More Insights
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Pipeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Overview</CardTitle>
          <CardDescription>
            Deal progress by stage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { stage: "Lead", count: 15, value: "$125K", color: "bg-gray-100" },
              { stage: "Qualified", count: 8, value: "$280K", color: "bg-blue-100" },
              { stage: "Proposal", count: 4, value: "$180K", color: "bg-yellow-100" },
              { stage: "Negotiation", count: 3, value: "$95K", color: "bg-green-100" },
            ].map((stage) => (
              <div key={stage.stage} className={`p-4 rounded-lg ${stage.color}`}>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-900">{stage.stage}</p>
                  <p className="text-2xl font-bold mt-2">{stage.count}</p>
                  <p className="text-sm text-gray-600">deals</p>
                  <p className="text-lg font-semibold text-green-600 mt-1">{stage.value}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}