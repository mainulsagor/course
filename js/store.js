/* One data layer, two back ends: Supabase (real accounts) or this browser (demo mode). */
(function () {
  var cfg = window.EU_CONFIG;
  var live = !!(cfg.supabaseUrl && cfg.supabaseKey);
  var root = new URL('..', document.currentScript.src).href;
  var IMG_LIMIT = 800;

  function uid() { return Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
  var DOMAIN = '@user.eudaimonia.invalid';   // Supabase needs an email; members never see or type this
  function userKey(u) { return String(u || '').trim().toLowerCase(); }
  function fail(m) { throw new Error(m); }
  function checkName(n) { if (!n || n.trim().length < 2) fail('Enter your name.'); }
  function checkPassword(p) { if (!p || p.length < 8) fail('Use a password of at least 8 characters.'); }
  function readAsDataURL(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(blob); }); }
  async function shrink(file) {
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) fail('Choose a JPG, PNG, WebP or GIF image.');
    var bmp = await createImageBitmap(file), k = Math.min(1, IMG_LIMIT / Math.max(bmp.width, bmp.height));
    var c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.82); });
  }

  /* ---------------- demo back end ---------------- */
  function demoBackend() {
    function get(k, d) { try { var v = JSON.parse(localStorage.getItem('eu_demo2_' + k)); return v == null ? d : v; } catch (e) { return d; } }
    function put(k, v) { try { localStorage.setItem('eu_demo2_' + k, JSON.stringify(v)); } catch (e) { fail('This browser is out of space. Demo mode holds only a few files; connect Supabase for more.'); } }
    async function hash(pw, salt) {
      var e = new TextEncoder(), key = await crypto.subtle.importKey('raw', e.encode(pw), 'PBKDF2', false, ['deriveBits']);
      var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(salt), iterations: 100000 }, key, 256);
      return Array.from(new Uint8Array(bits), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    async function users() {
      var u = get('users', null);
      if (!u) {
        u = [{ id: 'admin', name: 'Admin', username: 'admin', role: 'admin', blocked: false, salt: 'demo', hash: await hash('Admin@12345', 'demo') }];
        put('users', u);
      }
      return u;
    }
    function pub(u) { return u && { id: u.id, name: u.name, username: u.username, role: u.role, blocked: u.blocked }; }
    var me = null;
    function admin() { if (!me || me.role !== 'admin') fail('Only an admin can do this.'); }
    function member() { if (!me) fail('Log in first.'); }
    return {
      async init() { var id = get('session', null); me = pub((await users()).find(function (u) { return u.id === id && !u.blocked; })) || null; return me; },
      async register(p) {
        var all = await users(), name = userKey(p.username);
        if (all.some(function (u) { return u.username === name; })) fail('That user name is taken. Choose another.');
        var u = { id: uid(), name: p.name.trim(), username: name, role: 'user', blocked: false, salt: uid() };
        u.hash = await hash(p.password, u.salt); all.push(u); put('users', all); put('session', u.id); me = pub(u); return {};
      },
      async login(who, pw) {
        var u = (await users()).find(function (x) { return x.username === userKey(who); });
        if (!u || (await hash(pw, u.salt)) !== u.hash) fail('User name or password is wrong.');
        if (u.blocked) fail('This account is blocked. Contact the admin.');
        put('session', u.id); me = pub(u);
      },
      async logout() { localStorage.removeItem('eu_demo2_session'); },
      async updateProfile(p) {
        member(); checkName(p.name); var all = await users();
        all.forEach(function (u) { if (u.id === me.id) { u.name = p.name.trim(); me = pub(u); } }); put('users', all);
      },
      async changePassword(pw) { member(); await this.writePassword(me.id, pw); },
      async writePassword(id, pw) { var all = await users(); for (var u of all) if (u.id === id) { u.salt = uid(); u.hash = await hash(pw, u.salt); } put('users', all); },
      async addResult(r) { member(); var all = get('results', []); all.push({ id: uid(), user_id: me.id, exam: r.exam, score: r.score, total: r.total, taken_at: new Date().toISOString() }); put('results', all); },
      async results(userId) { member(); var id = userId || me.id; if (id !== me.id) admin(); return get('results', []).filter(function (r) { return r.user_id === id; }).reverse(); },
      async resetPassword(id, pw) { admin(); checkPassword(pw); await this.writePassword(id, pw); },
      async deleteUser(id) {
        admin(); if (id === me.id) fail('You cannot delete your own account.');
        put('users', (await users()).filter(function (u) { return u.id !== id; }));
        put('results', get('results', []).filter(function (r) { return r.user_id !== id; }));
        put('cards', get('cards', []).filter(function (c) { return c.owner !== id || c.is_public; }));
        ['routine', 'target'].forEach(function (k) { localStorage.removeItem('eu_demo2_data_' + id + '_' + k); });
      },
      async settings() { return get('settings', {}); },
      async saveSettings(s) { admin(); put('settings', s); },
      async uploadHero(blob) { admin(); return readAsDataURL(blob); },
      async items() { return get('items', []); },
      async addItem(it, file) {
        admin(); var all = get('items', []).filter(function (x) { return !(x.kind === it.kind && it.number && x.number === it.number); });
        it.id = uid(); it.data = await readAsDataURL(file); all.push(it); put('items', all); return it;
      },
      async deleteItem(it) { admin(); put('items', get('items', []).filter(function (x) { return x.id !== it.id; })); },
      async itemText(it) {
        if (it.members_only && !me) fail('Log in to open this.');
        var b = atob(it.data.split(',')[1]); return new TextDecoder().decode(Uint8Array.from(b, function (c) { return c.charCodeAt(0); }));
      },
      async itemUrl(it) { if (it.members_only && !me) fail('Log in to open this.'); return URL.createObjectURL(await (await fetch(it.data)).blob()); },
      async cards() { return get('cards', []).filter(function (c) { return c.is_public || (me && c.owner === me.id); }); },
      async memberCards(id) { admin(); return get('cards', []).filter(function (c) { return !c.is_public && c.owner === id; }); },
      async memberData(id, key) { admin(); return get('data_' + id + '_' + key, null); },
      async setMemberData(id, key, v) { admin(); put('data_' + id + '_' + key, v); },
      async deleteResult(r) { admin(); put('results', get('results', []).filter(function (x) { return x.id !== r.id; })); },
      async addCard(c, image) {
        member(); if (c.is_public) admin();
        c.id = uid(); c.owner = me.id; if (image) c.image = await readAsDataURL(image);
        var all = get('cards', []); all.push(c); put('cards', all);
      },
      async deleteCard(c) { member(); put('cards', get('cards', []).filter(function (x) { return x.id !== c.id || (x.owner !== me.id && me.role !== 'admin'); })); },
      async getData(key) { member(); return get('data_' + me.id + '_' + key, null); },
      async setData(key, v) { member(); put('data_' + me.id + '_' + key, v); },
      async users() { admin(); return (await users()).map(pub); },
      async setUser(id, role, blocked) { admin(); if (id === me.id) fail('You cannot change your own account here.'); var all = await users(); all.forEach(function (u) { if (u.id === id) { u.role = role; u.blocked = blocked; } }); put('users', all); }
    };
  }

  /* ---------------- Supabase back end ---------------- */
  function liveBackend() {
    var db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey), me = null;
    function ok(r) { if (r.error) fail(r.error.message); return r.data; }
    async function load() {
      var s = ok(await db.auth.getSession()).session; me = null;
      if (!s) return null;
      var p = ok(await db.from('profiles').select('*').eq('id', s.user.id).maybeSingle());
      if (p && p.blocked) { await db.auth.signOut(); return null; }
      return (me = p);
    }
    function bucket(it) { return it.members_only ? 'member-files' : 'public-files'; }
    async function download(it) { return ok(await db.storage.from(bucket(it)).download(it.path)); }
    return {
      init: load,
      async register(p) {
        var r = await db.auth.signUp({ email: userKey(p.username) + DOMAIN, password: p.password, options: { data: { name: p.name.trim() } } });
        if (r.error) fail(/already|database error/i.test(r.error.message) ? 'That user name is taken. Choose another.' : r.error.message);
        if (!r.data.session) fail('Setup is not finished: the site owner must turn off "Confirm email" in Supabase.');
        await load(); return {};
      },
      async login(who, pw) {
        var r = await db.auth.signInWithPassword({ email: userKey(who) + DOMAIN, password: pw });
        if (r.error) fail('User name or password is wrong.');
        if (!(await load())) fail('This account is blocked. Contact the admin.');
      },
      async logout() { await db.auth.signOut(); },
      async updateProfile(p) { checkName(p.name); ok(await db.from('profiles').update({ name: p.name.trim() }).eq('id', me.id)); await load(); },
      async changePassword(pw) { ok(await db.auth.updateUser({ password: pw })); },
      async addResult(r) { ok(await db.from('results').insert({ exam: r.exam, score: r.score, total: r.total })); },
      async results(userId) { return ok(await db.from('results').select('*').eq('user_id', userId || me.id).order('taken_at', { ascending: false }).limit(1000)); },
      async resetPassword(id, pw) { checkPassword(pw); ok(await db.rpc('admin_reset_password', { p_id: id, p_password: pw })); },
      async deleteUser(id) {
        var files = ok(await db.storage.from('card-images').list(id, { limit: 1000 }));
        if (id !== me.id && files.length) ok(await db.storage.from('card-images').remove(files.map(function (f) { return id + '/' + f.name; })));
        ok(await db.rpc('admin_delete_user', { p_id: id }));
      },
      async settings() { var r = ok(await db.from('settings').select('data').eq('id', 1).maybeSingle()); return r ? r.data : {}; },
      async saveSettings(s) { ok(await db.from('settings').upsert({ id: 1, data: s })); },
      async uploadHero(blob) { var path = 'hero-' + uid() + '.jpg'; ok(await db.storage.from('public-files').upload(path, blob)); return db.storage.from('public-files').getPublicUrl(path).data.publicUrl; },
      async items() { return ok(await db.from('items').select('*').order('created_at')); },
      async addItem(it, file) {
        var ext = it.kind === 'story' ? '.pdf' : '.html';
        it.path = it.kind + '/' + uid() + ext;
        ok(await db.storage.from(bucket(it)).upload(it.path, file, { contentType: it.kind === 'story' ? 'application/pdf' : 'text/html' }));
        if (it.number) { var old = ok(await db.from('items').select('*').eq('kind', it.kind).eq('number', it.number)); for (var o of old) await this.deleteItem(o); }
        return ok(await db.from('items').insert(it).select().single());
      },
      async deleteItem(it) { ok(await db.from('items').delete().eq('id', it.id)); await db.storage.from(bucket(it)).remove([it.path]); },
      async itemText(it) { return (await download(it)).text(); },
      async itemUrl(it) { return URL.createObjectURL(new Blob([await download(it)], { type: 'application/pdf' })); },
      async cards() {
        var q = db.from('cards').select('*').order('created_at');
        q = me ? q.or('is_public.eq.true,owner.eq.' + me.id) : q.eq('is_public', true);  // never mix in other members' cards
        return this.withImages(ok(await q));
      },
      async memberCards(id) { return this.withImages(ok(await db.from('cards').select('*').eq('owner', id).eq('is_public', false).order('created_at'))); },
      async memberData(id, key) { var r = ok(await db.from('user_data').select('value').eq('user_id', id).eq('key', key).maybeSingle()); return r ? r.value : null; },
      async setMemberData(id, key, v) { ok(await db.from('user_data').upsert({ user_id: id, key: key, value: v })); },
      async deleteResult(r) { var d = ok(await db.from('results').delete().eq('id', r.id).select()); if (!d.length) fail('Run database/update.sql in Supabase first.'); },
      async withImages(rows) {
        await Promise.all(rows.filter(function (c) { return c.image_path; }).map(async function (c) {
          var r = await db.storage.from('card-images').createSignedUrl(c.image_path, 3600);
          if (r.data) c.image = r.data.signedUrl;
        }));
        return rows;
      },
      async addCard(c, image) {
        c.owner = me.id;
        if (image) { c.image_path = (c.is_public ? 'shared' : me.id) + '/' + uid() + '.jpg'; ok(await db.storage.from('card-images').upload(c.image_path, image, { contentType: 'image/jpeg' })); }
        ok(await db.from('cards').insert(c));
      },
      async deleteCard(c) { var d = ok(await db.from('cards').delete().eq('id', c.id).select()); if (!d.length) fail('Not deleted. Run database/update.sql in Supabase.'); if (c.image_path) await db.storage.from('card-images').remove([c.image_path]); },
      async getData(key) { var r = ok(await db.from('user_data').select('value').eq('user_id', me.id).eq('key', key).maybeSingle()); return r ? r.value : null; },
      async setData(key, v) { ok(await db.from('user_data').upsert({ user_id: me.id, key: key, value: v })); },
      async users() { return ok(await db.from('profiles').select('*').order('created_at')); },
      async setUser(id, role, blocked) { ok(await db.rpc('admin_set_user', { p_id: id, p_role: role, p_blocked: blocked })); }
    };
  }

  var back = live ? liveBackend() : demoBackend();
  var EU = window.EU = { live: live, root: root, user: null, settings: cfg.settings, items: [], error: null };
  Object.keys(back).forEach(function (k) { if (k !== 'init' && k !== 'items' && k !== 'settings') EU[k] = back[k].bind(back); });
  EU.register = async function (p) {
    checkName(p.name);
    if (!/^[a-z0-9_]{3,20}$/.test(userKey(p.username))) fail('User name: 3 to 20 letters, numbers or _ (no spaces).');
    checkPassword(p.password);
    return back.register(p);
  };
  EU.changePassword = async function (pw) { checkPassword(pw); return back.changePassword(pw); };
  /* exams call this after a member submits */
  EU.saveResult = async function (exam, score, total) {
    await EU.ready;
    if (!EU.user || !total) return;
    try { await EU.addResult({ exam: String(exam).slice(0, 80), score: score, total: total }); }
    catch (e) { alert('Your result could not be saved: ' + e.message); }
  };
  EU.shrinkImage = shrink;
  EU.isAdmin = function () { return !!EU.user && EU.user.role === 'admin'; };
  EU.ready = (async function () {
    try {
      EU.user = await back.init();
      var r = await Promise.all([back.settings(), back.items()]);
      EU.settings = Object.assign({}, cfg.settings, r[0]); EU.items = r[1];
    } catch (e) { EU.error = e.message; }
    return EU;
  })();
})();
