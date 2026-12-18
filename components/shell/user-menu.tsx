"use client";

import { BellIcon, LogOutIcon, ShieldCheckIcon, UserIcon, WalletIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEMO_USER } from "@/lib/demo/data";
import { type TeamInfo, teamLine } from "@/lib/preview-types";

export function UserMenu({ team }: { team: TeamInfo }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label="Account menu"
      >
        <Avatar className="size-9 ring-2 ring-primary/30">
          <AvatarFallback className="bg-primary font-semibold text-primary-foreground">{DEMO_USER.initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <p className="font-semibold text-foreground">{DEMO_USER.name}</p>
            <p className="text-xs text-muted-foreground">{teamLine(team)}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <UserIcon /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/wallet" />}>
            <WalletIcon /> Wallet
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/notifications" />}>
            <BellIcon /> Notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/admin" />}>
            <ShieldCheckIcon /> Admin console
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/" />}>
            <LogOutIcon /> Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
