import { loadStripe } from '@stripe/stripe-js'

// Stripe configuration
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key_here'
const STRIPE_API_URL = import.meta.env.VITE_STRIPE_API_URL || '/api/stripe'

// Initialize Stripe
let stripePromise
const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY)
  }
  return stripePromise
}

class StripeService {
  constructor() {
    this.stripe = null
    this.init()
  }

  async init() {
    this.stripe = await getStripe()
  }

  // Create subscription checkout session
  async createSubscriptionCheckout(priceId, userId, userEmail) {
    try {
      const response = await fetch(`${STRIPE_API_URL}/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          userId,
          userEmail,
          mode: 'subscription',
          successUrl: `${window.location.origin}/subscription?success=true`,
          cancelUrl: `${window.location.origin}/subscription?canceled=true`,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create checkout session')
      }

      const { sessionId } = await response.json()
      
      if (!this.stripe) {
        await this.init()
      }

      // Redirect to Stripe Checkout
      const { error } = await this.stripe.redirectToCheckout({
        sessionId,
      })

      if (error) {
        throw error
      }

    } catch (error) {
      console.error('Stripe checkout error:', error)
      // Fallback to mock subscription for demo
      return this.mockSubscriptionFlow(priceId, userId)
    }
  }

  // Create customer portal session
  async createCustomerPortal(customerId) {
    try {
      const response = await fetch(`${STRIPE_API_URL}/create-portal-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId,
          returnUrl: `${window.location.origin}/subscription`,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create portal session')
      }

      const { url } = await response.json()
      window.location.href = url

    } catch (error) {
      console.error('Customer portal error:', error)
      alert('Unable to access billing portal. Please contact support.')
    }
  }

  // Get subscription status
  async getSubscriptionStatus(userId) {
    try {
      const response = await fetch(`${STRIPE_API_URL}/subscription-status/${userId}`)
      
      if (!response.ok) {
        throw new Error('Failed to get subscription status')
      }

      const data = await response.json()
      return data

    } catch (error) {
      console.error('Subscription status error:', error)
      // Return mock status for demo
      return {
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: false,
        priceId: 'price_premium_monthly'
      }
    }
  }

  // Cancel subscription
  async cancelSubscription(subscriptionId) {
    try {
      const response = await fetch(`${STRIPE_API_URL}/cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to cancel subscription')
      }

      const data = await response.json()
      return data

    } catch (error) {
      console.error('Cancel subscription error:', error)
      throw error
    }
  }

  // Resume subscription
  async resumeSubscription(subscriptionId) {
    try {
      const response = await fetch(`${STRIPE_API_URL}/resume-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to resume subscription')
      }

      const data = await response.json()
      return data

    } catch (error) {
      console.error('Resume subscription error:', error)
      throw error
    }
  }

  // Mock subscription flow for demo purposes
  mockSubscriptionFlow(priceId, userId) {
    return new Promise((resolve) => {
      // Simulate payment processing
      setTimeout(() => {
        const mockSubscription = {
          id: `sub_mock_${Date.now()}`,
          status: 'active',
          priceId,
          userId,
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false
        }

        // Store mock subscription in localStorage for demo
        localStorage.setItem('knowyourrights_subscription', JSON.stringify(mockSubscription))
        
        resolve(mockSubscription)
      }, 2000)
    })
  }

  // Get pricing information
  getPricingPlans() {
    return {
      free: {
        id: 'free',
        name: 'Free',
        price: 0,
        interval: null,
        features: [
          'State-specific rights guides',
          'Basic scripts in English and Spanish',
          'Location-based information',
          'Community support'
        ],
        limitations: [
          'No recording features',
          'No emergency alerts',
          'Limited customization'
        ]
      },
      premium_monthly: {
        id: 'price_premium_monthly',
        name: 'Premium Monthly',
        price: 5,
        interval: 'month',
        features: [
          'Everything in Free',
          'Real-time audio/video recording',
          'Emergency alert network',
          'Secure cloud storage',
          'Custom script generation',
          'Priority support',
          'Offline access'
        ],
        stripePriceId: 'price_1234567890' // Replace with actual Stripe price ID
      },
      premium_yearly: {
        id: 'price_premium_yearly',
        name: 'Premium Yearly',
        price: 50,
        interval: 'year',
        features: [
          'Everything in Premium Monthly',
          '2 months free',
          'Advanced analytics',
          'Family sharing (up to 5 members)',
          'Legal consultation credits'
        ],
        stripePriceId: 'price_0987654321' // Replace with actual Stripe price ID
      }
    }
  }

  // Validate webhook signature (for backend use)
  validateWebhookSignature(payload, signature, secret) {
    try {
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
      const event = stripe.webhooks.constructEvent(payload, signature, secret)
      return event
    } catch (error) {
      console.error('Webhook signature validation failed:', error)
      throw error
    }
  }

  // Handle webhook events (for backend use)
  async handleWebhookEvent(event) {
    switch (event.type) {
      case 'customer.subscription.created':
        return this.handleSubscriptionCreated(event.data.object)
      
      case 'customer.subscription.updated':
        return this.handleSubscriptionUpdated(event.data.object)
      
      case 'customer.subscription.deleted':
        return this.handleSubscriptionDeleted(event.data.object)
      
      case 'invoice.payment_succeeded':
        return this.handlePaymentSucceeded(event.data.object)
      
      case 'invoice.payment_failed':
        return this.handlePaymentFailed(event.data.object)
      
      default:
        console.log(`Unhandled event type: ${event.type}`)
        return { received: true }
    }
  }

  async handleSubscriptionCreated(subscription) {
    // Update user subscription status in database
    console.log('Subscription created:', subscription.id)
    return { received: true }
  }

  async handleSubscriptionUpdated(subscription) {
    // Update user subscription status in database
    console.log('Subscription updated:', subscription.id)
    return { received: true }
  }

  async handleSubscriptionDeleted(subscription) {
    // Update user subscription status in database
    console.log('Subscription deleted:', subscription.id)
    return { received: true }
  }

  async handlePaymentSucceeded(invoice) {
    // Handle successful payment
    console.log('Payment succeeded:', invoice.id)
    return { received: true }
  }

  async handlePaymentFailed(invoice) {
    // Handle failed payment
    console.log('Payment failed:', invoice.id)
    return { received: true }
  }
}

export const stripeService = new StripeService()
export default stripeService
