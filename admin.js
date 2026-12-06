(function () {
  const g = id => document.getElementById(id);
  const API = 'https://api.github.com';
  const POSTS_PATH = 'blog/posts.json';
  let cfg = null;      // { token, repo, branch }
  let imageBlob = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (el, msg, kind) => { el.textContent = msg; el.className = 'status' + (kind ? ' ' + kind : ''); };

  // ---------- GitHub helpers
  async function gh(path, opts) {
    const r = await fetch(API + path, Object.assign({}, opts, {
      headers: Object.assign({ Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token, 'X-GitHub-Api-Version': '2022-11-28' }, opts && opts.headers)
    }));
    let data = null;
    try { data = await r.json(); } catch (e) { /* empty body */ }
    if (!r.ok) { const err = new Error((data && data.message) || ('GitHub error ' + r.status)); err.status = r.status; throw err; }
    return data;
  }
  const b64FromText = t => { const bytes = new TextEncoder().encode(t); let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s); };
  const textFromB64 = b => { const bin = atob(b.replace(/\s/g, '')); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0)); return new TextDecoder().decode(bytes); };
  const blobToB64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = () => rej(new Error('Could not read the image.')); fr.readAsDataURL(blob); });
  const enc = p => p.split('/').map(encodeURIComponent).join('/');

  async function readPosts() {
    const f = await gh('/repos/' + cfg.repo + '/contents/' + enc(POSTS_PATH) + '?ref=' + encodeURIComponent(cfg.branch) + '&t=' + Date.now());
    return { sha: f.sha, posts: JSON.parse(textFromB64(f.content)) };
  }
  async function writePosts(posts, sha, message) {
    return gh('/repos/' + cfg.repo + '/contents/' + enc(POSTS_PATH), {
      method: 'PUT', body: JSON.stringify({ message, content: b64FromText(JSON.stringify(posts, null, 2) + '\n'), sha, branch: cfg.branch })
    });
  }
  // read-modify-write with one retry if someone else changed the file meanwhile
  async function updatePosts(mutator, message) {
    for (let i = 0; i < 2; i++) {
      const { sha, posts } = await readPosts();
      const next = mutator(posts);
      try { return await writePosts(next, sha, message); }
      catch (e) { if (i === 0 && (e.status === 409 || e.status === 422)) continue; throw e; }
    }
  }

  // ---------- connect
  function loadSaved() {
    try {
      const raw = localStorage.getItem('pm_admin') || sessionStorage.getItem('pm_admin');
      if (raw) { const s = JSON.parse(raw); g('token').value = s.token || ''; g('repo').value = s.repo || g('repo').value; g('branch').value = s.branch || g('branch').value; g('remember').checked = !!localStorage.getItem('pm_admin'); }
    } catch (e) { /* ignore */ }
  }
  async function connect() {
    const st = g('connStatus');
    cfg = { token: g('token').value.trim(), repo: g('repo').value.trim(), branch: g('branch').value.trim() || 'main' };
    if (!cfg.token || !/^[\w.-]+\/[\w.-]+$/.test(cfg.repo)) { say(st, 'Enter a token and the repository as owner/name.', 'err'); return; }
    say(st, 'Checking…');
    try {
      const repo = await gh('/repos/' + cfg.repo);
      if (repo.permissions && repo.permissions.push === false) throw new Error('This token can read the repository but cannot write to it. Give it Contents: Read and write.');
      await readPosts();
      const store = g('remember').checked ? localStorage : sessionStorage;
      localStorage.removeItem('pm_admin'); sessionStorage.removeItem('pm_admin');
      store.setItem('pm_admin', JSON.stringify(cfg));
      say(st, 'Connected to ' + cfg.repo + ' (' + cfg.branch + ').', 'ok');
      g('editor').hidden = false;
      refreshList();
    } catch (e) {
      g('editor').hidden = true;
      say(st, e.status === 401 ? 'The token was rejected. Check that it is correct and has not expired.' : e.status === 404 ? 'Repository, branch or blog/posts.json not found, or the token has no access to it.' : e.message, 'err');
    }
  }
  function disconnect() {
    localStorage.removeItem('pm_admin'); sessionStorage.removeItem('pm_admin');
    cfg = null; g('token').value = ''; g('editor').hidden = true; say(g('connStatus'), 'Disconnected. The token was removed from this browser.');
  }

  // ---------- image handling: resize + compress in the browser
  function prepareImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => {
        const max = 1400, k = Math.min(1, max / img.width);
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? resolve(b) : reject(new Error('Could not process the image.')), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This image format is not supported. Use JPG, PNG or WebP.')); };
      img.src = url;
    });
  }
  async function onImage() {
    const f = g('image').files[0]; const pv = g('preview'); imageBlob = null; pv.style.display = 'none';
    if (!f) return;
    try { imageBlob = await prepareImage(f); pv.src = URL.createObjectURL(imageBlob); pv.style.display = 'block'; say(g('postStatus'), ''); }
    catch (e) { g('image').value = ''; say(g('postStatus'), e.message, 'err'); }
  }

  // ---------- publish
  const slugify = t => t.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 50).replace(/^-|-$/g, '') || 'post';
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  async function publish(ev) {
    ev.preventDefault();
    const st = g('postStatus'), btn = g('publishBtn');
    const title = g('title').value.trim(), content = g('content').value.trim();
    if (!title || !content) { say(st, 'Title and content are required.', 'err'); return; }
    const id = slugify(title) + '-' + Date.now().toString(36);
    const post = {
      id, title, date: today(), author: g('author').value.trim() || 'Prabhakar Sir', category: g('category').value.trim() || 'General',
      excerpt: g('excerpt').value.trim() || content.replace(/^## .*$/gm, '').replace(/\s+/g, ' ').trim().slice(0, 150) + '…',
      image: '', content
    };
    btn.disabled = true;
    try {
      if (imageBlob) {
        say(st, 'Uploading image…');
        const path = 'images/blog/' + id + '.jpg';
        await gh('/repos/' + cfg.repo + '/contents/' + enc(path), { method: 'PUT', body: JSON.stringify({ message: 'Add blog image: ' + title, content: await blobToB64(imageBlob), branch: cfg.branch }) });
        post.image = path;
      }
      say(st, 'Publishing post…');
      await updatePosts(posts => [post].concat(posts), 'Add blog post: ' + title);
      say(st, 'Published. The live site updates in about a minute.', 'ok');
      g('postForm').reset(); g('author').value = 'Prabhakar Sir'; g('preview').style.display = 'none'; imageBlob = null;
      refreshList();
    } catch (e) {
      say(st, 'Could not publish: ' + e.message, 'err');
    } finally { btn.disabled = false; }
  }

  // ---------- existing posts
  async function refreshList() {
    const box = g('existing');
    try {
      const { posts } = await readPosts();
      box.innerHTML = posts.length ? posts.map(p => '<div class="admin-item"><span><b>' + esc(p.title) + '</b><br><span class="meta">' + esc(p.category || '') + ' · ' + esc(p.date || '') + '</span></span><button type="button" data-id="' + esc(p.id) + '">Delete</button></div>').join('') : '<p class="hint">No posts yet.</p>';
      box.querySelectorAll('button').forEach(b => b.onclick = () => remove(b.dataset.id));
    } catch (e) { box.innerHTML = '<p class="hint">Could not load posts: ' + esc(e.message) + '</p>'; }
  }
  async function remove(id) {
    if (!confirm('Delete this post? This cannot be undone from here.')) return;
    const st = g('postStatus');
    try { say(st, 'Deleting…'); await updatePosts(posts => posts.filter(p => p.id !== id), 'Delete blog post: ' + id); say(st, 'Post deleted. The live site updates in about a minute.', 'ok'); refreshList(); }
    catch (e) { say(st, 'Could not delete: ' + e.message, 'err'); }
  }

  g('connectBtn').onclick = connect;
  g('disconnectBtn').onclick = disconnect;
  g('image').onchange = onImage;
  g('postForm').onsubmit = publish;
  loadSaved();
})();
