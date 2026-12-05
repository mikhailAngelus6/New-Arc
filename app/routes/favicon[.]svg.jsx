export function loader() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#202122"/><path d="M18 14v36M18 50h36" fill="none" stroke="#d3f451" stroke-width="5" stroke-linecap="round"/><path d="M18 40l10-10 8 7 14-17" fill="none" stroke="#f0f0ef" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" },
  });
}
