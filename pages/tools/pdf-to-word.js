(function () {
  const pdfInput = document.getElementById('pdfInput');
  const pageBreakMode = document.getElementById('pageBreakMode');
  const maxPagesInput = document.getElementById('maxPagesInput');
  const docPreview = document.getElementById('docPreview');
  const previewBtn = document.getElementById('previewBtn');
  const downloadDocBtn = document.getElementById('downloadDocBtn');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');
  const statusMsg = document.getElementById('statusMsg');
  const wordPreviewBox = document.getElementById('wordPreviewBox');

  let sourceFileName = 'converted-document';
  let lastExtractedText = '';
  let preparedDocBlob = null;

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sanitizeFileName(name) {
    const cleaned = String(name || '')
      .replace(/\.pdf$/i, '')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned || 'converted-document';
  }

  function normalizeExtractedText(text) {
    return String(text || '').replace(/\uFFFD/g, '₹');
  }

  function setBusy(busy) {
    if (pdfInput) pdfInput.disabled = busy;
    if (previewBtn) previewBtn.disabled = busy;
    if (copyBtn) copyBtn.disabled = busy;
    if (clearBtn) clearBtn.disabled = busy;
  }

  function resetDownloadState() {
    preparedDocBlob = null;
    if (downloadDocBtn) downloadDocBtn.classList.remove('is-ready');
    if (wordPreviewBox) {
      wordPreviewBox.classList.remove('is-ready');
      wordPreviewBox.innerHTML = '';
    }
  }

  async function extractPdfTextFast(file, opts) {
    if (!window.pdfjsLib) {
      throw new Error('PDF.js load nahi hua—internet/adblocker check karein.');
    }

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({
      data: buffer,
      useWorkerFetch: true,
      isEvalSupported: false,
      disableFontFace: true
    }).promise;

    try {
      const maxPages = opts.maxPages || 0;
      const totalPages = maxPages > 0 ? Math.min(pdf.numPages, maxPages) : pdf.numPages;
      const chunks = [];

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        statusMsg.textContent = 'Reading page ' + pageNum + ' of ' + totalPages + '...';
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent({ disableCombineTextItems: false });

        const linesMap = new Map();
        for (let i = 0; i < content.items.length; i++) {
          const item = content.items[i];
          const str = item.str && item.str.trim();
          if (!str) continue;

          const y = Math.round(item.transform[5] / 4) * 4;
          if (!linesMap.has(y)) linesMap.set(y, []);
          linesMap.get(y).push({ x: item.transform[4], str: str });
        }

        const pageText = Array.from(linesMap.entries())
          .sort(function (a, b) { return b[0] - a[0]; })
          .map(function (entry) {
            return entry[1]
              .sort(function (a, b) { return a.x - b.x; })
              .map(function (it) { return it.str; })
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
          })
          .filter(Boolean)
          .join('\n');

        chunks.push(opts.keepBreaks ? '--- Page ' + pageNum + ' ---\n' + pageText : pageText);
        page.cleanup();

        if (pageNum % 2 === 0) {
          await new Promise(function (r) { setTimeout(r, 0); });
        }
      }

      return normalizeExtractedText(chunks.join('\n\n'));
    } finally {
      try {
        await pdf.destroy();
      } catch (_) {}
    }
  }

  function prepareWordDocument(text) {
    const cleanText = normalizeExtractedText(text);
    const paragraphs = cleanText
      .split(/\n{2,}/)
      .map(function (block) {
        return '<p>' + escapeHtml(block).replace(/\n/g, '<br>') + '</p>';
      })
      .join('\n');

    const docParts = [
      '<!DOCTYPE html>',
      '<html xmlns:o="urn:schemas-microsoft-com:office:office"',
      ' xmlns:w="urn:schemas-microsoft-com:office:word"',
      ' xmlns="http://www.w3.org/TR/REC-html40">',
      '<head><meta charset="utf-8"><title>' + escapeHtml(sourceFileName) + '</title>',
      '<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;color:#111827;}p{margin:0 0 10pt;}</style>',
      '</head><body>',
      paragraphs,
      '</body></html>'
    ];

    preparedDocBlob = new Blob(['\ufeff', docParts.join('\n')], {
      type: 'application/msword;charset=utf-8'
    });

    lastExtractedText = cleanText.trim();

    if (wordPreviewBox) {
      wordPreviewBox.innerHTML = paragraphs;
      wordPreviewBox.classList.add('is-ready');
    }

    if (downloadDocBtn) {
      downloadDocBtn.classList.add('is-ready');
    }

    statusMsg.textContent = 'Preview ready. Ab Download Word (.doc) button se save karein.';
  }

  pdfInput.addEventListener('change', async function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    resetDownloadState();
    sourceFileName = sanitizeFileName(file.name);
    const maxPages = Math.max(0, parseInt(maxPagesInput.value, 10) || 0);

    setBusy(true);
    try {
      const text = await extractPdfTextFast(file, {
        maxPages: maxPages,
        keepBreaks: pageBreakMode.value === 'yes'
      });
      docPreview.value = text;

      if (!text.trim()) {
        statusMsg.textContent = 'Is PDF mein selectable text nahi mila (scanned PDF ke liye OCR use karein).';
        return;
      }
      prepareWordDocument(text);
    } catch (err) {
      statusMsg.textContent = 'Error: ' + (err && err.message ? err.message : 'PDF read nahi ho paayi.');
    } finally {
      setBusy(false);
    }
  });

  previewBtn.addEventListener('click', function () {
    const text = docPreview.value.trim();
    if (!text) {
      statusMsg.textContent = 'Pehle PDF upload karein ya text box mein content dalein.';
      return;
    }
    prepareWordDocument(text);
  });

  docPreview.addEventListener('input', function () {
    if (docPreview.value.trim() !== lastExtractedText) {
      resetDownloadState();
      statusMsg.textContent = 'Text badla hai—pehle "Preview Word Document" par click karein.';
    }
  });

  downloadDocBtn.addEventListener('click', function () {
    if (!preparedDocBlob) {
      statusMsg.textContent = 'Pehle preview generate karein.';
      return;
    }
    const url = URL.createObjectURL(preparedDocBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = sourceFileName + '.doc';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    statusMsg.textContent = sourceFileName + '.doc download ho gayi.';
  });

  copyBtn.addEventListener('click', async function () {
    if (!docPreview.value.trim()) {
      statusMsg.textContent = 'Copy karne ke liye text nahi hai.';
      return;
    }
    try {
      await navigator.clipboard.writeText(docPreview.value);
      statusMsg.textContent = 'Text copy ho gaya.';
    } catch (_) {
      docPreview.select();
      document.execCommand('copy');
      statusMsg.textContent = 'Text copy ho gaya.';
    }
  });

  clearBtn.addEventListener('click', function () {
    pdfInput.value = '';
    docPreview.value = '';
    lastExtractedText = '';
    sourceFileName = 'converted-document';
    resetDownloadState();
    statusMsg.textContent = '';
  });
})();
