"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Search, 
  Filter, 
  Plus, 
  Mail, 
  Phone, 
  Building2, 
  Star,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Bot,
  MessageSquare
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

// Mock data - in a real app this would come from your API
const mockContacts = [
  {
    id: "1",
    firstName: "John",
    lastName: "Smith", 
    email: "john.smith@techcorp.com",
    phone: "(555) 123-4567",
    company: "TechCorp Solutions",
    title: "VP of Engineering",
    leadScore: 85,
    tags: ["Enterprise", "Hot Lead"],
    lastActivity: "2 hours ago",
    status: "Active",
    avatar: null,
  },
  {
    id: "2",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.j@startupco.io", 
    phone: "(555) 987-6543",
    company: "StartupCo",
    title: "CEO",
    leadScore: 92,
    tags: ["Startup", "Decision Maker"],
    lastActivity: "4 hours ago",
    status: "Active",
    avatar: null,
  },
  {
    id: "3",
    firstName: "Mike",
    lastName: "Brown",
    email: "mike.brown@innovate.com",
    phone: "(555) 456-7890",
    company: "InnovateInc",
    title: "CTO",
    leadScore: 78,
    tags: ["Technology", "Warm Lead"],
    lastActivity: "Yesterday",
    status: "Active",
    avatar: null,
  },
  {
    id: "4",
    firstName: "Lisa",
    lastName: "Davis",
    email: "l.davis@globaltech.com",
    phone: "(555) 234-5678",
    company: "GlobalTech Ltd",
    title: "Head of Operations", 
    leadScore: 65,
    tags: ["Enterprise"],
    lastActivity: "2 days ago",
    status: "Active",
    avatar: null,
  },
  {
    id: "5",
    firstName: "Alex",
    lastName: "Chen",
    email: "alex@techflow.com",
    phone: "(555) 345-6789",
    company: "TechFlow Systems",
    title: "Product Manager",
    leadScore: 71,
    tags: ["SaaS", "Mid-Market"],
    lastActivity: "3 days ago",
    status: "Active",
    avatar: null,
  },
]

const getLeadScoreColor = (score: number) => {
  if (score >= 80) return "bg-green-100 text-green-800 border-green-200"
  if (score >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-200"
  return "bg-red-100 text-red-800 border-red-200"
}

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`
}

export function ContactsView() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredContacts = mockContacts.filter(contact => {
    const matchesSearch = 
      contact.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search contacts..."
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
            Add Contact
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Contacts</CardDescription>
            <CardTitle className="text-2xl">{mockContacts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Hot Leads</CardDescription>
            <CardTitle className="text-2xl text-green-600">
              {mockContacts.filter(c => c.leadScore >= 80).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active This Week</CardDescription>
            <CardTitle className="text-2xl text-blue-600">
              {mockContacts.filter(c => c.lastActivity.includes("hour") || c.lastActivity.includes("Yesterday")).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Lead Score</CardDescription>
            <CardTitle className="text-2xl text-purple-600">
              {Math.round(mockContacts.reduce((sum, c) => sum + c.leadScore, 0) / mockContacts.length)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Contacts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Contacts</CardTitle>
          <CardDescription>
            Manage and view all your contacts and leads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Lead Score</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContacts.map((contact) => (
                <TableRow key={contact.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={contact.avatar || ""} />
                        <AvatarFallback>
                          {getInitials(contact.firstName, contact.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900">
                          {contact.firstName} {contact.lastName}
                        </p>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Mail className="h-3 w-3" />
                          <span>{contact.email}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Phone className="h-3 w-3" />
                          <span>{contact.phone}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{contact.company}</p>
                        <p className="text-sm text-gray-500">{contact.title}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="outline" 
                        className={getLeadScoreColor(contact.leadScore)}
                      >
                        {contact.leadScore}
                      </Badge>
                      {contact.leadScore >= 80 && (
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {contact.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">{contact.lastActivity}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MessageSquare className="h-4 w-4" />
                      </Button>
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
                            Edit Contact
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Bot className="h-4 w-4 mr-2" />
                            AI Summary
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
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