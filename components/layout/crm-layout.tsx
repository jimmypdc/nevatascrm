"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Target, 
  CheckSquare, 
  Calendar,
  Settings,
  Bell,
  Search,
  Menu,
  Bot,
  TrendingUp,
  Mail,
  Phone,
  LogOut,
  User,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { usePermissions } from "@/components/auth/role-guard"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Contacts", href: "/contacts", icon: Users },
  { name: "Companies", href: "/companies", icon: Building2 },
  { name: "Deals", href: "/deals", icon: Target },
  { name: "Activities", href: "/activities", icon: CheckSquare },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "AI Assistant", href: "/ai", icon: Bot },
  { name: "Settings", href: "/settings", icon: Settings },
]

const quickActions = [
  { name: "New Contact", icon: Users, color: "bg-blue-100 text-blue-600" },
  { name: "New Deal", icon: Target, color: "bg-green-100 text-green-600" },
  { name: "Send Email", icon: Mail, color: "bg-purple-100 text-purple-600" },
  { name: "Log Call", icon: Phone, color: "bg-orange-100 text-orange-600" },
]

interface CrmLayoutProps {
  children: React.ReactNode
}

function UserMenu() {
  const { data: session } = useSession()
  const permissions = usePermissions()

  if (!session?.user) {
    return (
      <Link href="/signin">
        <Button variant="outline" size="sm">
          Sign In
        </Button>
      </Link>
    )
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={session.user.image || ""} alt={session.user.name || ""} />
            <AvatarFallback>
              {session.user.name?.charAt(0)?.toUpperCase() || 
               session.user.email?.charAt(0)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {session.user.name || "User"}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {session.user.email}
            </p>
            {permissions.role && (
              <Badge variant="secondary" className="w-fit text-xs">
                {permissions.role}
              </Badge>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings/profile">
            <User className="mr-2 h-4 w-4" />
            Profile
          </Link>
        </DropdownMenuItem>
        {permissions.canViewSettings && (
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function CrmLayout({ children }: CrmLayoutProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex w-72 flex-col">
          <div className="flex min-h-0 flex-1 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
            <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
              {/* Logo */}
              <div className="flex flex-shrink-0 items-center px-4">
                <div className="flex items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">
                    NevatasCRM
                  </span>
                </div>
              </div>

              {/* Search */}
              <div className="mt-6 px-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Navigation */}
              <nav className="mt-6 flex-1 space-y-1 px-2">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        isActive
                          ? "bg-indigo-50 border-r-2 border-indigo-600 text-indigo-600 dark:bg-indigo-900/50"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800",
                        "group flex items-center px-2 py-2 text-sm font-medium rounded-md"
                      )}
                    >
                      <item.icon
                        className={cn(
                          isActive
                            ? "text-indigo-600"
                            : "text-gray-400 group-hover:text-gray-500 dark:text-gray-500",
                          "mr-3 h-5 w-5 flex-shrink-0"
                        )}
                      />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>

              {/* Quick Actions */}
              <div className="mt-6 px-2">
                <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Quick Actions
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.name}
                      className="flex flex-col items-center rounded-lg p-3 text-xs font-medium transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <div className={cn("rounded-full p-2 mb-1", action.color)}>
                        <action.icon className="h-4 w-4" />
                      </div>
                      <span className="text-gray-600 dark:text-gray-300">
                        {action.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* User Profile */}
            <div className="flex flex-shrink-0 border-t border-gray-200 p-4 dark:border-gray-800">
              <div className="flex items-center">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/placeholder-avatar.jpg" alt="User" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    John Doe
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Sales Manager
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <div className="flex flex-1 flex-col lg:hidden">
          <div className="flex h-16 flex-shrink-0 items-center border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-950">
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="lg:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <div className="ml-4 flex items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">
                NevatasCRM
              </span>
            </div>
            <div className="ml-auto flex items-center">
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <SheetContent side="left" className="w-72 p-0">
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center px-4 border-b">
              <div className="flex items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <span className="ml-3 text-xl font-bold">NevatasCRM</span>
              </div>
            </div>
            <ScrollArea className="flex-1 p-4">
              <nav className="space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        isActive
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                        "group flex items-center px-2 py-2 text-sm font-medium rounded-md"
                      )}
                    >
                      <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Desktop Header */}
        <div className="hidden lg:flex h-16 flex-shrink-0 border-b border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-950">
          <div className="flex flex-1 items-center justify-between">
            <div>
              {/* Page title will be added by individual pages */}
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                Online
              </Badge>
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5" />
              </Button>
              <UserMenu />
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
      </div>
    </div>
  )
}