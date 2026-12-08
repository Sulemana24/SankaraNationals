'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Shield, Trophy, Store, Globe, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const sponsors = [
  {
    id: 1,
    name: 'Emirates',
    description: 'Official airline partner',
    category: 'main',
    tier: 'platinum',
    logoUrl: null,
    website: 'https://emirates.com',
    since: 2023,
  },
  {
    id: 2,
    name: 'Adidas',
    description: 'Official kit supplier',
    category: 'technical',
    tier: 'platinum',
    logoUrl: null,
    website: 'https://adidas.com',
    since: 2022,
  },
  {
    id: 3,
    name: 'Visit Rwanda',
    description: 'Tourism partner',
    category: 'official',
    tier: 'gold',
    logoUrl: null,
    website: 'https://visitrwanda.com',
    since: 2023,
  },
  {
    id: 4,
    name: 'EA Sports',
    description: 'Gaming partner',
    category: 'official',
    tier: 'gold',
    logoUrl: null,
    website: 'https://ea.com',
    since: 2023,
  },
  {
    id: 5,
    name: 'Mastercard',
    description: 'Payment partner',
    category: 'official',
    tier: 'silver',
    logoUrl: null,
    website: 'https://mastercard.com',
    since: 2024,
  },
  {
    id: 6,
    name: 'Cadbury',
    description: 'Confectionery partner',
    category: 'official',
    tier: 'silver',
    logoUrl: null,
    website: 'https://cadbury.co.uk',
    since: 2024,
  },
  {
    id: 7,
    name: 'BT Sport',
    description: 'Broadcast partner',
    category: 'media',
    tier: 'gold',
    logoUrl: null,
    website: 'https://btsport.com',
    since: 2023,
  },
  {
    id: 8,
    name: 'Sky Sports',
    description: 'Broadcast partner',
    category: 'media',
    tier: 'gold',
    logoUrl: null,
    website: 'https://skysports.com',
    since: 2023,
  },
  {
    id: 9,
    name: 'Hublot',
    description: 'Official timekeeper',
    category: 'official',
    tier: 'gold',
    logoUrl: null,
    website: 'https://hublot.com',
    since: 2023,
  },
  {
    id: 10,
    name: 'Budweiser',
    description: 'Official beer partner',
    category: 'official',
    tier: 'silver',
    logoUrl: null,
    website: 'https://budweiser.com',
    since: 2024,
  },
  {
    id: 11,
    name: 'Gatorade',
    description: 'Official sports drink',
    category: 'technical',
    tier: 'silver',
    logoUrl: null,
    website: 'https://gatorade.com',
    since: 2024,
  },
  {
    id: 12,
    name: 'Singha',
    description: 'Official beer partner (Asia)',
    category: 'official',
    tier: 'bronze',
    logoUrl: null,
    website: 'https://singha.com',
    since: 2024,
  },
]

const categories = [
  { value: 'all', label: 'All Partners', icon: Globe },
  { value: 'main', label: 'Main Sponsors', icon: Trophy },
  { value: 'official', label: 'Official Partners', icon: Shield },
  { value: 'technical', label: 'Technical Partners', icon: Store },
  { value: 'media', label: 'Media Partners', icon: Globe },
]

const tierOrder = ['platinum', 'gold', 'silver', 'bronze'] as const
const tierLabels: Record<'platinum' | 'gold' | 'silver' | 'bronze', string> = {
  platinum: 'Platinum Partner',
  gold: 'Gold Partner',
  silver: 'Silver Partner',
  bronze: 'Bronze Partner',
}
const tierColors: Record<'platinum' | 'gold' | 'silver' | 'bronze', string> = {
  platinum: 'from-gray-300 to-gray-600',
  gold: 'from-yellow-400 to-yellow-600',
  silver: 'from-gray-200 to-gray-400',
  bronze: 'from-amber-600 to-amber-800',
}
const tierTextColors: Record<'platinum' | 'gold' | 'silver' | 'bronze', string> = {
  platinum: 'text-white',
  gold: 'text-white',
  silver: 'text-gray-900',
  bronze: 'text-white',
}

type Tier = 'platinum' | 'gold' | 'silver' | 'bronze'

export default function SponsorsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredSponsors = selectedCategory === 'all'
    ? sponsors
    : sponsors.filter(s => s.category === selectedCategory)

  const groupedByTier = tierOrder.reduce((acc, tier) => {
    const tierSponsors = filteredSponsors.filter(s => s.tier === tier)
    if (tierSponsors.length > 0) {
      acc[tier] = tierSponsors
    }
    return acc
  }, {} as Record<string, typeof sponsors>)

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
            Our Partners
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg md:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed"
          >
            Proudly supported by world-class brands who share our passion for excellence
          </motion.p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="section bg-background-secondary">
        <div className="container-custom">
          <div className="flex flex-wrap gap-2 max-w-4xl">
            {categories.map((cat) => (
              <Button
                key={cat.value}
                variant={selectedCategory === cat.value ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(cat.value)}
                className="gap-2"
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsors by Tier */}
      <section className="section">
        <div className="container-custom">
          {tierOrder.map((tier) => {
            const tierSponsors = groupedByTier[tier]
            if (!tierSponsors || tierSponsors.length === 0) return null

            return (
              <motion.div
                key={tier}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tierColors[tier]} flex items-center justify-center`}>
                      <Shield className={`w-6 h-6 ${tierTextColors[tier]}`} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-text-primary">{tierLabels[tier]}</h2>
                      <p className="text-text-secondary">{tierSponsors.length} partner{tierSponsors.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {tierSponsors.map((sponsor, index) => (
                      <motion.article
                        key={sponsor.id}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <div className="bg-background-secondary border border-border rounded-xl overflow-hidden h-full">
                          <div className="aspect-square bg-background-tertiary relative overflow-hidden">
                            {sponsor.logoUrl ? (
                              <img src={sponsor.logoUrl} alt={sponsor.name} className="w-full h-full object-contain p-8 grayscale hover:grayscale-0 transition-all" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-background-secondary to-background-tertiary">
                                <span className="font-bold text-text-secondary text-xl">{sponsor.name}</span>
                              </div>
                            )}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/95 to-transparent p-4">
                              <div className="flex items-center justify-between">
                                <Badge variant="default" className="text-xs" style={{ backgroundColor: 'rgba(233,69,96,0.2)', borderColor: 'rgba(233,69,96,0.4)', color: '#e94560' }}>
                                  {tierLabels[tier]}
                                </Badge>
                                <Badge variant="default" className="text-xs bg-secondary/20 text-secondary border-secondary/30">
                                  {sponsor.category.charAt(0).toUpperCase() + sponsor.category.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="p-4 border-t border-border">
                            <h3 className="font-bold text-text-primary mb-1">{sponsor.name}</h3>
                            <p className="text-sm text-text-muted mb-2">{sponsor.description}</p>
                            <div className="flex items-center gap-2 text-xs text-text-muted">
                              <span>Partner since {sponsor.since}</span>
                              <span>·</span>
                              <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="text-secondary hover:text-primary underline">
                                Visit Website <ChevronRight className="w-3 h-3 inline" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Become a Partner CTA */}
      <section className="section bg-gradient-to-br from-primary via-primary-light to-secondary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="relative container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Become a Partner</h2>
            <p className="mt-4 text-lg text-white/80">Join our family of world-class partners. Contact our commercial team to discuss partnership opportunities.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact?subject=partnership" className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 rounded-lg border px-9 py-4.5 text-base bg-accent text-accent-foreground hover:bg-accent-dark shadow-glow-accent hover:shadow-lg hover:-translate-y-0.5">
                Become a Partner
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/contact" className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 rounded-lg border border-white/30 text-white hover:bg-white/10 px-9 py-4.5 text-base">
                Contact Commercial Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}