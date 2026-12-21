class ProjectCard extends HTMLElement {
  connectedCallback() {
    const name        = this.getAttribute('name') || '';
    const description = this.getAttribute('description') || '';
    const stack       = this.getAttribute('stack') || '';
    const status      = this.getAttribute('status') || 'soon';
    const label       = this.getAttribute('label') || status;
    const delay       = this.getAttribute('delay') || '0s';
    const color       = this.getAttribute('color') || '#e51300';
    const href        = this.getAttribute('href');
    const icon        = this.getAttribute('icon') || name.slice(0, 2);

    const isActive  = status === 'active';
    // Upcoming work gets the solid red highlight card
    const highlight = !isActive;
    const tag       = href ? 'a' : 'div';

    const iconStyle = highlight
      ? 'color:#fff;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.35)'
      : `color:${color};background:${hexToRgba(color, 0.1)};border:1px solid ${hexToRgba(color, 0.25)}`;
    const badgeStyle = highlight
      ? 'color:#fff;background:rgba(255,255,255,0.15)'
      : 'color:#6f6f84;background:rgba(7,7,11,0.05)';
    const footer = stack
      ? `<p class="font-mono text-xs text-muted pt-6">${stack}</p>`
      : href
        ? `<p class="pt-6"><span class="pc-chevron" aria-hidden="true"></span></p>`
        : '';

    this.innerHTML = `
      <${tag} ${href ? `href="${href}"` : ''} class="infra-card project-card ${highlight ? 'card-highlight' : ''} p-8 h-full flex flex-col ${href ? 'cursor-pointer' : 'cursor-default'} fade-in"
           style="transition-delay:${delay}">
        <div class="flex items-center justify-between mb-10">
          <span class="project-icon shrink-0 font-mono text-sm flex items-center justify-center"
                aria-hidden="true"
                style="width:40px;height:40px;border-radius:6px;letter-spacing:-0.02em;${iconStyle}">${icon}</span>
          <span class="text-xs font-medium px-2 py-1 rounded" style="${badgeStyle}">${label}</span>
        </div>
        <p class="font-serif text-2xl mb-3 infra-title" style="color:${color}">${name}</p>
        <p class="text-sm ${highlight ? '' : 'text-muted'} leading-relaxed" ${highlight ? 'style="color:rgba(255,255,255,0.88)"' : ''}>${description}</p>
        <div class="mt-auto">${footer}</div>
      </${tag}>
    `;
  }
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToRgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

customElements.define('project-card', ProjectCard);
