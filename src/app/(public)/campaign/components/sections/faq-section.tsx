'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SectionHeader, H4, BodyText } from "@/components/ui/typography";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs: FAQItem[];
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  faqs
}) => {
  return (
    <section className="py-16">
      <SectionHeader
        title="Frequently Asked Questions"
        subtitle="Common questions about this investment opportunity"
      />
      
      <div className="max-w-[800px] mx-auto px-4">
        <Card className="shadow-sm border border-border">
          <CardHeader className="bg-muted/20 border-b border-border">
            <H4 className="text-center">Common Questions</H4>
          </CardHeader>
          <CardContent className="p-6">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left font-medium py-4 px-1">
                    <BodyText className="inline">{faq.question}</BodyText>
                  </AccordionTrigger>
                  <AccordionContent className="py-4 px-1">
                    <BodyText className="text-muted-foreground">{faq.answer}</BodyText>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
