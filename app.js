const source = document.querySelector('#sourceText');
const output = document.querySelector('#outputContent');
const wordCount = document.querySelector('#wordCount');
const outputStats = document.querySelector('#outputStats');
const convertButton = document.querySelector('#convertButton');
const copyMarkdownButton = document.querySelector('#copyMarkdownButton');
const copyTextButton = document.querySelector('#copyTextButton');
const clearButton = document.querySelector('#clearButton');
const formatMode = document.querySelector('#formatMode');
const toast = document.querySelector('#toast');
let language = 'es';
let markdown = '';
let translator;

const labels = { es: { words: 'palabras', empty: 'Aún no hay contenido', copiedMd: 'Markdown copiado', copiedText: 'Texto copiado', generic: 'Documento', details: 'Detalles', summary: 'Resumen' }, en: { words: 'words', empty: 'No content yet', copiedMd: 'Markdown copied', copiedText: 'Text copied', generic: 'Document', details: 'Details', summary: 'Summary' } };

function escapeHtml(value) { return value.replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[char])); }
function inlineMarkdown(value) { return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>'); }
function countWords(text) { return (text.trim().match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length; }
function titleCase(text) { return text.replace(/^[-*•\d.\s]+/, '').trim().replace(/[.:;]$/, ''); }
function looksLikeHeading(line, index) { const clean = titleCase(line); return clean.length > 2 && clean.length < 68 && !/[.!?]$/.test(clean) && (index === 0 || /^[A-ZÁÉÍÓÚÜÑ0-9]/.test(clean)) && !/^[-*•]|^\d+[.)]/.test(line); }
function toMarkdown(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const smart = formatMode.value === 'smart';
  const out = []; let inList = false;
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) { if (out.at(-1) !== '') out.push(''); inList = false; return; }
    const list = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+)/);
    const quote = line.match(/^>\s*(.+)/);
    if (/^#{1,6}\s/.test(line)) { out.push(line); inList = false; return; }
    if (quote) { out.push(`> ${quote[1]}`); inList = false; return; }
    if (list) { const marker = /^\d/.test(line) ? '1.' : '-'; out.push(`${marker} ${list[1]}`); inList = true; return; }
    if (smart && looksLikeHeading(line, index) && (!inList || index === 0)) { out.push(`${index === 0 ? '#' : '##'} ${titleCase(line)}`); inList = false; return; }
    out.push(line);
    inList = false;
  });
  const cleaned = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!cleaned) return '';
  if (!smart) return cleaned;
  if (!cleaned.startsWith('#') && language === 'en') return `# ${labels.en.generic}\n\n${cleaned}`;
  return cleaned;
}
async function getEnglishTranslator() {
  if (translator) return translator;
  if (!('Translator' in window)) {
    throw new Error('Este navegador no tiene disponible el traductor local.');
  }
  const options = { sourceLanguage: 'es', targetLanguage: 'en' };
  const availability = await window.Translator.availability(options);
  if (availability === 'unavailable') {
    throw new Error('No está disponible el paquete de traducción local inglés-español.');
  }
  translator = await window.Translator.create(options);
  return translator;
}
function translateMarkdownToEnglish(md) {
  return getEnglishTranslator().then(localTranslator => Promise.all(md.split('\n').map(async line => {
    if (!line.trim()) return line;
    const match = line.match(/^(#{1,6}\s+|>\s+|-\s+|1\.\s+)?(.*)$/);
    return `${match[1] || ''}${match[2] ? await localTranslator.translate(match[2]) : ''}`;
  }))).then(lines => lines.join('\n'));
}
function render(md) {
  if (!md) { output.className = 'output-content empty'; output.innerHTML = '<div class="empty-state"><span class="empty-icon" aria-hidden="true">✦</span><p>Tu documento aparecerá aquí.</p><span>Detectaremos títulos, listas y párrafos para dejarlo listo para pegar.</span></div>'; return; }
  const html = md.split('\n').map(line => {
    if (/^###\s+/.test(line)) return `<h3>${inlineMarkdown(line.slice(4))}</h3>`;
    if (/^##\s+/.test(line)) return `<h2>${inlineMarkdown(line.slice(3))}</h2>`;
    if (/^#\s+/.test(line)) return `<h1>${inlineMarkdown(line.slice(2))}</h1>`;
    if (/^>\s+/.test(line)) return `<blockquote>${inlineMarkdown(line.slice(2))}</blockquote>`;
    if (/^-\s+/.test(line)) return `<li data-type="ul">${inlineMarkdown(line.slice(2))}</li>`;
    if (/^1\.\s+/.test(line)) return `<li data-type="ol">${inlineMarkdown(line.slice(3))}</li>`;
    return line ? `<p>${inlineMarkdown(line)}</p>` : '';
  }).join('');
  const grouped = html.replace(/(<li data-type="ul">.*?<\/li>)+/g, match => `<ul>${match.replace(/ data-type="ul"/g, '')}</ul>`).replace(/(<li data-type="ol">.*?<\/li>)+/g, match => `<ol>${match.replace(/ data-type="ol"/g, '')}</ol>`);
  output.className = 'output-content markdown-output'; output.innerHTML = grouped;
}
async function convert() {
  const structuredMarkdown = toMarkdown(source.value);
  if (!structuredMarkdown) {
    markdown = '';
    render(markdown);
    outputStats.textContent = labels[language].empty;
    copyMarkdownButton.disabled = true;
    copyTextButton.disabled = true;
    return;
  }
  convertButton.disabled = true;
  convertButton.textContent = language === 'en' ? 'Translating…' : 'Convirtiendo…';
  outputStats.textContent = language === 'en' ? 'Traduciendo localmente…' : 'Estructurando…';
  try {
    markdown = language === 'en' ? await translateMarkdownToEnglish(structuredMarkdown) : structuredMarkdown;
    render(markdown);
    const words = countWords(markdown);
    outputStats.textContent = `${words} ${labels[language].words} · ${markdown.split('\n').filter(Boolean).length} bloques`;
    copyMarkdownButton.disabled = false;
    copyTextButton.disabled = false;
  } catch (error) {
    markdown = '';
    render(markdown);
    outputStats.textContent = error.message;
    copyMarkdownButton.disabled = true;
    copyTextButton.disabled = true;
    showToast(error.message);
  } finally {
    convertButton.disabled = false;
    convertButton.innerHTML = 'Convertir <span aria-hidden="true">→</span>';
  }
}
function updateCount() { wordCount.textContent = `${countWords(source.value)} ${labels[language].words}`; }
function showToast(message) { toast.textContent = message; toast.classList.add('visible'); window.setTimeout(() => toast.classList.remove('visible'), 1800); }
async function copy(value, message) { try { await navigator.clipboard.writeText(value); showToast(message); } catch { const field = document.createElement('textarea'); field.value = value; document.body.append(field); field.select(); document.execCommand('copy'); field.remove(); showToast(message); } }
function plainText(md) { return md.replace(/^#{1,6}\s+/gm, '').replace(/^[-*]\s+/gm, '• ').replace(/^1\.\s+/gm, '1. ').replace(/^>\s?/gm, '').replace(/\*\*/g, '').replace(/`/g, ''); }
source.addEventListener('input', updateCount);
source.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); convert(); } });
convertButton.addEventListener('click', convert); formatMode.addEventListener('change', () => { if (markdown) convert(); });
clearButton.addEventListener('click', () => { source.value = ''; markdown = ''; updateCount(); render(markdown); outputStats.textContent = labels[language].empty; copyMarkdownButton.disabled = true; copyTextButton.disabled = true; source.focus(); });
copyMarkdownButton.addEventListener('click', () => copy(markdown, labels[language].copiedMd));
copyTextButton.addEventListener('click', () => copy(plainText(markdown), labels[language].copiedText));
document.querySelectorAll('.lang-btn').forEach(button => button.addEventListener('click', () => { language = button.dataset.language; document.querySelectorAll('.lang-btn').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', active); }); updateCount(); }));
updateCount();
