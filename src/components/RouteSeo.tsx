import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_ORIGIN,
  matchRouteSeo,
} from "../data/seo";

function setMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonicalLink(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = matchRouteSeo(pathname);
    const canonicalUrl = meta.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;
    const image = meta.image ?? DEFAULT_OG_IMAGE;
    const imageAlt = meta.imageAlt ?? DEFAULT_OG_IMAGE_ALT;
    const robots = meta.robots ?? "index, follow";
    const ogType = meta.ogType ?? "website";

    document.title = meta.title;
    setCanonicalLink(canonicalUrl);
    setMetaTag("name", "description", meta.description);
    setMetaTag("name", "robots", robots);

    setMetaTag("property", "og:title", meta.title);
    setMetaTag("property", "og:description", meta.description);
    setMetaTag("property", "og:type", ogType);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:image", image);
    setMetaTag("property", "og:image:alt", imageAlt);

    setMetaTag("name", "twitter:title", meta.title);
    setMetaTag("name", "twitter:description", meta.description);
    setMetaTag("name", "twitter:image", image);
    setMetaTag("name", "twitter:image:alt", imageAlt);
  }, [pathname]);

  return null;
}
