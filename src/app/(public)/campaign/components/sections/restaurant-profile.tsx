'use client';

import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from "@/components/ui/card";
import { H3, H4, SectionHeader, BodyText, SmallText } from "@/components/ui/typography";

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  social?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
}

interface RestaurantProfileProps {
  name: string;
  description: string;
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
  };
  images: string[];
  teamMembers?: TeamMember[];
  coOwner?: {
    name: string;
    cryptoIdentity: string;
    description: string;
    image?: string;
  };
}

export const RestaurantProfile: React.FC<RestaurantProfileProps> = ({
  name,
  description,
  location,
  images,
  teamMembers = [
    {
      name: 'Emma Rodriguez',
      role: 'Head Chef',
      bio: 'Award-winning chef with a passion for sustainable cuisine. Previously led kitchen teams at two Michelin-starred restaurants.',
      image: '/images/placeholder-chef.png', // Placeholder image path
      social: {
        linkedin: 'https://linkedin.com',
        instagram: 'https://instagram.com'
      }
    },
    {
      name: 'Marcus Chen',
      role: 'Sous Chef',
      bio: 'Specializes in fusion cuisine with a focus on locally-sourced ingredients. Graduate of the Culinary Institute of America.',
      image: '/images/placeholder-sous-chef.png', // Placeholder image path
      social: {
        linkedin: 'https://linkedin.com',
        twitter: 'https://twitter.com'
      }
    }
  ],
  coOwner = {
    name: 'Alex Rivera',
    cryptoIdentity: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    description: 'Experienced restaurateur with over 15 years in the culinary industry. Passionate about sustainable dining and innovative food concepts. Previously launched three successful restaurant ventures with an average ROI of 22% for investors.',
    image: '/images/co-owner-placeholder.svg'
  }
}) => {
  return (
    <section className="py-12">
      <SectionHeader
        title="Restaurant Overview"
        subtitle="Learn about our concept and team"
      />
      
      {/* Fixed width container - 1200px */}
      <div className="max-w-[1200px] mx-auto">
        {/* Inner container with two columns at exactly 50/50 split */}
        <div className="flex gap-8" style={{ display: 'flex' }}>
          {/* Left Column - Restaurant Info - exactly 50% width */}
          <div style={{ width: '50%' }}>
            <Card className="h-[500px] overflow-auto">
              <CardContent className="p-6">
                <div className="flex flex-col h-full">
                  <div>
                    <div className="flex items-start mb-5">
                      <div className="bg-primary/10 p-2 rounded-lg mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                          <path d="M3 6l9 4.5L21 6"/>
                          <path d="M3 10l9 4.5L21 10"/>
                          <path d="M3 14l9 4.5L21 14"/>
                          <path d="M3 18l9 4.5L21 18"/>
                        </svg>
                      </div>
                      <H3>{name}</H3>
                    </div>
                    
                    <BodyText className="mb-6">{description}</BodyText>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {images.slice(0, 2).map((image: string, index: number) => (
                        <div key={index} className="aspect-video rounded-lg overflow-hidden relative shadow-sm border border-border">
                          <div className="relative w-full h-full">
                            <Image 
                              src={image}
                              alt={`${name} image ${index + 1}`}
                              fill
                              className="object-cover transition-transform hover:scale-105 duration-500"
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Team Members */}
                  <div className="mt-6">
                    <H4 className="mb-3">Team</H4>
                    <div className="space-y-4">
                      {teamMembers.map((member, index) => (
                        <div key={index} className="flex items-start pb-4 border-b border-border last:border-0">
                          <div className="flex-shrink-0 mr-3">
                            <div className="w-12 h-12 rounded-full overflow-hidden relative bg-muted/30 border border-border">
                              {/* Placeholder visualization */}
                              <div className="absolute inset-0 flex items-center justify-center bg-primary/5 text-primary/60">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                  <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                              </div>
                              {/* The actual image will load over the placeholder */}
                              <Image 
                                src={member.image} 
                                alt={member.name}
                                fill
                                className="object-cover z-10"
                              />
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div>
                                <SmallText className="font-semibold">{member.name}</SmallText>
                                <SmallText className="text-primary text-xs">{member.role}</SmallText>
                              </div>
                              {member.social && (
                                <div className="flex space-x-2">
                                  {member.social.linkedin && (
                                    <a 
                                      href={member.social.linkedin} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-muted-foreground hover:text-primary transition-colors"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                                        <rect x="2" y="9" width="4" height="12"></rect>
                                        <circle cx="4" cy="4" r="2"></circle>
                                      </svg>
                                    </a>
                                  )}
                                  {member.social.twitter && (
                                    <a 
                                      href={member.social.twitter} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-muted-foreground hover:text-primary transition-colors"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                                      </svg>
                                    </a>
                                  )}
                                  {member.social.instagram && (
                                    <a 
                                      href={member.social.instagram} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-muted-foreground hover:text-primary transition-colors"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                                      </svg>
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                            <SmallText className="mt-1">{member.bio}</SmallText>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <H4 className="mb-3">Location</H4>
                    <div className="p-4 bg-muted/30 border border-border rounded-lg">
                      <div className="flex flex-col gap-1">
                        <SmallText>{location.address}</SmallText>
                        <SmallText>{location.city}, {location.state}</SmallText>
                        <SmallText>{location.country}</SmallText>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right Column - Co-Owner Info - exactly 50% width */}
          <div style={{ width: '50%' }}>
            <Card className="h-[500px] overflow-auto">
              <CardContent className="p-6">
                <div className="flex items-start mb-5">
                  <div className="bg-primary/10 p-2 rounded-lg mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <H3>Co-Owner Profile</H3>
                </div>
                
                <div className="flex flex-col items-center mb-6">
                  {coOwner.image && (
                    <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-primary mb-4 relative">
                      <Image 
                        src={coOwner.image}
                        alt={coOwner.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <H4>{coOwner.name}</H4>
                </div>
                
                <div className="mb-6">
                  <SmallText className="mb-4">{coOwner.description}</SmallText>
                </div>
                
                <div className="mt-auto">
                  <H4 className="mb-3">Crypto Identity</H4>
                  <div className="p-4 bg-muted/30 border border-border rounded-lg">
                    <div className="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <rect x="2" y="7" width="20" height="10" rx="2"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                      <SmallText className="font-mono truncate" title={coOwner.cryptoIdentity}>{coOwner.cryptoIdentity}</SmallText>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};
