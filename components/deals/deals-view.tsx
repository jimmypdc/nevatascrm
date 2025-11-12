"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Search, 
  Filter, 
  Plus, 
  DollarSign,
  TrendingUp,
  Calendar,
  Building2,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Bot
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

// Mock deals data
const mockDeals = [
  {
    id: "1",
    title: "Enterprise Software License",
    company: "TechCorp Solutions",
    contact: "John Smith",
    value: 45000,
    stage: "NEGOTIATION",
    probability: 75,
    closeDate: "2024-12-15",
    status: "ACTIVE",
    description: "Annual enterprise license for 500 users",
    lastActivity: "2 hours ago",
  },
  {
    id: "2", 
    title: "Annual Support Contract",
    company: "StartupCo",
    contact: "Sarah Johnson",
    value: 12500,
    stage: "PROPOSAL",
    probability: 60,
    closeDate: "2024-11-30",
    status: "ACTIVE",
    description: "12-month premium support package",
    lastActivity: "4 hours ago",
  },
  {
    id: "3",
    title: "Implementation Services", 
    company: "GlobalTech Ltd",
    contact: "Lisa Davis",
    value: 28750,
    stage: "QUALIFIED", 
    probability: 40,
    closeDate: "2024-12-31",
    status: "ACTIVE",
    description: "Professional services for platform migration",
    lastActivity: "Yesterday",
  },
  {
    id: "4",
    title: "Premium Plan Upgrade",
    company: "InnovateInc",
    contact: "Mike Brown",
    value: 8900,
    stage: "CLOSED_WON",
    probability: 100,
    closeDate: "2024-11-01",
    status: "WON",
    description: "Upgrade from basic to premium tier",
    lastActivity: "2 weeks ago",
  },
  {
    id: "5",
    title: "Consulting Package",
    company: "TechFlow Systems", 
    contact: "Alex Chen",
    value: 15000,
    stage: "LEAD",
    probability: 25,
    closeDate: "2025-01-15",
    status: "ACTIVE",
    description: "6-month strategic consulting engagement",
    lastActivity: "3 days ago",
  },
]

const stageColors = {
  LEAD: "bg-gray-100 text-gray-800 border-gray-200",
  QUALIFIED: "bg-blue-100 text-blue-800 border-blue-200", 
  PROPOSAL: "bg-yellow-100 text-yellow-800 border-yellow-200",
  NEGOTIATION: "bg-orange-100 text-orange-800 border-orange-200",
  CLOSED_WON: "bg-green-100 text-green-800 border-green-200",
  CLOSED_LOST: "bg-red-100 text-red-800 border-red-200",
}

const stageLabels = {
  LEAD: "Lead",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal", 
  NEGOTIATION: "Negotiation",
  CLOSED_WON: "Closed Won",
  CLOSED_LOST: "Closed Lost",
}

const getProbabilityColor = (probability: number) => {
  if (probability >= 75) return "text-green-600"
  if (probability >= 50) return "text-yellow-600"
  if (probability >= 25) return "text-orange-600"
  return "text-red-600"
}

const getInitials = (name: string) => {
  return name.split(" ").map(n => n.charAt(0)).join("")
}

export function DealsView() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredDeals = mockDeals.filter(deal => {
    const matchesSearch = 
      deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.contact.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesSearch
  })

  // Calculate stats
  const totalValue = mockDeals.reduce((sum, deal) => sum + deal.value, 0)
  const wonDeals = mockDeals.filter(deal => deal.stage === "CLOSED_WON")
  const activeDeals = mockDeals.filter(deal => deal.status === "ACTIVE")
  const avgDealSize = totalValue / mockDeals.length

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search deals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Bot className="h-4 w-4 mr-2" />
            AI Insights
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Deal
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Pipeline Value</CardDescription>
            <CardTitle className="text-2xl text-green-600">
              ${totalValue.toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Won Deals</CardDescription>
            <CardTitle className="text-2xl text-blue-600">
              {wonDeals.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Deals</CardDescription>
            <CardTitle className="text-2xl text-orange-600">
              {activeDeals.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Deal Size</CardDescription>
            <CardTitle className="text-2xl text-purple-600">
              ${Math.round(avgDealSize).toLocaleString()}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Pipeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline Overview</CardTitle>
          <CardDescription>
            Deal distribution by stage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(stageLabels).map(([stage, label]) => {
              const dealsInStage = mockDeals.filter(deal => deal.stage === stage)
              const stageValue = dealsInStage.reduce((sum, deal) => sum + deal.value, 0)
              
              return (
                <div key={stage} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-600">{label}</p>
                  <p className="text-2xl font-bold mt-1">{dealsInStage.length}</p>
                  <p className="text-sm text-green-600 font-medium">
                    ${stageValue.toLocaleString()}
                  </p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Deals Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Deals</CardTitle>
          <CardDescription>
            Manage your sales opportunities and pipeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Deal</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Probability</TableHead>
                <TableHead>Close Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeals.map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{deal.title}</p>
                      <p className="text-sm text-gray-500">{deal.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Building2 className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{deal.company}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(deal.contact)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{deal.contact}</p>
                        <p className="text-xs text-gray-500">
                          Last activity: {deal.lastActivity}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <span className="font-medium text-gray-900">
                        {deal.value.toLocaleString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={stageColors[deal.stage as keyof typeof stageColors]}
                    >
                      {stageLabels[deal.stage as keyof typeof stageLabels]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 bg-blue-600 rounded-full"
                          style={{ width: `${deal.probability}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getProbabilityColor(deal.probability)}`}>
                        {deal.probability}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(deal.closeDate).toLocaleDateString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Deal
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Bot className="h-4 w-4 mr-2" />
                          AI Summary
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <TrendingUp className="h-4 w-4 mr-2" />
                          Move Stage
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}