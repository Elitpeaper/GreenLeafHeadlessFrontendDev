"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "./client";
import { localizeHref } from "./config";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/** Drop-in for next/link: pass the unprefixed path ("/sss"); the current locale's prefix is added here (K-321). */
export default function Link({ href, ...props }: Props) {
  return <NextLink href={localizeHref(useLocale(), href)} {...props} />;
}
