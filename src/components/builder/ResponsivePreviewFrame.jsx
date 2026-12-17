import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Renders preview content inside an isolated iframe so CSS media queries
 * (e.g. Tailwind sm:/md:/lg:) evaluate against the exact simulated device width
 * (390px mobile, 768px tablet, or full desktop) rather than the host viewport.
 */
export function ResponsivePreviewFrame({
  device = 'desktop',
  title = 'Website Responsive Preview',
  children,
}) {
  const iframeRef = useRef(null);
  const [mountNode, setMountNode] = useState(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const syncStyles = (targetDoc) => {
      if (!targetDoc?.head) return;
      targetDoc.head.innerHTML = '';

      const baseEl = targetDoc.createElement('base');
      baseEl.href = `${window.location.origin}/`;
      targetDoc.head.appendChild(baseEl);

      const metaCharset = targetDoc.createElement('meta');
      metaCharset.setAttribute('charset', 'UTF-8');
      targetDoc.head.appendChild(metaCharset);

      const metaViewport = targetDoc.createElement('meta');
      metaViewport.name = 'viewport';
      metaViewport.content = 'width=device-width, initial-scale=1.0';
      targetDoc.head.appendChild(metaViewport);

      document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
        targetDoc.head.appendChild(node.cloneNode(true));
      });
    };

    const setupDoc = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;

      if (!doc.getElementById('preview-portal-root')) {
        doc.open();
        doc.write(
          '<!DOCTYPE html><html><head></head><body style="margin:0;padding:0;overflow-x:hidden;"><div id="preview-portal-root"></div></body></html>'
        );
        doc.close();
      }
      syncStyles(doc);
      setMountNode(doc.getElementById('preview-portal-root'));
    };

    setupDoc();

    const observer = new MutationObserver(() => {
      if (iframe.contentDocument) syncStyles(iframe.contentDocument);
    });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });

    return () => observer.disconnect();
  }, []);

  const frameSizeStyle =
    device === 'mobile'
      ? { width: '390px', maxWidth: '100%', height: '740px', maxHeight: '100%' }
      : device === 'tablet'
      ? { width: '768px', maxWidth: '100%', height: '100%' }
      : { width: '100%', height: '100%' };

  return (
    <div
      style={frameSizeStyle}
      className="rounded-xl overflow-hidden border border-white/15 shadow-2xl shrink-0 bg-white transition-all duration-300"
    >
      <iframe
        ref={iframeRef}
        title={title}
        className="w-full h-full border-0 block"
      />
      {mountNode && createPortal(children, mountNode)}
    </div>
  );
}
