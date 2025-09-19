"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle, Package, Users, Heart, MapPin, Building } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamically import map to avoid SSR issues
const GoogleMap = dynamic(() => import('@/components/google-map'), {
  ssr: false,
  loading: () => <div className="h-[400px] bg-gray-100 rounded-lg flex items-center justify-center">Loading map...</div>
})

interface NGO {
  id: string
  name: string
  description: string
  email: string
  address: string | null
  phone: string | null
  website: string | null
  latitude: number
  longitude: number
  city: string
  createdAt: string
}

export default function DonatePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [ngos, setNgos] = useState<NGO[]>([])
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null)
  const [showMap, setShowMap] = useState(false)

  const [formData, setFormData] = useState({
    itemName: '',
    quantity: '',
    description: '',
    ngoId: ''
  })

  // Load NGOs and handle URL parameters
  useEffect(() => {
    // Load NGOs
    fetch('/api/ngos')
      .then(res => res.json())
      .then(data => {
        setNgos(data.ngos || [])
        
        // Handle pre-selected NGO from URL
        const ngoParam = searchParams.get('ngo')
        if (ngoParam && data.ngos) {
          const preSelectedNGO = data.ngos.find((ngo: NGO) => ngo.id === ngoParam)
          if (preSelectedNGO) {
            setSelectedNGO(preSelectedNGO)
            setFormData(prev => ({ ...prev, ngoId: preSelectedNGO.id }))
          }
        }
      })
      .catch(err => console.error('Failed to load NGOs:', err))
  }, [searchParams])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleNGOSelect = (ngoId: string) => {
    const ngo = ngos.find(n => n.id === ngoId)
    setSelectedNGO(ngo || null)
    setFormData(prev => ({ ...prev, ngoId }))
  }

  const handleMapNGOSelect = (ngo: NGO) => {
    setSelectedNGO(ngo)
    setFormData(prev => ({ ...prev, ngoId: ngo.id }))
    setShowMap(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!session?.user?.id) {
      setErrorMessage('You must be logged in to submit a donation.')
      setSubmitStatus('error')
      return
    }

    if (!formData.itemName.trim() || !formData.quantity.trim() || !formData.description.trim()) {
      setErrorMessage('Please fill in all fields.')
      setSubmitStatus('error')
      return
    }

    const quantity = parseInt(formData.quantity)
    if (isNaN(quantity) || quantity <= 0) {
      setErrorMessage('Quantity must be a positive number.')
      setSubmitStatus('error')
      return
    }

    setIsSubmitting(true)
    setSubmitStatus('idle')
    setErrorMessage('')

    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemName: formData.itemName.trim(),
          quantity: quantity,
          description: formData.description.trim(),
          ngoId: formData.ngoId || null,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to submit donation')
      }

      setSubmitStatus('success')
      setFormData({
        itemName: '',
        quantity: '',
        description: '',
        ngoId: ''
      })
      setSelectedNGO(null)

      // Redirect to dashboard after success
      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)

    } catch (error) {
      console.error('Error submitting donation:', error)
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred')
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Make a Donation</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Share your resources with those in need. Every donation makes a difference in someone's life.
        </p>
      </div>

      {/* Impact Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Package className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-sm text-muted-foreground">Items Donated</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Users className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">567</div>
            <p className="text-sm text-muted-foreground">Families Helped</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">89</div>
            <p className="text-sm text-muted-foreground">Active Donors</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Donation Form */}
        <Card>
          <CardHeader>
            <CardTitle>Donation Details</CardTitle>
            <CardDescription>
              Please provide information about what you'd like to donate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitStatus === 'success' && (
              <Alert className="mb-6 border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Thank you! Your donation has been submitted successfully. You'll receive an email confirmation once it's reviewed.
                </AlertDescription>
              </Alert>
            )}

            {submitStatus === 'error' && (
              <Alert className="mb-6 border-red-200 bg-red-50">
                <AlertDescription className="text-red-800">
                  {errorMessage}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* NGO Selection */}
              <div>
                <Label>NGO Selection</Label>
                <div className="space-y-3 mt-2">
                  <Select value={formData.ngoId} onValueChange={handleNGOSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an NGO or leave blank for general pool" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">General Pool (All NGOs can see)</SelectItem>
                      {ngos.map((ngo) => (
                        <SelectItem key={ngo.id} value={ngo.id}>
                          {ngo.name} - {ngo.city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowMap(!showMap)}
                    >
                      <MapPin className="h-4 w-4 mr-1" />
                      {showMap ? 'Hide Map' : 'View NGOs on Map'}
                    </Button>
                    {selectedNGO && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedNGO(null)
                          setFormData(prev => ({ ...prev, ngoId: '' }))
                        }}
                      >
                        Clear Selection
                      </Button>
                    )}
                  </div>
                  
                  {selectedNGO && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Building className="h-5 w-5 text-emerald-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-medium text-emerald-800">{selectedNGO.name}</h4>
                          <p className="text-sm text-emerald-700 mt-1">{selectedNGO.description}</p>
                          <div className="flex items-center gap-2 text-xs text-emerald-600 mt-1">
                            <MapPin className="h-3 w-3" />
                            <span>{selectedNGO.city}</span>
                            {selectedNGO.address && <span>• {selectedNGO.address}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {showMap && (
                    <div className="h-[400px] border rounded-lg overflow-hidden">
                      <GoogleMap
                        ngos={ngos}
                        selectedNGO={selectedNGO}
                        onNGOSelect={handleMapNGOSelect}
                        showNGOs={true}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="itemName">Item Name *</Label>
                <Input
                  id="itemName"
                  name="itemName"
                  placeholder="e.g., Winter clothes, Books, Toys"
                  value={formData.itemName}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  placeholder="e.g., 5"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Please describe the condition, size, or any other relevant details about your donation..."
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Donation'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Donation Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle>Donation Guidelines</CardTitle>
            <CardDescription>
              Please review these guidelines before submitting your donation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-700 mb-2">✅ We Accept:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Clean, gently used clothing</li>
                <li>• Books and educational materials</li>
                <li>• Toys in good condition</li>
                <li>• Non-perishable food items</li>
                <li>• Household items and appliances</li>
                <li>• Medical supplies and equipment</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-red-700 mb-2">❌ We Cannot Accept:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Damaged or broken items</li>
                <li>• Expired food or medications</li>
                <li>• Used underwear or socks</li>
                <li>• Weapons or dangerous items</li>
                <li>• Items with safety recalls</li>
              </ul>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">📋 Next Steps:</h4>
              <ol className="text-sm space-y-1 text-blue-700">
                <li>1. Submit this form</li>
                <li>2. Wait for email confirmation</li>
                <li>3. We'll contact you about pickup/drop-off</li>
                <li>4. Your donation helps families in need!</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
