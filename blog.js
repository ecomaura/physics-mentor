(function () {
  const root = document.getElementById('blog');
  if (!root) return;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeImg = u => (/^(images\/|https:\/\/)/.test(u || '') ? u : '');
  const fmt = d => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

  // content format: blank line = new paragraph, "## " = subheading, lines starting "- " = bullet list
  function renderContent(text) {
    return String(text || '').replace(/\r/g, '').split(/\n{2,}/).map(block => {
      block = block.trim();
      if (!block) return '';
      if (block.startsWith('## ')) {
        const lines = block.split('\n');
        const head = '<h3>' + esc(lines[0].slice(3)) + '</h3>';
        const rest = lines.slice(1).join('\n').trim();
        return head + (rest ? renderContent(rest) : '');
      }
      const lines = block.split('\n');
      if (lines.every(l => l.startsWith('- '))) return '<ul>' + lines.map(l => '<li>' + esc(l.slice(2)) + '</li>').join('') + '</ul>';
      return '<p>' + lines.map(esc).join('<br>') + '</p>';
    }).join('');
  }

  const cover = p => {
    const u = safeImg(p.image);
    return '<div class="cover">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(p.title) + '" loading="lazy">' : '<img class="fallback" src="images/logo.webp" alt="">') + '</div>';
  };

  function showList(posts) {
    document.title = 'Blog | Physics Mentor – Prabhakar Sir';
    const cats = [...new Set(posts.map(p => p.category).filter(Boolean))];
    let active = 'All';
    const draw = () => {
      const list = posts.filter(p => active === 'All' || p.category === active);
      root.innerHTML =
        (cats.length ? '<div class="chips">' + ['All'].concat(cats).map(c => '<button type="button" class="chip' + (c === active ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' : '') +
        (list.length ? '<div class="posts">' + list.map(p =>
          '<a class="post" href="blog.html?post=' + encodeURIComponent(p.id) + '">' + cover(p) +
          '<div class="body"><span class="meta">' + esc(p.category || 'Blog') + (p.date ? ' · ' + esc(fmt(p.date)) : '') + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt || '') + '</p></div></a>'
        ).join('') + '</div>' : '<p style="color:var(--mu)">No posts yet. Please check back soon.</p>');
      root.querySelectorAll('.chip').forEach(b => b.onclick = () => { active = b.dataset.c; draw(); });
    };
    draw();
  }

  function showPost(p) {
    document.title = p.title + ' | Physics Mentor';
    const u = safeImg(p.image);
    root.innerHTML = '<article class="article"><a class="back" href="blog.html">← All posts</a>' +
      '<span class="meta" style="display:block">' + esc(p.category || 'Blog') + (p.date ? ' · ' + esc(fmt(p.date)) : '') + (p.author ? ' · ' + esc(p.author) : '') + '</span>' +
      '<h1 style="font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.15;margin-top:8px">' + esc(p.title) + '</h1>' +
      (u ? '<img class="hero-img" src="' + esc(u) + '" alt="' + esc(p.title) + '">' : '') +
      renderContent(p.content) +
      '<p style="margin-top:30px"><a class="btn" href="contact.html">Book a free demo class</a></p></article>';
    window.scrollTo(0, 0);
  }

  fetch('blog/posts.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(posts => {
      posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      const id = new URLSearchParams(location.search).get('post');
      if (id) {
        const p = posts.find(x => x.id === id);
        if (p) return showPost(p);
        root.innerHTML = '<p>That post could not be found. <a class="back" href="blog.html">Back to all posts</a></p>';
        return;
      }
      showList(posts);
    })
    .catch(() => { root.innerHTML = '<p style="color:var(--mu)">Posts could not be loaded right now. Please try again later.</p>'; });
})();
