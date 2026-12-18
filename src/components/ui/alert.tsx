import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  variant = "default",
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "destructive" | "info";
}) {
  const styles =
    variant === "destructive"
      ? "border-rose-200 bg-rose-50 text-rose-800"
      : variant === "info"
        ? "border-teal-200 bg-teal-50/60 text-teal-900"
        : "border-stone-200 bg-stone-50 text-stone-800";

  return (
    <div
      role="alert"
      className={cn(
        "relative w-full rounded-xl border px-4 py-3 text-sm leading-relaxed",
        styles,
        className
      )}
      {...props}
    />
  );
}

export function Separator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("h-px w-full bg-stone-200/80", className)} {...props} />;
}
