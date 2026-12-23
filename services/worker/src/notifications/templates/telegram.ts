import type { TemplateContext, TemplateOutput } from './types';
import { alsoDownList, escapeMarkup, jsonOutput, reminderNote, statusText } from './format';

export function telegramTemplate(ctx: TemplateContext): TemplateOutput {
  const up = ctx.kind === 'recovered';
  const emoji = up ? '✅' : '🔴';
  const status = escapeHtml(statusText(ctx).replace('Still down','Sigue caído').replace('Down','Caído').replace('Operational','En servicio').replace('Degraded','Degradado').replace('Summary','Resumen'));

  const lines: string[] = [
    `${emoji} <b>${escapeHtml(ctx.monitorName)}</b>${reminderNote(ctx)}`,
    '',
    `<b>Estado:</b> ${status}`,
    `<b>Duración:</b> ${ctx.downtimeMinutes} minutos`,
  ];

  if (!up && ctx.reason) {
    lines.push(`<b>Motivo:</b> ${escapeHtml(ctx.reason)}`);
  }

  const alsoDown = alsoDownList(ctx);
  if (alsoDown) lines.push(`<b>También caídos:</b> ${escapeHtml(alsoDown)}`);

  if (ctx.targetUrl) lines.push('', `<code>${escapeHtml(ctx.targetUrl)}</code>`);
  lines.push(`<i>${ctx.timestamp}</i>`);

  const payload = {
    text: lines.join('\n'),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  };

  return jsonOutput(payload);
}

function escapeHtml(text: string): string {
  return escapeMarkup(text).replace(/"/g, '&quot;');
}
