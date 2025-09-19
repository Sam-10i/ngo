import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { sendAdminNotification } from '@/lib/mail'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { message: 'You must be logged in to submit a donation.' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'USER') {
      return NextResponse.json(
        { message: 'Only users can submit donations.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { itemName, quantity, description, ngoId } = body

    // Validation
    if (!itemName || !quantity || !description) {
      return NextResponse.json(
        { message: 'All fields are required.' },
        { status: 400 }
      )
    }

    if (typeof itemName !== 'string' || itemName.trim().length === 0) {
      return NextResponse.json(
        { message: 'Item name must be a valid string.' },
        { status: 400 }
      )
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return NextResponse.json(
        { message: 'Quantity must be a positive integer.' },
        { status: 400 }
      )
    }

    if (typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        { message: 'Description must be a valid string.' },
        { status: 400 }
      )
    }

    // Validate NGO if provided
    if (ngoId && typeof ngoId === 'string' && ngoId.trim() !== '') {
      const ngo = await prisma.nGO.findUnique({
        where: { id: ngoId.trim() }
      })
      
      if (!ngo) {
        return NextResponse.json(
          { message: 'Selected NGO not found.' },
          { status: 400 }
        )
      }
    }

    // Create donation in database
    const donation = await prisma.donation.create({
      data: {
        userId: session.user.id,
        itemName: itemName.trim(),
        quantity: parseInt(quantity),
        description: description.trim(),
        status: 'PENDING',
        ngoId: (ngoId && ngoId.trim() !== '') ? ngoId.trim() : null,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        },
        ngo: {
          select: {
            id: true,
            name: true,
          }
        }
      }
    })

    // Send email notification to admin
    try {
      await sendAdminNotification({
        donorName: donation.user.name || 'Unknown',
        donorEmail: donation.user.email,
        itemName: donation.itemName,
        quantity: donation.quantity,
        description: donation.description,
        donationId: donation.id,
      })
    } catch (emailError) {
      console.error('Failed to send admin notification:', emailError)
      // Don't fail the request if email fails
    }

    return NextResponse.json(
      {
        message: 'Donation submitted successfully!',
        donation: {
          id: donation.id,
          itemName: donation.itemName,
          quantity: donation.quantity,
          status: donation.status,
          createdAt: donation.createdAt,
        }
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Error creating donation:', error)
    return NextResponse.json(
      { message: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let whereClause: any = {}

    // If user is not admin, only show their own donations
    if (session.user.role !== 'ADMIN') {
      whereClause.userId = session.user.id
    }

    // Filter by status if provided
    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      whereClause.status = status
    }

    const donations = await prisma.donation.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        },
        ngo: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: [
        { status: 'asc' }, // PENDING first
        { createdAt: 'desc' }
      ]
    })

    return NextResponse.json({ donations }, { status: 200 })

  } catch (error) {
    console.error('Error fetching donations:', error)
    return NextResponse.json(
      { message: 'An unexpected error occurred.' },
      { status: 500 }
    )
  }
}