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
  async function shrink(file, limit) {
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) fail('Choose a JPG, PNG, WebP or GIF image.');
    var bmp = await createImageBitmap(file), k = Math.min(1, (limit || IMG_LIMIT) / Math.max(bmp.width, bmp.height));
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
        ['routine', 'target', 'planner'].forEach(function (k) { localStorage.removeItem('eu_demo2_data_' + id + '_' + k); });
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
      async adminCards() { admin(); return get('cards', []); },
      async updateCard(id, f) { admin(); var all = get('cards', []); all.forEach(function (c) { if (c.id === id) Object.assign(c, f); }); put('cards', all); },
      async content() { return get('content', []).filter(function (r) { return !r.members_only || me; }); },
      async saveContent(key, data, membersOnly) { admin(); var all = get('content', []).filter(function (r) { return r.key !== key; }); all.push({ key: key, data: data, members_only: !!membersOnly }); put('content', all); },
      async deleteContent(key) { admin(); put('content', get('content', []).filter(function (r) { return r.key !== key; })); },
      async uploadMedia(blob) { admin(); var url = await readAsDataURL(blob), all = get('media', []); all.unshift({ name: uid() + '.jpg', url: url }); put('media', all); return url; },
      async media() { admin(); return get('media', []); },
      async deleteMedia(name) { admin(); put('media', get('media', []).filter(function (m) { return m.name !== name; })); },
      async getUserData(id, key) { admin(); return get('data_' + id + '_' + key, null); },
      async setUserData(id, key, v) { admin(); put('data_' + id + '_' + key, v); },
      async deleteResult(id) { admin(); put('results', get('results', []).filter(function (r) { return r.id !== id; })); },
      async renameItem(id, title) { admin(); var all = get('items', []); all.forEach(function (x) { if (x.id === id) x.title = title; }); put('items', all); },
      async createMember(p) {
        admin(); var all = await users(), name = userKey(p.username);
        if (all.some(function (u) { return u.username === name; })) fail('That user name is taken. Choose another.');
        var u = { id: uid(), name: p.name.trim(), username: name, role: 'user', blocked: false, salt: uid() };
        u.hash = await hash(p.password, u.salt); all.push(u); put('users', all);
      },
      async addCard(c, image) {
        member(); if (c.is_public) admin();
        c.id = uid(); c.owner = me.id; if (image) c.image = await readAsDataURL(image);
        var all = get('cards', []); all.push(c); put('cards', all);
      },
      async deleteCard(c) { member(); put('cards', get('cards', []).filter(function (x) { return x.id !== c.id || (x.owner !== me.id && me.role !== 'admin'); })); },
      async lesson(course, lesson) {
        var c = get('content', []).find(function (r) { return r.key === 'course:' + course; });
        var l = c && c.data.lessons.find(function (x) { return x.id === lesson; });
        var mine = get('payments', []).filter(function (r) { return me && r.user_id === me.id && r.status === 'approved' && Date.parse(r.expires_at) > Date.now(); });
        var plans = ((get('settings', {}).plugins || {}).pay || {}).plans || [];
        var bought = mine.some(function (m) { return plans.some(function (p) { return p.id === m.plan_id && ((p.courses || []).indexOf(course) >= 0 || (p.courses || []).indexOf('*') >= 0); }); });
        if (!l || !((me && me.role === 'admin') || (!c.data.draft && (l.free || (me && (c.data.free || bought)))))) return null;
        return get('lesson_' + course + '_' + lesson, {});
      },
      async saveLesson(course, lesson, data) { admin(); put('lesson_' + course + '_' + lesson, data); },
      async deleteLesson(course, lesson) { admin(); localStorage.removeItem('eu_demo2_lesson_' + course + '_' + lesson); },
      async myPayments() { member(); return get('payments', []).filter(function (r) { return r.user_id === me.id; }).reverse(); },
      async payments() { admin(); return get('payments', []).slice().reverse(); },
      async addPayment(p) {
        member(); var all = get('payments', []), pay = (get('settings', {}).plugins || {}).pay || {};
        if (all.some(function (r) { return r.status !== 'rejected' && r.trx_id === p.trx_id; })) fail('This Transaction ID was already used.');
        var plan = (pay.plans || []).find(function (x) { return x.id === p.plan_id; });
        if (!pay.on || !plan) fail('This plan is not available.');
        all.push(Object.assign({}, p, { id: uid(), user_id: me.id, plan_name: plan.name, amount: plan.price, days: plan.days, status: 'pending', expires_at: null, created_at: new Date().toISOString() })); put('payments', all);
      },
      async grantAccess(userId, plan, days) {
        admin(); var all = get('payments', []), r = { id: uid(), user_id: userId, plan_id: plan.id, plan_name: plan.name, amount: 0, days: days, method: 'admin', sender: '', trx_id: 'ADMIN-' + uid(), status: 'pending', created_at: new Date().toISOString() };
        all.push(r); put('payments', all); await this.setPayment(r.id, 'approved');
      },
      async setPayment(id, status) {
        admin(); var all = get('payments', []), r = all.find(function (x) { return x.id === id; });
        var end = Math.max.apply(null, [Date.now()].concat(all.filter(function (x) { return x !== r && x.user_id === r.user_id && x.status === 'approved'; }).map(function (x) { return Date.parse(x.expires_at); })));
        r.status = status; r.expires_at = status === 'approved' ? new Date(end + r.days * 864e5).toISOString() : null; put('payments', all);
      },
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
    function mediaUrl(path) { return db.storage.from('public-files').getPublicUrl(path).data.publicUrl; }
    async function signImages(rows) {
      await Promise.all(rows.filter(function (c) { return c.image_path; }).map(async function (c) {
        var r = await db.storage.from('card-images').createSignedUrl(c.image_path, 3600);
        if (r.data) c.image = r.data.signedUrl;
      }));
      return rows;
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
        var q = db.from('cards').select('*');
        q = me ? q.or('is_public.eq.true,owner.eq.' + me.id) : q.eq('is_public', true);
        return signImages(ok(await q.order('created_at')));
      },
      async adminCards() { return signImages(ok(await db.from('cards').select('*').order('created_at', { ascending: false }).limit(1000))); },
      async updateCard(id, f) { ok(await db.from('cards').update(f).eq('id', id)); },
      async content() { return ok(await db.from('content').select('key,data,members_only')); },
      async saveContent(key, data, membersOnly) { ok(await db.from('content').upsert({ key: key, data: data, members_only: !!membersOnly, updated_at: new Date().toISOString() })); },
      async deleteContent(key) { ok(await db.from('content').delete().eq('key', key)); },
      async uploadMedia(blob) { var path = 'media/' + uid() + '.jpg'; ok(await db.storage.from('public-files').upload(path, blob, { contentType: 'image/jpeg' })); return mediaUrl(path); },
      async media() { return ok(await db.storage.from('public-files').list('media', { limit: 500, sortBy: { column: 'created_at', order: 'desc' } })).map(function (f) { return { name: f.name, url: mediaUrl('media/' + f.name) }; }); },
      async deleteMedia(name) { ok(await db.storage.from('public-files').remove(['media/' + name])); },
      async getUserData(id, key) { var r = ok(await db.from('user_data').select('value').eq('user_id', id).eq('key', key).maybeSingle()); return r ? r.value : null; },
      async setUserData(id, key, v) { ok(await db.from('user_data').upsert({ user_id: id, key: key, value: v })); },
      async deleteResult(id) { ok(await db.from('results').delete().eq('id', id)); },
      async renameItem(id, title) { ok(await db.from('items').update({ title: title }).eq('id', id)); },
      async createMember(p) {
        /* a second client, so the admin stays logged in */
        var other = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'eu-create-member' } });
        var r = await other.auth.signUp({ email: userKey(p.username) + DOMAIN, password: p.password, options: { data: { name: p.name.trim() } } });
        if (r.error) fail(/already|database error/i.test(r.error.message) ? 'That user name is taken. Choose another.' : r.error.message);
      },
      async addCard(c, image) {
        c.owner = me.id;
        if (image) { c.image_path = (c.is_public ? 'shared' : me.id) + '/' + uid() + '.jpg'; ok(await db.storage.from('card-images').upload(c.image_path, image, { contentType: 'image/jpeg' })); }
        ok(await db.from('cards').insert(c));
      },
      async deleteCard(c) { ok(await db.from('cards').delete().eq('id', c.id)); if (c.image_path) await db.storage.from('card-images').remove([c.image_path]); },
      async myPayments() { return ok(await db.from('payments').select('*').eq('user_id', me.id).order('created_at', { ascending: false })); },
      async payments() { return ok(await db.from('payments').select('*').order('created_at', { ascending: false }).limit(1000)); },
      async addPayment(p) { ok(await db.from('payments').insert(p)); },
      async grantAccess(userId, plan, days) { ok(await db.from('payments').insert({ user_id: userId, plan_id: plan.id, plan_name: plan.name, days: days, method: 'admin', trx_id: 'ADMIN-' + uid(), status: 'approved' })); },
      async lesson(course, lesson) { var r = ok(await db.from('lesson_bodies').select('data').eq('course', course).eq('lesson', lesson).maybeSingle()); return r ? r.data : null; },
      async saveLesson(course, lesson, data) { ok(await db.from('lesson_bodies').upsert({ course: course, lesson: lesson, data: data })); },
      async deleteLesson(course, lesson) { ok(await db.from('lesson_bodies').delete().eq('course', course).eq('lesson', lesson)); },
      async setPayment(id, status) { ok(await db.from('payments').update({ status: status }).eq('id', id)); },
      async getData(key) { var r = ok(await db.from('user_data').select('value').eq('user_id', me.id).eq('key', key).maybeSingle()); return r ? r.value : null; },
      async setData(key, v) { ok(await db.from('user_data').upsert({ user_id: me.id, key: key, value: v })); },
      async users() { return ok(await db.from('profiles').select('*').order('created_at')); },
      async setUser(id, role, blocked) { ok(await db.rpc('admin_set_user', { p_id: id, p_role: role, p_blocked: blocked })); }
    };
  }

  var back = live ? liveBackend() : demoBackend();
  var EU = window.EU = { live: live, root: root, user: null, settings: cfg.settings, items: [], content: [], needsUpdate: false, premium: false, owned: [], error: null };
  /* settings of a plugin, only while it is switched on */
  EU.plugin = function (id) { var p = (EU.settings.plugins || {})[id]; return p && p.on ? p : null; };
  EU.plans = function () { return (((EU.settings.plugins || {}).pay || {}).plans) || []; };
  EU.myPlans = function () { return EU.plans().filter(function (p) { return EU.owned.indexOf(p.id) >= 0; }); };
  /* a page is locked while payments are on and it belongs to a package the member has not bought */
  EU.isLocked = function (key) {
    var p = EU.plugin('pay'); if (!p || EU.isAdmin()) return false;
    function has(x) { return (x.pages || []).indexOf(key) >= 0; }
    return EU.plans().some(has) && !EU.myPlans().some(has);
  };
  EU.courses = function () {
    return EU.content.filter(function (r) { return r.key.indexOf('course:') === 0; }).map(function (r) { return Object.assign({ id: r.key.slice(7), lessons: [] }, r.data); })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  };
  EU.ownsCourse = function (c) { return EU.isAdmin() || (!!EU.user && (c.free || EU.myPlans().some(function (p) { return (p.courses || []).indexOf(c.id) >= 0 || (p.courses || []).indexOf('*') >= 0; }))); };
  EU.addStarter = async function () {
    var st = window.EU_STARTER;
    for (var i = 0; i < st.courses.length; i++) {
      var c = Object.assign({ order: i }, st.courses[i]), id = c.id; delete c.id;
      if (EU.row('course:' + id)) continue;
      for (var l of c.lessons) await back.saveLesson(id, l.id, { link: l.link });
      c.lessons = c.lessons.map(function (l) { return { id: l.id, title: l.title, free: !!l.free }; });
      await EU.saveContent('course:' + id, c);
    }
    if (!EU.plans().length) {
      var all = Object.assign({}, EU.settings.plugins); all.pay = Object.assign({ on: false }, all.pay, { plans: st.plans });
      await EU.patchSettings({ plugins: all });
    }
  };
  Object.keys(back).forEach(function (k) { if (k !== 'init' && k !== 'items' && k !== 'settings' && k !== 'content') EU[k] = back[k].bind(back); });
  EU.register = async function (p) {
    checkName(p.name);
    if (!/^[a-z0-9_]{3,20}$/.test(userKey(p.username))) fail('User name: 3 to 20 letters, numbers or _ (no spaces).');
    checkPassword(p.password);
    return back.register(p);
  };
  EU.createMember = async function (p) {
    checkName(p.name);
    if (!/^[a-z0-9_]{3,20}$/.test(userKey(p.username))) fail('User name: 3 to 20 letters, numbers or _ (no spaces).');
    checkPassword(p.password);
    return back.createMember(p);
  };
  EU.saveContent = async function (key, data, membersOnly) {
    await back.saveContent(key, data, membersOnly);
    EU.content = EU.content.filter(function (r) { return r.key !== key; }).concat({ key: key, data: data, members_only: !!membersOnly });
  };
  EU.deleteContent = async function (key) { await back.deleteContent(key); EU.content = EU.content.filter(function (r) { return r.key !== key; }); };
  EU.row = function (key) { return EU.content.find(function (r) { return r.key === key; }); };
  EU.patchSettings = async function (p) { var n = Object.assign({}, EU.settings, p); await back.saveSettings(n); EU.settings = n; };
  EU.customPages = function () { return EU.content.filter(function (r) { return r.key.indexOf('page:') === 0; }); };
  /* every possible menu entry, in the admin's order */
  EU.menu = function () {
    var s = EU.settings, list = cfg.pages.map(function (p) { return { id: p.file, title: p.title, href: p.file, kind: 'Built-in' }; })
      .concat(EU.items.filter(function (i) { return i.kind === 'page'; }).map(function (i) { return { id: 'item:' + i.id, title: i.title, href: 'view.html?id=' + i.id, kind: 'Uploaded' }; }))
      .concat(EU.customPages().map(function (r) { return { id: r.key, title: r.data.title, href: 'page.html?id=' + r.key.slice(5), kind: 'Your page' }; }))
      .concat((s.links || []).map(function (l) { return { id: l.id, title: l.title, href: l.href, kind: 'Link' }; }));
    var saved = s.menu || [];
    list.forEach(function (e, i) {
      var m = saved.findIndex(function (x) { return x.id === e.id; });
      e.order = m < 0 ? 1000 + i : m;
      if (m >= 0 && saved[m].title) e.title = saved[m].title;
      e.hidden = (s.hiddenMenu || []).indexOf(e.id) >= 0;
      e.removed = (s.removed || []).indexOf(e.id) >= 0;
    });
    return list.sort(function (a, b) { return a.order - b.order; });
  };
  EU.isRemoved = function (id) { return (EU.settings.removed || []).indexOf(id) >= 0; };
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
      try { EU.content = await back.content(); } catch (e) { EU.needsUpdate = true; }
      if (EU.user) try {
        EU.owned = (await back.myPayments()).filter(function (r) { return r.status === 'approved' && Date.parse(r.expires_at) > Date.now(); }).map(function (r) { return r.plan_id; });
        EU.premium = EU.owned.length > 0;
      } catch (e) { /* update-v6.sql not run yet */ }
      if (!live && window.EU_STARTER && !localStorage.getItem('eu_demo2_started')) {
        var st = window.EU_STARTER, rows = EU.content.slice();
        st.courses.forEach(function (c, i) {
          c.lessons.forEach(function (l) { localStorage.setItem('eu_demo2_lesson_' + c.id + '_' + l.id, JSON.stringify({ link: l.link })); });
          var d = Object.assign({ order: i }, c, { lessons: c.lessons.map(function (l) { return { id: l.id, title: l.title, free: !!l.free }; }) }); delete d.id;
          rows.push({ key: 'course:' + c.id, data: d, members_only: false });
        });
        var plugins = Object.assign({}, r[0].plugins); plugins.pay = Object.assign({ on: false }, plugins.pay); if (!(plugins.pay.plans || []).length) plugins.pay.plans = st.plans;
        localStorage.setItem('eu_demo2_content', JSON.stringify(rows)); localStorage.setItem('eu_demo2_settings', JSON.stringify(Object.assign({}, r[0], { plugins: plugins })));
        localStorage.setItem('eu_demo2_started', '1'); EU.content = rows; EU.settings.plugins = plugins;
      }
    } catch (e) { EU.error = e.message; }
    return EU;
  })();
})();
