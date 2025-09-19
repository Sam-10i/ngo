import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // First, get the admin's NGO
    const ngo = await prisma.nGO.findUnique({
      where: {
        adminId: session.user.id
      }
    })

    if (!ngo) {
      return NextResponse.json({ error: "NGO not found" }, { status: 404 })
    }

    // Fetch donations for this NGO
    const donations = await prisma.donation.findMany({
      where: {
        ngoId: ngo.id
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        ngo: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Fetch pool donations (donations without NGO assignment)
    const poolDonations = await prisma.donation.findMany({
      where: {
        ngoId: null,
        status: "PENDING" // Only show pending pool donations
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate statistics
    const stats = {
      totalDonations: donations.length,
      pendingDonations: donations.filter(d => d.status === "PENDING").length,
      approvedDonations: donations.filter(d => d.status === "APPROVED").length,
      rejectedDonations: donations.filter(d => d.status === "REJECTED").length,
      poolDonations: poolDonations.length
    }

    return NextResponse.json({
      donations,
      poolDonations,
      stats
    })

  } catch (error) {
    console.error("Error fetching admin donations:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}