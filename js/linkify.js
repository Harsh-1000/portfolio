/* LINKIFY: turns plain https:// addresses inside a chat or terminal line into safe clickable links (new tab).
   It only creates <a> elements from text nodes, so nothing is ever interpreted as HTML. */
(function (root) {
  const URL_RE = /https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]]/g;
  function linkify(el) {
    if (!el) return el;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest("a") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const t = n.nodeValue; URL_RE.lastIndex = 0; if (!URL_RE.test(t)) continue; URL_RE.lastIndex = 0;
      const frag = document.createDocumentFragment(); let last = 0, m;
      while ((m = URL_RE.exec(t))) {
        if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
        const a = document.createElement("a"); a.href = m[0]; a.textContent = m[0]; a.target = "_blank"; a.rel = "noopener noreferrer"; frag.appendChild(a); last = m.index + m[0].length;
      }
      if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      n.parentNode.replaceChild(frag, n);
    }
    return el;
  }
  root.Linkify = linkify;
})(typeof window !== "undefined" ? window : globalThis);
