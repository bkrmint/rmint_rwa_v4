'use client';

import React, { useRef } from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { InvestmentDashboard } from '../mobile-app-frame/components';
import { H1, SmallText } from '@/components/ui/typography';
import Image from 'next/image';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  tokenInfo: {
    symbol: string;
    blockchain: string;
    contractAddress?: string;
    totalSupply: number;
    tokenPrice: number;
    fundingGoal: number;
    currentFunding: number;
    businessLicense?: string;
    businessName?: string;
    utility?: {
      ownership?: number;
      yield?: number;
      leverage?: number;
      growth?: number;
    };
  };
  imageUrl?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  title = "Bistro Moderne",
  subtitle = "Invest in the Future of Fine Dining",
  tokenInfo = {
    symbol: "BMOD",
    blockchain: "Ethereum",
    contractAddress: "0x1234...5678",
    totalSupply: 1000000,
    tokenPrice: 10,
    fundingGoal: 500000,
    currentFunding: 325000,
    businessLicense: "LLC-2023-789456",
    businessName: "Bistro Moderne LLC",
    utility: {
      ownership: 100,
      yield: 12,
      leverage: 50,
      growth: 20
    }
  },
  imageUrl = '/images/restaurant-placeholder.jpg',
}) => {
  const walletRef = useRef<HTMLDivElement | null>(null);

  return (
    <section className="py-8">
      <div className="w-[1200px] mx-auto flex">
        {/* LEFT CONTAINER - 60% width */}
        <div className="w-[60%] flex flex-col items-center p-4 rounded-lg shadow">
          {/* Title */}
          <div className="text-center mb-6">
            <H1>{title}</H1>
          </div>
            
          {/* Restaurant Image */}
          <div className="w-[95%] mx-auto">
            <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted/10 shadow">
              <div className="relative w-full h-full">
                <Image 
                  src={imageUrl}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                <div className="absolute inset-0 p-4 md:p-6 flex flex-col justify-end">
                  <SmallText className="text-white/90">{subtitle}</SmallText>
                </div>
              </div>
            </AspectRatio>
          </div>
            
          {/* Funding Stats Card */}
          <div className="max-w-lg mt-6 mx-auto">
            <Card className="p-4 shadow-sm">
              <div className="grid grid-cols-4 gap-4 text-center">
                <div className="bg-muted/20 p-3 rounded flex flex-col justify-center items-center">
                  <SmallText className="font-bold text-primary text-[clamp(1rem,1.5vw,1.25rem)] mb-1">${tokenInfo.fundingGoal.toLocaleString()}</SmallText>
                  <SmallText className="text-muted-foreground">Raising</SmallText>
                </div>
                <div className="bg-muted/20 p-3 rounded flex flex-col justify-center items-center">
                  <SmallText className="font-bold text-primary text-[clamp(1rem,1.5vw,1.25rem)] mb-1">${tokenInfo.currentFunding.toLocaleString()}</SmallText>
                  <SmallText className="text-muted-foreground">Raised</SmallText>
                </div>
                <div className="bg-muted/20 p-3 rounded flex flex-col justify-center items-center">
                  <SmallText className="font-bold text-primary text-[clamp(1rem,1.5vw,1.25rem)] mb-1">48</SmallText>
                  <SmallText className="text-muted-foreground">Investors</SmallText>
                </div>
                <div className="bg-muted/20 p-3 rounded flex flex-col justify-center items-center">
                  <SmallText className="font-bold text-primary text-[clamp(1rem,1.5vw,1.25rem)] mb-1">27</SmallText>
                  <SmallText className="text-muted-foreground">Days Left</SmallText>
                </div>
              </div>
            </Card>
          </div>
          
          {/* CTA Button */}
          <div className="max-w-lg mt-6 mx-auto flex justify-center">
            <a href="#invest" className="inline-block">
              <Button size="lg">
                Invest Now
              </Button>
            </a>
          </div>
        </div>

        {/* RIGHT CONTAINER - 40% width */}
        <div className="w-[40%] flex flex-col items-center justify-center p-0 rounded-lg shadow">
          {/* Mobile app frame with necessary space for borders and shadow */}
          <div ref={walletRef} className="w-[425px] mx-auto my-1 overflow-hidden [&::-webkit-scrollbar]:hidden scrollbar-hide">
            <InvestmentDashboard 
              investmentAmount="$325,000"
              investorsCount={4}
              documents={[
                { title: 'Whitepaper', icon: 'whitepaper' },
                { title: 'Subscription Agreement', icon: 'agreement' },
                { title: 'Legal Documents', icon: 'legal' }
              ]}
              metrics={{
                own: 100,
                yield: 12,
                leverage: 50,
                growth: 20
              }}
              className="[&_*::-webkit-scrollbar]:hidden [&_*]:scrollbar-hide"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
