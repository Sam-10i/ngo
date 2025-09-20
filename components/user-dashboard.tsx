"use client"

import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, Calendar, Settings, TrendingUp, LogOut } from "lucide-react"
import Link from "next/link"
import { SimpleLogoutButton } from "@/components/logout-options"
import { EmergencyLogout, SessionDebugInfo } from "@/components/emergency-logout"

export function UserDashboard() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    return null
  }

  const user = session?.user
  const userInitials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.image || ""} alt={user?.name || "User"} />
              <AvatarFallback className="text-lg font-semibold bg-primary text-primary-foreground">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {user?.name?.split(' ')[0] || 'Friend'}! 👋
              </h1>
              <p className="text-muted-foreground">
                Ready to make a difference in your community?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link href="/profile">
                <Settings className="h-4 w-4 mr-2" />
                Profile
              </Link>
            </Button>
            <SimpleLogoutButton variant="outline" size="sm" showIcon={true} text="Sign Out" />
          </div>
        </div>
        <Badge variant="secondary" className="mb-4">
          <Heart className="h-3 w-3 mr-1" />
          Active Supporter
        </Badge>
      </div>

      {/* Dashboard Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* My Impact */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Impact</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">$1,250</div>
            <p className="text-xs text-muted-foreground">Total donated this year</p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Projects supported</span>
                <span className="font-medium">5</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Lives impacted</span>
                <span className="font-medium">~127</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Projects</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">3</div>
            <p className="text-xs text-muted-foreground">Active projects you're following</p>
            <div className="mt-4">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/projects">View All Projects</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">2</div>
            <p className="text-xs text-muted-foreground">Upcoming volunteer events</p>
            <div className="mt-4 space-y-1">
              <p className="text-xs font-medium">Beach Cleanup - March 25</p>
              <p className="text-xs font-medium">Food Drive - April 2</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            What would you like to do today?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button asChild className="h-24 flex-col space-y-2">
              <Link href="/donate">
                <Heart className="h-6 w-6" />
                <span>Donate Now</span>
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-24 flex-col space-y-2">
              <Link href="/projects">
                <Users className="h-6 w-6" />
                <span>Find Projects</span>
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-24 flex-col space-y-2">
              <Link href="/map">
                <Calendar className="h-6 w-6" />
                <span>Find Events</span>
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-24 flex-col space-y-2">
              <Link href="/profile">
                <Settings className="h-6 w-6" />
                <span>Profile</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Debug Section - Remove in production */}
      <div className="mt-8 space-y-4">
        <SessionDebugInfo />
        <EmergencyLogout />
      </div>
    </div>
  )
}
