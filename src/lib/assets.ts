declare const __AVAILABLE_DEMO_VIDEOS__: string[];

export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL;
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

export function mediaUrl(slug: string, file: string): string {
  return assetUrl(`media/${slug}/${file}`);
}

export function hasDemoVideo(slug: string): boolean {
  return Array.isArray(__AVAILABLE_DEMO_VIDEOS__) && __AVAILABLE_DEMO_VIDEOS__.includes(slug);
}

export function cvUrl(): string {
  return assetUrl('Mosaad_Magdy_CV.pdf');
}
