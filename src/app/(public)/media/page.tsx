'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Image, Video, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { cn, formatDate } from '@/lib/utils'

const galleries = [
  {
    id: 1,
    title: 'Matchday: SNK 4-0 LCY',
    description: 'Highlights from our dominant Premier League victory over London City FC at Sankara Stadium.',
    coverImage: null,
    type: 'photos',
    count: 45,
    date: '2024-09-21',
    match: 'SNK 4-0 LCY',
  },
  {
    id: 2,
    title: 'Training Session: January 2025',
    description: 'Behind the scenes at the training ground as the squad prepares for the Royal Kensington clash.',
    coverImage: null,
    type: 'photos',
    count: 32,
    date: '2025-01-15',
  },
  {
    id: 3,
    title: 'Academy Graduation Ceremony',
    description: 'Three academy graduates sign their first professional contracts with the club.',
    coverImage: null,
    type: 'photos',
    count: 28,
    date: '2025-01-08',
  },
  {
    id: 4,
    title: 'Match Highlights: SNK 4-0 LCY',
    description: 'Full match highlights with commentary from our 4-0 victory over London City FC.',
    coverImage: null,
    type: 'video',
    duration: '8:42',
    date: '2024-09-21',
    match: 'SNK 4-0 LCY',
  },
  {
    id: 5,
    title: 'Player Interview: Martin Ødegaard',
    description: 'Captain Martin Ødegaard discusses the season so far and upcoming challenges.',
    coverImage: null,
    type: 'video',
    duration: '12:15',
    date: '2025-01-10',
  },
  {
    id: 6,
    title: 'New Signing Unveiling: Midfield Maestro',
    description: 'Official unveiling press conference for our new marquee signing.',
    coverImage: null,
    type: 'video',
    duration: '15:30',
    date: '2025-01-12',
  },
]

const mediaTypes = [
  { value: 'all', label: 'All Media' },
  { value: 'photos', label: 'Photos' },
  { value: 'videos', label: 'Videos' },
]

export default function MediaPage() {
  const [selectedType, setSelectedType] = useState('all')

  const filteredGalleries = selectedType === 'all'
    ? galleries
    : galleries.filter(g => g.type === selectedType)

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
            Media Centre
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg md:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed"
          >
            Photos, videos, and galleries from Sankara Nationals
          </motion.p>
        </div>
      </section>

      {/* Type Filter */}
      <section className="section bg-background-secondary">
        <div className="container-custom">
          <div className="flex flex-wrap gap-2 max-w-4xl">
            {mediaTypes.map((type) => (
              <Button
                key={type.value}
                variant={selectedType === type.value ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSelectedType(type.value)}
              >
                {type.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Media Grid */}
      <section className="section">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGalleries.map((gallery, index) => (
              <motion.article
                key={gallery.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="bg-background-secondary border border-border rounded-xl overflow-hidden h-full">
                  <div className="aspect-video bg-background-tertiary relative overflow-hidden">
                    {gallery.coverImage ? (
                      <img src={gallery.coverImage} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {gallery.type === 'video' ? <Video className="w-16 h-16 text-text-muted" /> : <Image className="w-16 h-16 text-text-muted" />}
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <Badge className="text-xs" style={{ backgroundColor: gallery.type === 'video' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)', borderColor: gallery.type === 'video' ? 'rgba(239,68,68,0.4)' : 'rgba(59,130,246,0.4)', color: gallery.type === 'video' ? '#ef4444' : '#3b82f6' }}>
                        {gallery.type === 'video' ? 'VIDEO' : 'PHOTOS'}
                      </Badge>
                    </div>
                    {gallery.type === 'video' && (
                      <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-white">
                        {gallery.duration}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-3">
                      <Badge className="text-xs" style={{ backgroundColor: gallery.type === 'video' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)', borderColor: gallery.type === 'video' ? 'rgba(239,68,68,0.4)' : 'rgba(59,130,246,0.4)', color: gallery.type === 'video' ? '#ef4444' : '#3b82f6' }}>
                        {gallery.type === 'video' ? 'Video' : 'Photos'}
                      </Badge>
                      {gallery.match && (
                        <Badge variant="default" className="text-xs bg-secondary/20 text-secondary border-secondary/30">
                          {gallery.match}
                        </Badge>
                      )}
                      <time className="text-sm text-text-muted ml-auto">{formatDate(gallery.date)}</time>
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">{gallery.title}</h3>
                    <p className="text-text-secondary mb-4">{gallery.description}</p>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-text-muted">{gallery.count} {gallery.type === 'video' ? 'min' : 'photos'}</span>
                      <Link href={`/media/${gallery.id}`}>
                        <Button variant="ghost" size="sm">View Gallery <ChevronRight className="w-4 h-4" /></Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}