import React, { useState } from 'react'
import { useUser } from '../contexts/UserContext'
import { 
  Crown, 
  Check, 
  X, 
  CreditCard,
  Shield,
  Video,
  AlertTriangle,
  Download,
  Star
} from 'lucide-react'

const Subscription = () => {
  const { subscriptionStatus, updateSubscription } = useUser()
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('monthly')

  const plans = {
    free: {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Basic state-specific rights guides',
        'Text-based scripts (English)',
        'Limited emergency contacts (2)',
        'Basic location detection'
      ],
      limitations: [
        'No audio/video recording',
        'No emergency alerts',
        'No bilingual support',
        'No cloud storage'
      ]
    },
    monthly: {
      name: 'Premium Monthly',
      price: '$5',
      period: 'per month',
      features: [
        'Everything in Free',
        'Real-time audio/video recording',
        'Emergency alert system',
        'Bilingual support (English/Spanish)',
        'Unlimited emergency contacts',
        'IPFS cloud storage',
        'Priority support',
        'Advanced location sharing'
      ],
      popular: true
    },
    yearly: {
      name: 'Premium Yearly',
      price: '$50',
      period: 'per year',
      originalPrice: '$60',
      features: [
        'Everything in Premium Monthly',
        'Save $10 annually',
        'Early access to new features',
        'Extended cloud storage',
        'Premium customer support'
      ],
      savings: 'Save 17%'
    }
  }

  const handleUpgrade = async (planType) => {
    setIsProcessing(true)
    
    try {
      // Simulate payment processing (would integrate with Stripe in real app)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Update subscription status
      updateSubscription('premium')
      
      alert(`Successfully upgraded to ${plans[planType].name}!`)
      
    } catch (error) {
      console.error('Payment failed:', error)
      alert('Payment failed. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return
    
    setIsProcessing(true)
    
    try {
      // Simulate cancellation
      await new Promise(resolve => setTimeout(resolve, 1000))
      updateSubscription('free')
      alert('Subscription cancelled successfully.')
    } catch (error) {
      console.error('Cancellation failed:', error)
      alert('Failed to cancel subscription. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <Crown className="text-yellow-400" size={32} />
          <h1 className="text-2xl font-bold text-white">
            Subscription Plans
          </h1>
        </div>
        <p className="text-white/80">
          Choose the plan that best fits your needs. Upgrade anytime for advanced features.
        </p>
        
        {subscriptionStatus === 'premium' && (
          <div className="mt-4 bg-accent/20 border border-accent/30 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-accent">
              <Check size={20} />
              <span className="font-medium">You are currently on Premium</span>
            </div>
          </div>
        )}
      </div>

      {/* Current Plan Status */}
      {subscriptionStatus === 'premium' && (
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h2 className="text-lg font-semibold text-white mb-4">Current Subscription</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="space-y-2 text-white/80">
                <div>Plan: <span className="text-white font-medium">Premium Monthly</span></div>
                <div>Next billing: <span className="text-white font-medium">Next month</span></div>
                <div>Amount: <span className="text-white font-medium">$5.00</span></div>
                <div>Status: <span className="text-accent font-medium">Active</span></div>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <button
                onClick={handleCancelSubscription}
                disabled={isProcessing}
                className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg border border-red-500/30 hover:bg-red-500/30 transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Cancel Subscription'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {Object.entries(plans).map(([key, plan]) => (
          <div
            key={key}
            className={`bg-white/10 backdrop-blur-md rounded-xl p-6 border transition-all ${
              plan.popular 
                ? 'border-accent shadow-lg shadow-accent/20 scale-105' 
                : 'border-white/20'
            } ${subscriptionStatus === 'premium' && key === 'free' ? 'opacity-60' : ''}`}
          >
            {plan.popular && (
              <div className="bg-accent text-white text-sm font-medium px-3 py-1 rounded-full text-center mb-4">
                Most Popular
              </div>
            )}
            
            {plan.savings && (
              <div className="bg-green-500 text-white text-sm font-medium px-3 py-1 rounded-full text-center mb-4">
                {plan.savings}
              </div>
            )}
            
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
              <div className="flex items-baseline justify-center space-x-1">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                <span className="text-white/60">/{plan.period}</span>
              </div>
              {plan.originalPrice && (
                <div className="text-white/60 line-through text-sm mt-1">
                  {plan.originalPrice}/year
                </div>
              )}
            </div>

            <div className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <Check size={16} className="text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-white/80 text-sm">{feature}</span>
                </div>
              ))}
              
              {plan.limitations?.map((limitation, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <X size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                  <span className="text-white/60 text-sm">{limitation}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {key === 'free' ? (
                <div className="text-center">
                  {subscriptionStatus === 'free' ? (
                    <div className="bg-white/20 text-white py-2 px-4 rounded-lg">
                      Current Plan
                    </div>
                  ) : (
                    <button
                      onClick={handleCancelSubscription}
                      disabled={isProcessing}
                      className="w-full bg-white/20 text-white py-2 px-4 rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing...' : 'Downgrade to Free'}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => handleUpgrade(key)}
                  disabled={isProcessing || subscriptionStatus === 'premium'}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50 ${
                    plan.popular
                      ? 'bg-accent text-white hover:bg-accent/80'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  {isProcessing ? (
                    'Processing...'
                  ) : subscriptionStatus === 'premium' ? (
                    'Current Plan'
                  ) : (
                    `Upgrade to ${plan.name}`
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Feature Comparison */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h2 className="text-xl font-semibold text-white mb-6">Feature Comparison</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left text-white font-medium py-3">Feature</th>
                <th className="text-center text-white font-medium py-3 px-4">Free</th>
                <th className="text-center text-white font-medium py-3 px-4">Premium</th>
              </tr>
            </thead>
            <tbody className="space-y-2">
              {[
                { feature: 'State-specific guides', free: true, premium: true },
                { feature: 'Basic scripts', free: true, premium: true },
                { feature: 'Audio/Video recording', free: false, premium: true },
                { feature: 'Emergency alerts', free: false, premium: true },
                { feature: 'Bilingual support', free: false, premium: true },
                { feature: 'Cloud storage', free: false, premium: true },
                { feature: 'Unlimited contacts', free: false, premium: true },
                { feature: 'Priority support', free: false, premium: true }
              ].map((row, index) => (
                <tr key={index} className="border-b border-white/10">
                  <td className="text-white/80 py-3">{row.feature}</td>
                  <td className="text-center py-3 px-4">
                    {row.free ? (
                      <Check size={20} className="text-accent mx-auto" />
                    ) : (
                      <X size={20} className="text-red-400 mx-auto" />
                    )}
                  </td>
                  <td className="text-center py-3 px-4">
                    {row.premium ? (
                      <Check size={20} className="text-accent mx-auto" />
                    ) : (
                      <X size={20} className="text-red-400 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Security */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <Shield className="text-accent" size={24} />
          <h2 className="text-lg font-semibold text-white">Secure Payment</h2>
        </div>
        <p className="text-white/80 mb-4">
          Your payment information is protected with industry-standard encryption. 
          We use Stripe for secure payment processing and never store your credit card details.
        </p>
        <div className="flex items-center space-x-4 text-white/60 text-sm">
          <div className="flex items-center space-x-1">
            <CreditCard size={16} />
            <span>256-bit SSL</span>
          </div>
          <div className="flex items-center space-x-1">
            <Shield size={16} />
            <span>PCI Compliant</span>
          </div>
          <div className="flex items-center space-x-1">
            <Star size={16} />
            <span>Stripe Powered</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Subscription