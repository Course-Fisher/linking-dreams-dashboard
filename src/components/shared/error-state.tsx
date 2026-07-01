import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import { AlertCircle, RefreshCcw } from "lucide-react";
import { cn } from "#/lib/utils";

interface ErrorStateProps {
  error?: Error | null;
  reset?: () => void;
  className?: string;
  title?: string;
  description?: string;
}

export function ErrorState({
  error,
  reset,
  className,
  title = "Something went wrong",
  description = "An unexpected error occurred. Please try again later.",
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center p-4 min-h-[400px]",
        className,
      )}
    >
      <Card className="w-full max-w-md border-destructive/20 shadow-lg">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{error?.message || description}</CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          {error && import.meta.env.DEV && (
            <div className="mt-2 p-2 bg-muted rounded-md overflow-auto max-h-32 text-xs font-mono text-left">
              {error.stack || error.toString()}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="flex items-center gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh Page
          </Button>
          {reset && (
            <Button onClick={() => reset()} className="flex items-center gap-2">
              Try Again
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
