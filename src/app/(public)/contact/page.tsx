'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Input'
import { cn } from '@/lib/utils'

const contactInfo = [
  { icon: Mail, title: 'Email Us', details: ['info@sankaranationals.com', 'tickets@sankaranationals.com', 'media@sankaranationals.com'] },
  { icon: Phone, title: 'Call Us', details: ['+44 20 7946 0000 (General)', '+44 20 7946 0001 (Tickets)', '+44 20 7946 0002 (Media)'] },
  { icon: MapPin, title: 'Visit Us', details: ['Sankara Stadium', 'Champions Way', 'London SW1A 1AA'] },
]

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format'
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required'
    if (!formData.message.trim()) newErrors.message = 'Message is required'
    else if (formData.message.length < 20) newErrors.message = 'Message must be at least 20 characters'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSubmitting(false)
    setIsSubmitted(true)
    setFormData({ name: '', email: '', subject: '', message: '' })
    setTimeout(() => setIsSubmitted(false), 5000)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="relative z-10 container-custom py-20 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]"
          >
            Contact Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg md:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed"
          >
            Get in touch with Sankara Nationals. We'd love to hear from you.
          </motion.p>
        </div>
      </section>

      {/* Contact Info & Form */}
      <section className="section">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-8">Get in Touch</h2>
              <p className="text-text-secondary mb-10 leading-relaxed">
                Whether you have a question about tickets, want to partner with us, or just want to say hello,
                we'd love to hear from you. Choose the best way to reach us below.
              </p>

              <div className="space-y-8">
                {contactInfo.map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-6 h-6 text-secondary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-text-primary mb-2">{item.title}</h3>
                        <ul className="space-y-1 text-text-secondary">
                          {item.details.map((detail) => (
                            <li key={detail}>{detail}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-10 p-6 bg-background-tertiary rounded-xl">
                <h3 className="font-semibold text-text-primary mb-3">Stadium Visits</h3>
                <p className="text-text-secondary text-sm">
                  Sankara Stadium is open for tours on non-match days. Book in advance via
                  <a href="/tours" className="text-secondary underline hover:text-primary">our tours page</a>.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <Card variant="elevated" padding="none">
                <CardHeader className="px-6 py-4 border-b border-border">
                  <CardTitle className="text-xl">Send Us a Message</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {isSubmitted && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mb-6 p-4 rounded-lg bg-success/10 border border-success/20 flex items-center gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                      <div>
                        <p className="font-medium text-success">Message Sent!</p>
                        <p className="text-sm text-text-secondary">We'll get back to you within 24 hours.</p>
                      </div>
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <Input
                      label="Full Name"
                      name="name"
                      placeholder="John Smith"
                      value={formData.name}
                      onChange={handleChange}
                      error={errors.name}
                      required
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      name="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      error={errors.email}
                      required
                    />
                    <Input
                      label="Subject"
                      name="subject"
                      placeholder="Ticket enquiry / Partnership / General"
                      value={formData.subject}
                      onChange={handleChange}
                      error={errors.subject}
                      required
                    />
                    <Textarea
                      label="Message"
                      name="message"
                      placeholder="Tell us how we can help..."
                      value={formData.message}
                      onChange={handleChange}
                      error={errors.message}
                      required
                      rows={5}
                    />
                    <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Map Placeholder */}
      <section className="section bg-background-secondary">
        <div className="container-custom">
          <div className="aspect-video bg-background-tertiary rounded-2xl flex items-center justify-center border border-border">
            <div className="text-center text-text-muted">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-text-muted/50" />
              <p className="text-lg">Google Maps Integration</p>
              <p className="text-sm">Add your Google Maps API key to display the stadium location</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}