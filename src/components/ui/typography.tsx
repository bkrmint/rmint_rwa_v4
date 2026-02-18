import { cn } from "@/lib/utils"
import React from "react"

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  className?: string
}

/**
 * Page Title/Main Heading (h1)
 * Use for main page titles and primary content headers
 */
export function H1({ children, className, ...props }: TypographyProps) {
  return (
    <h1
      className={cn(
        "scroll-m-20 text-[clamp(2.5rem,4vw,4.5rem)] font-bold tracking-tighter font-serif text-foreground leading-[1.1]",
        className
      )}
      {...props}
    >
      {children}
    </h1>
  )
}

/**
 * Section Title (h2)
 * Use for major section headings
 */
export function H2({ children, className, ...props }: TypographyProps) {
  return (
    <h2
      className={cn(
        "scroll-m-20 text-[clamp(2rem,3.5vw,3.75rem)] font-bold tracking-tight font-serif text-foreground leading-[1.2] border-b pb-2",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  )
}

/**
 * Card/Component Title (h3)
 * Use for card, panel, or component headings
 */
export function H3({ children, className, ...props }: TypographyProps) {
  return (
    <h3
      className={cn(
        "scroll-m-20 text-[clamp(1.75rem,2.5vw,2.5rem)] font-semibold tracking-tight font-serif text-foreground leading-[1.3]",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
}

/**
 * Sub-component Title (h4)
 * Use for subsections or secondary content headings
 */
export function H4({ children, className, ...props }: TypographyProps) {
  return (
    <h4
      className={cn(
        "scroll-m-20 text-[clamp(1.5rem,2vw,2rem)] font-semibold tracking-tight font-serif text-foreground/90 leading-[1.3]",
        className
      )}
      {...props}
    >
      {children}
    </h4>
  )
}

/**
 * Small Title (h5)
 * Use for minor headings and highlighted content
 */
export function H5({ children, className, ...props }: TypographyProps) {
  return (
    <h5
      className={cn(
        "scroll-m-20 text-[clamp(1.25rem,1.5vw,1.75rem)] font-semibold tracking-tight font-serif text-foreground/80 leading-[1.4]",
        className
      )}
      {...props}
    >
      {children}
    </h5>
  )
}

/**
 * Section Subtitle
 * Use directly under H2 section titles to provide context
 */
export function SectionSubtitle({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-muted-foreground text-[clamp(1.125rem,2vw,1.25rem)] max-w-[750px] mx-auto text-center leading-[1.6] font-medium",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Large Body Text
 * Use for hero sections, intro paragraphs, or emphasized text
 */
export function LargeText({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-[clamp(1.125rem,1.5vw,1.25rem)] leading-[1.6] text-foreground font-normal",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Default Body Text
 * Use for standard paragraphs and general content
 */
export function BodyText({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-[clamp(1rem,1.2vw,1.125rem)] leading-[1.6] text-foreground font-normal",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Small Body Text
 * Use for descriptions, subtitles, and secondary content
 */
export function SmallText({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-[clamp(0.875rem,1vw,1rem)] leading-[1.6] text-muted-foreground font-normal",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Tiny Text / Captions
 * Use for labels, captions, footnotes, and metadata
 */
export function TinyText({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-[clamp(0.75rem,0.9vw,0.875rem)] leading-[1.4] text-muted-foreground font-normal",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Lead Paragraph
 * Use for introductory text or emphasized paragraphs
 */
export function Lead({ children, className, ...props }: TypographyProps) {
  return (
    <p
      className={cn(
        "text-[clamp(1.25rem,2vw,1.375rem)] text-muted-foreground leading-[1.6] font-medium",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

/**
 * Section Header Group
 * Combines H2 with SectionSubtitle in proper spacing
 */
export function SectionHeader({ 
  title, 
  subtitle, 
  className, 
  ...props 
}: { 
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3 text-center mb-10", className)} {...props}>
      <H2 className="border-none pb-0">{title}</H2>
      {subtitle && <SectionSubtitle className="mx-auto">{subtitle}</SectionSubtitle>}
    </div>
  )
}

/**
 * Block Quote
 * Use for quotations and emphasized blocks of text
 */
export function BlockQuote({ children, className, ...props }: TypographyProps) {
  return (
    <blockquote
      className={cn(
        "mt-6 border-l-2 border-primary pl-6 italic text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </blockquote>
  )
}

/**
 * List
 * Use for unordered lists with consistent styling
 */
export function List({ children, className, ...props }: TypographyProps) {
  return (
    <ul
      className={cn(
        "my-6 ml-6 list-disc [&>li]:mt-2",
        className
      )}
      {...props}
    >
      {children}
    </ul>
  )
}

/**
 * Inline Code
 * Use for inline code snippets
 */
export function InlineCode({ children, className, ...props }: TypographyProps) {
  return (
    <code
      className={cn(
        "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
        className
      )}
      {...props}
    >
      {children}
    </code>
  )
}
