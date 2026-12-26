"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLinkItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/**
 * Site links behind one button on narrow screens, for headers whose inline links are hidden there.
 * The list is mounted next to the button, so it follows a page that is locked to one theme.
 */
export function PhoneMenu({ links, className }: { links: readonly { label: string; href: string }[]; className?: string }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setHost} className={cn("shrink-0", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Menüyü Aç"
          className="grid size-11 place-items-center rounded-lg text-strong hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
        >
          <Menu aria-hidden className="size-5" strokeWidth={1.75} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" container={host} className="min-w-52">
          {links.map((link) => (
            <DropdownMenuLinkItem key={link.label} href={link.href}>
              {link.label}
            </DropdownMenuLinkItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
