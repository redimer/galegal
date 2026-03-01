import fs from 'fs/promises';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export async function extractText(filePath: string, mimeType: string) {
  const buffer = await fs.readFile(filePath);
  if (mimeType.includes('pdf')) {
    const data = await pdf(buffer);
    return data.text;
  }
  if (mimeType.includes('word') || filePath.endsWith('.docx')) {
    const data = await mammoth.extractRawText({ buffer });
    return data.value;
  }
  return buffer.toString('utf-8');
}

export function normalizeText(text: string) {
  return text
    .replace(/\f/g, '\n')
    .replace(/^\s*\d+\s*$/gm, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function splitSections(text: string) {
  const lines = text.split('\n');
  const sections: { heading: string; body: string }[] = [];
  let current = { heading: 'General', body: '' };
  const headingRegex = /^((\d+(\.\d+)*)\.?\s+|Section\s+\d+|§\s*\d+)/i;
  for (const line of lines) {
    if (headingRegex.test(line.trim())) {
      sections.push(current);
      current = { heading: line.trim(), body: '' };
    } else {
      current.body += `${line}\n`;
    }
  }
  sections.push(current);
  return sections.filter((s) => s.body.trim() || s.heading !== 'General');
}
