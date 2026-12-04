/**
 * A small PDF writer for reports: text, lines, filled boxes, tables and a line
 * chart on US Letter pages. No dependency and no native module, so Android and
 * the web build produce the same file.
 *
 * Uses the two standard fonts every PDF reader has (Helvetica and
 * Helvetica-Bold) in WinAnsi encoding, so text outside Latin-1 plus a few
 * typographic marks is replaced with "?".
 *
 * Coordinates in this API are points from the TOP-left; PDF counts from the
 * bottom, and `pdfY` converts.
 */

const PAGE_W = 612;
const PAGE_H = 792;
export const MARGIN = 48;
export const CONTENT_W = PAGE_W - MARGIN * 2;

// Glyph widths (1/1000 em) for ASCII 32-126, from the Adobe AFM files.
// prettier-ignore
const HELVETICA = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
// prettier-ignore
const HELVETICA_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

// Unicode → WinAnsi for the marks the app actually prints.
const WIN_ANSI: Record<string, number> = {
  '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94,
  '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99, '−': 0x2d,
};
// Marks with no WinAnsi glyph, spelled out.
const SPELLED: Record<string, string> = { '≥': '>=', '≤': '<=', '→': '->', '✓': 'Yes' };

/** One byte per character, as a JS string of char codes 0-255. */
function encode(text: string): string {
  let out = '';
  for (const raw of text) {
    const ch = SPELLED[raw] ?? raw;
    if (ch.length > 1) {
      out += ch;
      continue;
    }
    const code = ch.codePointAt(0) ?? 63;
    if (WIN_ANSI[ch] !== undefined) out += String.fromCharCode(WIN_ANSI[ch]);
    else if (code >= 32 && code <= 126) out += ch;
    else if (code >= 0xa0 && code <= 0xff) out += ch;
    else if (ch === '\t') out += ' ';
    else out += '?';
  }
  return out;
}

function escapeText(bytes: string): string {
  return bytes.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function charWidth(code: number, bold: boolean): number {
  if (code >= 32 && code <= 126) return (bold ? HELVETICA_BOLD : HELVETICA)[code - 32];
  if (code === 0x95) return 350;
  if (code === 0x85) return 1000;
  if (code === 0x97) return 1000;
  if (code === 0xb7) return 278;
  return 556;
}

export function textWidth(text: string, size: number, bold = false): number {
  const bytes = encode(text);
  let w = 0;
  for (let i = 0; i < bytes.length; i++) w += charWidth(bytes.charCodeAt(i), bold);
  return (w * size) / 1000;
}

/** Hex colour "#RRGGBB" → "r g b" in 0-1. */
function rgb(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3));
  return c.join(' ');
}

const num = (v: number) => (Math.round(v * 100) / 100).toString();
const pdfY = (y: number) => PAGE_H - y;

export interface TextOptions {
  size?: number;
  bold?: boolean;
  color?: string;
}

export interface TableColumn {
  label: string;
  /** Share of the table width; the shares are normalised. */
  width: number;
  align?: 'left' | 'right';
}

export const INK = '#111827';
export const DIM = '#6B7280';
export const RULE = '#D1D5DB';
export const ZEBRA = '#F3F4F6';
export const ACCENT = '#059669';

export class PdfDoc {
  private pages: string[][] = [];
  private ops: string[] = [];
  /** Cursor for the flow helpers, from the top of the page. */
  y = MARGIN;
  private title: string;
  private footer: string;

  constructor(title: string, footer: string) {
    this.title = title;
    this.footer = footer;
    this.newPage();
  }

  newPage(): void {
    this.ops = [];
    this.pages.push(this.ops);
    this.y = MARGIN;
  }

  /** Starts a new page if fewer than `height` points are left. */
  ensure(height: number): void {
    if (this.y + height > PAGE_H - MARGIN - 18) this.newPage();
  }

  /* -------------------------------------------------------- primitives */

  text(x: number, y: number, text: string, o: TextOptions = {}): void {
    const size = o.size ?? 10;
    this.ops.push(
      `BT /${o.bold ? 'F2' : 'F1'} ${size} Tf ${rgb(o.color ?? INK)} rg ${num(x)} ${num(pdfY(y + size * 0.8))} Td (${escapeText(encode(text))}) Tj ET`,
    );
  }

  textRight(xRight: number, y: number, text: string, o: TextOptions = {}): void {
    this.text(xRight - textWidth(text, o.size ?? 10, o.bold), y, text, o);
  }

  line(x1: number, y1: number, x2: number, y2: number, color = RULE, width = 0.75): void {
    this.ops.push(`${rgb(color)} RG ${width} w ${num(x1)} ${num(pdfY(y1))} m ${num(x2)} ${num(pdfY(y2))} l S`);
  }

  rect(x: number, y: number, w: number, h: number, fill: string): void {
    this.ops.push(`${rgb(fill)} rg ${num(x)} ${num(pdfY(y + h))} ${num(w)} ${num(h)} re f`);
  }

  polyline(points: [number, number][], color: string, width = 1.5): void {
    if (points.length < 2) return;
    const path = points.map(([x, y], i) => `${num(x)} ${num(pdfY(y))} ${i === 0 ? 'm' : 'l'}`).join(' ');
    this.ops.push(`${rgb(color)} RG ${width} w 1 J 1 j ${path} S`);
  }

  /** Breaks text into lines no wider than `width`. */
  wrap(text: string, width: number, size: number, bold = false): string[] {
    const lines: string[] = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (textWidth(next, size, bold) > width && line) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }

  /* -------------------------------------------------------- flow helpers */

  /** Report title block at the top of the first page. */
  header(subtitle: string): void {
    this.text(MARGIN, this.y, 'MacroSnap', { size: 9, bold: true, color: ACCENT });
    this.y += 14;
    this.text(MARGIN, this.y, this.title, { size: 20, bold: true });
    this.y += 26;
    this.text(MARGIN, this.y, subtitle, { size: 10, color: DIM });
    this.y += 16;
    this.line(MARGIN, this.y, PAGE_W - MARGIN, this.y, INK, 1);
    this.y += 14;
  }

  heading(text: string): void {
    this.ensure(48);
    this.y += 8;
    this.text(MARGIN, this.y, text, { size: 13, bold: true });
    this.y += 19;
  }

  paragraph(text: string, o: TextOptions = {}): void {
    const size = o.size ?? 10;
    for (const line of this.wrap(text, CONTENT_W, size, o.bold)) {
      this.ensure(size * 1.45);
      this.text(MARGIN, this.y, line, o);
      this.y += size * 1.45;
    }
    this.y += 4;
  }

  /**
   * Label / value pairs, two to a row. A pair too long for half the width
   * gets a row of its own rather than overlapping its neighbour.
   */
  facts(pairs: [string, string][]): void {
    const colW = CONTENT_W / 2;
    const fits = ([label, value]: [string, string]) => textWidth(label, 9) + textWidth(value, 10, true) + 16 <= colW - 12;
    const draw = ([label, value]: [string, string], x: number, w: number) => {
      this.text(x, this.y, label, { size: 9, color: DIM });
      this.textRight(x + w, this.y, value, { size: 10, bold: true });
    };
    let i = 0;
    while (i < pairs.length) {
      this.ensure(16);
      const a = pairs[i];
      const b = pairs[i + 1];
      if (fits(a) && b && fits(b)) {
        draw(a, MARGIN, colW - 12);
        draw(b, MARGIN + colW, colW - 12);
        i += 2;
      } else if (fits(a)) {
        draw(a, MARGIN, colW - 12);
        i += 1;
      } else {
        draw(a, MARGIN, CONTENT_W - 12);
        i += 1;
      }
      this.y += 16;
    }
    this.y += 4;
  }

  table(columns: TableColumn[], rows: string[][], o: { size?: number } = {}): void {
    const size = o.size ?? 9;
    const total = columns.reduce((s, c) => s + c.width, 0);
    const widths = columns.map((c) => (c.width / total) * CONTENT_W);
    const rowH = size + 7;

    const drawHeader = () => {
      let x = MARGIN;
      columns.forEach((c, i) => {
        if (c.align === 'right') this.textRight(x + widths[i] - 4, this.y, c.label, { size, bold: true, color: DIM });
        else this.text(x + 4, this.y, c.label, { size, bold: true, color: DIM });
        x += widths[i];
      });
      this.y += rowH - 2;
      this.line(MARGIN, this.y - 3, PAGE_W - MARGIN, this.y - 3, INK, 0.75);
    };

    this.ensure(rowH * 3);
    drawHeader();
    rows.forEach((row, r) => {
      if (this.y + rowH > PAGE_H - MARGIN - 18) {
        this.newPage();
        drawHeader();
      }
      if (r % 2 === 1) this.rect(MARGIN, this.y - 3, CONTENT_W, rowH, ZEBRA);
      let x = MARGIN;
      row.forEach((cell, i) => {
        const col = columns[i];
        let value = cell;
        // Truncate rather than overflow into the next column.
        while (value.length > 1 && textWidth(value, size) > widths[i] - 8) value = value.slice(0, -2) + '…';
        if (col?.align === 'right') this.textRight(x + widths[i] - 4, this.y, value, { size });
        else this.text(x + 4, this.y, value, { size });
        x += widths[i];
      });
      this.y += rowH;
    });
    this.y += 8;
  }

  /**
   * A simple line chart. Null values leave gaps, unless `connectGaps` (for
   * sparse series like weigh-ins, where a dot every few days is the norm).
   */
  chart(values: (number | null)[], o: { height?: number; color?: string; format?: (v: number) => string; band?: [number, number]; connectGaps?: boolean }): void {
    const h = o.height ?? 110;
    this.ensure(h + 24);
    const present = values.filter((v): v is number => v !== null);
    if (present.length < 2) return;
    let min = Math.min(...present);
    let max = Math.max(...present);
    if (o.band) {
      min = Math.min(min, o.band[0]);
      max = Math.max(max, o.band[1]);
    }
    if (max - min < 1e-6) {
      max += 1;
      min -= 1;
    }
    const pad = (max - min) * 0.1;
    min -= pad;
    max += pad;
    const left = MARGIN + 44;
    const w = CONTENT_W - 44;
    const top = this.y;
    const yOf = (v: number) => top + h - ((v - min) / (max - min)) * h;
    const xOf = (i: number) => left + (values.length === 1 ? w / 2 : (i / (values.length - 1)) * w);
    const fmt = o.format ?? ((v: number) => v.toFixed(1));

    if (o.band) this.rect(left, yOf(o.band[1]), w, yOf(o.band[0]) - yOf(o.band[1]), '#DCFCE7');
    this.line(left, top, left, top + h, RULE);
    this.line(left, top + h, left + w, top + h, RULE);
    this.textRight(left - 4, top - 4, fmt(max), { size: 7, color: DIM });
    this.textRight(left - 4, top + h - 8, fmt(min), { size: 7, color: DIM });

    let run: [number, number][] = [];
    values.forEach((v, i) => {
      if (v === null) {
        if (o.connectGaps) return;
        this.polyline(run, o.color ?? ACCENT);
        run = [];
      } else run.push([xOf(i), yOf(v)]);
    });
    this.polyline(run, o.color ?? ACCENT);
    values.forEach((v, i) => {
      if (v !== null) this.rect(xOf(i) - 1.5, yOf(v) - 1.5, 3, 3, o.color ?? ACCENT);
    });
    this.y += h + 16;
  }

  /* ------------------------------------------------------------- output */

  /** The finished file. Page numbers and the footer are stamped here. */
  toBytes(): Uint8Array {
    const pageCount = this.pages.length;
    this.pages.forEach((ops, i) => {
      ops.push(
        `BT /F1 8 Tf ${rgb(DIM)} rg ${MARGIN} 28 Td (${escapeText(encode(this.footer))}) Tj ET`,
        `BT /F1 8 Tf ${rgb(DIM)} rg ${num(PAGE_W - MARGIN - textWidth(`Page ${i + 1} of ${pageCount}`, 8))} 28 Td (Page ${i + 1} of ${pageCount}) Tj ET`,
      );
    });

    const objects: string[] = [];
    const add = (body: string) => {
      objects.push(body);
      return objects.length;
    };
    const catalog = add('');
    const pagesObj = add('');
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids: number[] = [];
    for (const ops of this.pages) {
      const stream = ops.join('\n');
      const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      kids.push(
        add(
          `<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`,
        ),
      );
    }
    objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
    objects[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    const info = add(`<< /Title (${escapeText(encode(this.title))}) /Producer (MacroSnap) >>`);

    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
    const offsets: number[] = [];
    objects.forEach((body, i) => {
      offsets.push(out.length);
      out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xref = out.length;
    out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (const o of offsets) out += `${String(o).padStart(10, '0')} 00000 n \n`;
    out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
    return bytes;
  }
}
