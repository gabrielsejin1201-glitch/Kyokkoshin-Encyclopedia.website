/* KYOKKŌSHIN — visor universal de imágenes.
   Las vistas previas permanecen suavemente desenfocadas; el visor abre el archivo
   original sin filtros. Se aplica también a imágenes insertadas dinámicamente. */
(() => {
  'use strict';
  const overlay = document.getElementById('imageLightbox');
  const image = document.getElementById('imageLightboxImage');
  const caption = document.getElementById('imageLightboxCaption');
  const closeButton = document.getElementById('imageLightboxClose');
  const fullscreenButton = document.getElementById('imageLightboxFullscreen');
  if (!overlay || !image || !caption) return;

  let returnFocus = null;
  const isPreviewable = img => img instanceof HTMLImageElement
    && img.id !== 'imageLightboxImage'
    && !img.hasAttribute('data-no-preview')
    && !img.closest('#imageLightbox')
    // No insertar controles interactivos dentro de botones/enlaces ya existentes.
    && !img.closest('button, a, [role="button"]');

  function getHost(img) {
    let host = img.parentElement;
    if (!host) return null;
    if (host.tagName === 'PICTURE') host = host.parentElement;
    return host || null;
  }

  function attachPreview(img) {
    if (!isPreviewable(img) || img.dataset.previewProcessed === 'true') return;
    img.dataset.previewProcessed = 'true';
    img.classList.add('archive-image-softfocus');

    const host = getHost(img);
    if (!host) return;
    host.classList.add('image-preview-host');

    let trigger = [...host.querySelectorAll('[data-image-expand]')]
      .find(button => !button._previewImage);
    if (!trigger) {
      trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'image-expand-button universal-image-expand';
      trigger.setAttribute('data-image-expand', '');
      trigger.textContent = '⤢ Ampliar';
      trigger.setAttribute('aria-label', `Ampliar imagen: ${img.alt || 'imagen del Archivo'}`);
      host.appendChild(trigger);
    } else {
      trigger.classList.add('image-expand-button');
    }
    trigger._previewImage = img;
    trigger.style.setProperty('--image-preview-index', String([...host.querySelectorAll('[data-image-expand]')].indexOf(trigger)));
  }

  function scan(root = document) {
    if (root instanceof HTMLImageElement) attachPreview(root);
    root.querySelectorAll?.('img').forEach(attachPreview);
  }

  function close() {
    if (overlay.hidden) return;
    if (document.fullscreenElement === overlay && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    overlay.hidden = true;
    image.removeAttribute('src');
    caption.textContent = '';
    document.body.classList.remove('image-viewer-open');
    if (returnFocus?.isConnected) returnFocus.focus();
  }

  function open(source, alt, trigger) {
    if (!source) return;
    returnFocus = trigger || document.activeElement;
    image.src = source;
    image.alt = alt || 'Imagen ampliada';
    caption.textContent = alt || '';
    overlay.hidden = false;
    document.body.classList.add('image-viewer-open');
    closeButton?.focus();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('[data-image-expand]');
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      const img = trigger._previewImage
        || trigger.closest('.image-preview-host')?.querySelector('img');
      if (img) open(img.currentSrc || img.src, img.dataset.imageTitle || img.alt, trigger);
      return;
    }

    const target = event.target.closest?.('img');
    if (!target || !isPreviewable(target)) return;
    event.preventDefault();
    event.stopPropagation();
    open(target.currentSrc || target.src, target.dataset.imageTitle || target.alt, target);
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !overlay.hidden) close();
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[data-image-expand]')) {
      event.preventDefault();
      event.target.click();
    }
  });

  closeButton?.addEventListener('click', close);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) close();
    if (event.target === image) close();
  });
  fullscreenButton?.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === overlay) await document.exitFullscreen();
      else await overlay.requestFullscreen();
    } catch {
      caption.textContent = `${caption.textContent} · PANTALLA COMPLETA NO DISPONIBLE`.trim();
    }
  });

  scan();
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) scan(node);
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  window.ArchiveImageViewer = { scan, open, close };
})();
