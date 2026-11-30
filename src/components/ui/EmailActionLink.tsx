"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import type { DirectContactConfig } from "@/config/site";
import { buildEmailHref } from "@/lib/contact-links";
import { EmailContactModal } from "@/components/layout/EmailContactModal";

interface EmailActionLinkProps {
  contact: DirectContactConfig;
  subject: string;
  className?: string;
  children: ReactNode;
}

export function EmailActionLink({
  contact,
  subject,
  className,
  children,
}: EmailActionLinkProps) {
  const [open, setOpen] = useState(false);
  const emailHref = buildEmailHref(contact, subject);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!contact.emailDisplay) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(true);
  }

  return (
    <>
      <a href={emailHref} onClick={handleClick} className={className}>
        {children}
      </a>
      <EmailContactModal
        open={open}
        onClose={() => setOpen(false)}
        contact={contact}
        subject={subject}
      />
    </>
  );
}
