import Link from 'next/link';
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center min-h-[60vh]">
      <h2 className="text-3xl font-bold mb-4 font-serif">Campaign Not Found</h2>
      <p className="text-xl mb-8 text-center max-w-md text-muted-foreground">
        The restaurant investment campaign you're looking for doesn't exist or may have ended.
      </p>
      <Button asChild>
        <Link href="/invest">
          View All Investment Opportunities
        </Link>
      </Button>
    </div>
  );
}
