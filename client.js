window.__ModuleLoader__.load({
  id: '@jiutianyue-deepseekharness/dsh-tavily-search',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'tavilySearch';
    const PACKAGE_NAME = '@jiutianyue-deepseekharness/dsh-tavily-search';
    const ROW_ID = 'tavily-search';
    // Sidebar entry and its main-column page share this id.
    const PANEL_ID = 'tavily-search';
    // One token per page load, so the Host can tell a fresh page from a replay.
    const BOOT = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const ADMIN = '/tavily-search/admin';

    const DICTIONARIES = {
      en: {
        summary: 'Manage the Tavily key pool and read every key’s remaining quota.',
        'card.title': 'Tavily search keys',
        loading: 'Loading keys…',
        retry: 'Try again',
        refresh: 'Refresh',
        refreshBusy: 'Refreshing…',
        'keys.title': 'API keys',
        'keys.desc': 'Searches rotate through these keys; a key that ran out of quota or failed authentication is skipped. Keys live in the DSH credential store, never in configuration files.',
        'keys.empty': 'No keys yet. Add one below; web search calls Tavily through it.',
        'keys.untitled': 'Untitled key',
        'keys.envTag': 'Environment',
        'keys.createdAt': 'Added',
        'keys.noDate': 'From TAVILY_API_KEY',
        'keys.label': 'Label',
        'keys.labelPlaceholder': 'For example: personal',
        'keys.key': 'API key',
        'keys.keyPlaceholder': 'tvly-…',
        'keys.add': 'Add key',
        'keys.adding': 'Adding…',
        'keys.delete': 'Delete',
        'keys.deleting': 'Deleting…',
        'keys.confirm': 'Delete key',
        'keys.cancel': 'Cancel',
        'keys.hint': 'The page shows only a masked preview. The full key stays on the Host and is used only for Tavily requests.',
        'env.inactive': 'TAVILY_API_KEY is set but unused while stored keys exist.',
        'quota.checkAll': 'Check all quotas',
        'quota.check': 'Check quota',
        'quota.checking': 'Checking…',
        'quota.plan': 'Plan',
        'quota.remaining': 'Remaining',
        'quota.used': 'Used',
        'quota.usedBar': 'Plan usage',
        'quota.nearLimit': 'close to the limit',
        'quota.unknown': 'Quota details unavailable',
        'quota.failed': 'Quota check failed:',
        'quota.invalidKey': 'the key is invalid or revoked',
        'provider.title': 'Search provider',
        'provider.desc': 'This bundle pins the web search provider to tavily in the profile’s web row. To use another provider, open Plugins → Built-in plugin settings → Web search and fetch, pick one, and save; that choice overrides this bundle’s patch.',
        'error.route': 'Cannot reach the local Tavily admin API. Open this page through the Web GUI served by this DSH instance rather than a static copy.',
        'error.add': 'Could not add the key:',
        'error.delete': 'Could not delete the key:',
        'error.quota': 'Could not query quotas:',
        'error.duplicate': 'That key is already in the pool.',
        'error.invalidKey': 'That does not look like a Tavily key (at least 16 characters, no spaces).',
        'error.credentials': 'This profile does not mount the credential store, so keys cannot be saved.',
        'notice.added': 'Key added.',
        'notice.deleted': 'Key deleted.',
        'test.title': 'Test search',
        'test.desc': 'Runs one real Tavily query through the key you pick and shows the latency and the first results. Each test is a normal search and bills one credit.',
        'test.queryLabel': 'Test query',
        'test.queryPlaceholder': 'Leave empty for the built-in query',
        'test.run': 'Test the active key',
        'test.running': 'Testing…',
        'test.row': 'Test',
        'test.activeTag': 'Active',
        'test.ok': 'OK',
        'test.failed': 'Failed: ',
        'test.took': 'took',
        'test.results': 'results',
        'test.key': 'Key',
        'test.sources': 'First results',
        'test.noKey': 'No key yet — add one above, then test it.',
        'test.unknownKey': 'That key is no longer in the pool.',
        'test.rotatable': 'A real search would retry with the next key.',
        'test.restart': 'The running Host does not serve the test endpoint yet. Restart the app, then test again.',
        'error.test': 'Could not run the test:',
        'panel.label': 'Tavily search',
        'panel.heading': 'Tavily search keys',
        'panel.desc': 'Keep several Tavily keys here. Web search rotates through them and this page shows how much quota every key has left.',
      },
      zh: {
        summary: '管理 Tavily 密钥池，并查看每个密钥的剩余额度。',
        'card.title': 'Tavily 搜索密钥',
        loading: '正在读取密钥…',
        retry: '重试',
        refresh: '刷新',
        refreshBusy: '正在刷新…',
        'keys.title': 'API 密钥',
        'keys.desc': '搜索会在这些密钥之间轮换，额度用尽或鉴权失败的密钥会被跳过。密钥保存在 DSH 凭据库中，不写入配置文件。',
        'keys.empty': '还没有密钥。在下方添加后，web_search 就会通过 Tavily 搜索。',
        'keys.untitled': '未命名密钥',
        'keys.envTag': '环境变量',
        'keys.createdAt': '添加于',
        'keys.noDate': '来自环境变量 TAVILY_API_KEY',
        'keys.label': '备注',
        'keys.labelPlaceholder': '例如：个人',
        'keys.key': '密钥',
        'keys.keyPlaceholder': 'tvly-…',
        'keys.add': '添加密钥',
        'keys.adding': '正在添加…',
        'keys.delete': '删除',
        'keys.deleting': '正在删除…',
        'keys.confirm': '确认删除',
        'keys.cancel': '取消',
        'keys.hint': '页面只显示掩码预览；完整密钥保留在 Host 上，仅用于请求 Tavily。',
        'env.inactive': '检测到环境变量 TAVILY_API_KEY；存在已保存的密钥时不会使用它。',
        'quota.checkAll': '查询全部额度',
        'quota.check': '查询额度',
        'quota.checking': '查询中…',
        'quota.plan': '套餐',
        'quota.remaining': '剩余',
        'quota.used': '已用',
        'quota.usedBar': '套餐用量',
        'quota.nearLimit': '接近上限',
        'quota.unknown': '暂时读不到额度明细',
        'quota.failed': '额度查询失败：',
        'quota.invalidKey': '密钥无效或已被吊销',
        'provider.title': '搜索提供方',
        'provider.desc': '本 bundle 通过 profile 的 web 行把网页搜索提供方固定为 tavily。如需改用其它提供方，请打开「插件 → 内置插件配置 → 网页搜索与获取」，选择后保存；你的选择会覆盖本 bundle 的补丁。',
        'error.route': '无法访问本机 Tavily 管理接口。请通过这个 DSH 实例提供的 Web GUI 打开本页，而不是打开一份静态副本。',
        'error.add': '添加密钥失败：',
        'error.delete': '删除密钥失败：',
        'error.quota': '查询额度失败：',
        'error.duplicate': '这个密钥已经在密钥池中。',
        'error.invalidKey': '这不像一个 Tavily 密钥（至少 16 个字符，且不含空格）。',
        'error.credentials': '当前 profile 没有挂载凭据库，无法保存密钥。',
        'notice.added': '已添加密钥。',
        'notice.deleted': '已删除密钥。',
        'test.title': '测试搜索',
        'test.desc': '用你选定的密钥真正跑一次 Tavily 查询，显示耗时和返回的前几条结果。每次测试都是一次正常搜索，会消耗 1 个额度。',
        'test.queryLabel': '测试查询词',
        'test.queryPlaceholder': '留空则使用内置查询',
        'test.run': '测试当前密钥',
        'test.running': '测试中…',
        'test.row': '测试',
        'test.activeTag': '当前使用',
        'test.ok': '成功',
        'test.failed': '失败：',
        'test.took': '耗时',
        'test.results': '条结果',
        'test.key': '密钥',
        'test.sources': '前几条结果',
        'test.noKey': '还没有密钥：先在上方添加，再测试。',
        'test.unknownKey': '该密钥已不在密钥池中。',
        'test.rotatable': '真实搜索遇到这个错误时会自动换下一个密钥。',
        'test.restart': '当前运行的 Host 还没有测试接口，重启应用后再试。',
        'error.test': '未能执行测试：',
        'panel.label': 'Tavily 搜索',
        'panel.heading': 'Tavily 搜索密钥',
        'panel.desc': '在这里维护多个 Tavily 密钥：web_search 会轮换使用，本页显示每个密钥的剩余额度。',
      },
    };

    // Typography, control metrics, and the gray panel follow the host's Web
    // search and fetch settings page so this page reads as part of the app.
    const CSS = [
      '.tav-root{display:flex;flex-direction:column;gap:32px;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-primary)}',
      '.tav-section{display:flex;flex-direction:column;gap:12px}',
      '.tav-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.tav-title{margin:0;font-size:14px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.tav-desc{margin:4px 0 0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
      '.tav-muted{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
      '.tav-empty{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;padding:12px 16px;border:0.5px dashed var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
      '.tav-notice{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-success-primary)}',
      '.tav-panel{display:flex;flex-direction:column;padding:0 16px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform)}',
      '.tav-keys{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}',
      '.tav-key{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:12px 0}',
      '.tav-key+.tav-key{border-top:0.5px solid var(--dsw-alias-border-l2)}',
      '.tav-key-main{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}',
      '.tav-key-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}',
      '.tav-key-label{font-size:13px;font-weight:500;line-height:1.5;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}',
      '.tav-mask{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.6;padding:0 6px;border-radius:6px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-3)}',
      '.tav-tag{font-size:11px;line-height:1.6;padding:0 6px;border-radius:999px;color:var(--dsw-alias-label-tertiary);border:0.5px solid var(--dsw-alias-border-l2)}',
      '.tav-key-meta{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
      '.tav-ok{color:var(--dsw-alias-state-success-primary)}',
      '.tav-warn{color:var(--dsw-alias-state-warn-primary)}',
      '.tav-key-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}',
      '.tav-bar{position:relative;height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);overflow:hidden;width:min(280px,100%)}',
      '.tav-bar-fill{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--dsw-alias-state-business-primary)}',
      '.tav-bar-fill.tav-bar-warn{background:var(--dsw-alias-state-warn-primary)}',
      '.tav-form{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}',
      '.tav-field{display:flex;flex-direction:column;gap:6px;min-width:140px}',
      '.tav-field-grow{flex:1 1 260px}',
      '.tav-label{font-size:13px;font-weight:500;line-height:1.5;color:var(--dsw-alias-label-primary)}',
      '.tav-input{height:34px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5;outline:none;min-width:0}',
      '.tav-input::placeholder{color:var(--dsw-alias-label-tertiary)}',
      '.tav-input:focus-visible,.tav-btn:focus-visible{outline:none;border-color:var(--dsw-alias-state-business-primary)}',
      '.tav-btn{height:34px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5;cursor:pointer;white-space:nowrap;transition:background .12s ease,border-color .12s ease}',
      '@media (hover:hover){.tav-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}',
      '.tav-btn:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}',
      '.tav-btn-sm{height:28px;padding:0 10px;font-size:12px}',
      '.tav-btn-primary{background:var(--dsw-alias-button-primary-fill);border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}',
      '@media (hover:hover){.tav-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover);border-color:var(--dsw-alias-button-primary-hover)}}',
      '.tav-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}',
      '@media (hover:hover){.tav-btn-danger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger)}}',
      '.tav-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}',
      '.tav-error{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary)}',
      '.tav-hint{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}',
      '.tav-err{color:var(--dsw-alias-state-error-primary)}',
      '.tav-test{display:flex;flex-direction:column;gap:8px;margin:0;font-size:12px;line-height:1.6}',
      '.tav-test-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.tav-src{display:flex;flex-direction:column;gap:2px;margin:4px 0 0;padding:0;list-style:none;min-width:0}',
      '.tav-src-title{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.tav-src-url{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.4;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.tav-panel-mode{width:100%;max-width:880px;margin:0 auto;padding:40px 48px 64px;box-sizing:border-box;overflow-y:auto}',
      '.tav-panel-head{display:flex;flex-direction:column;gap:6px;margin:0 0 28px}',
      '.tav-panel-heading{margin:0;font-size:20px;font-weight:600;line-height:28px;color:var(--dsw-alias-label-primary)}',
      '@media (max-width:720px){.tav-panel-mode{padding:24px 20px 48px}}',
    ].join('\n');

    function text(t, key) {
      try {
        return t(key);
      } catch {
        return key;
      }
    }

    function entryName(t, entry) {
      const label = entry.label || text(t, 'keys.untitled');
      return entry.masked ? label + ' ' + entry.masked : label;
    }

    function errorMessage(t, error, fallbackKey) {
      const code = error && typeof error.code === 'string' ? error.code : '';
      if (code === 'unreachable') return text(t, fallbackKey);
      if (code === 'duplicate-key') return text(t, 'error.duplicate');
      if (code === 'invalid-key') return text(t, 'error.invalidKey');
      if (code === 'invalid-id') return text(t, 'error.invalidKey');
      if (code === 'credentials-unavailable') return text(t, 'error.credentials');
      if (error && typeof error.message === 'string' && error.message !== '') return error.message;
      return text(t, fallbackKey);
    }

    async function adminRequest(path, init) {
      let response;
      try {
        response = await fetch(ADMIN + path, {
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          ...init,
        });
      } catch {
        const error = new Error('unreachable');
        error.code = 'unreachable';
        throw error;
      }
      const contentType = response.headers.get('content-type') || '';
      const raw = await response.text();
      let data = null;
      if (raw !== '' && contentType.indexOf('application/json') !== -1) {
        try {
          data = JSON.parse(raw);
        } catch {
          data = null;
        }
      }
      // A page shell or login HTML instead of JSON means the admin route is not
      // behind this origin at all; that is the "static copy" case, not a Host error.
      if (data === null) {
        const error = new Error('unreachable');
        error.code = 'unreachable';
        throw error;
      }
      if (!response.ok) {
        const error = new Error(data && typeof data.message === 'string' ? data.message : 'HTTP ' + response.status);
        error.code = data && typeof data.error === 'string' ? data.error : 'http';
        error.status = response.status;
        throw error;
      }
      return data;
    }

    function formatDate(iso) {
      if (typeof iso !== 'string' || iso === '') return '';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      try {
        return date.toLocaleString();
      } catch {
        return iso;
      }
    }

    function quotaLine(t, usage) {
      if (usage.ok !== true) {
        const reason = usage.error === 'invalid-key' ? text(t, 'quota.invalidKey') : String(usage.error || '');
        return h('div', { className: 'tav-key-meta' }, [
          h('span', { key: 'label', className: 'tav-error' }, text(t, 'quota.failed') + ' '),
          h('span', { key: 'reason' }, reason),
        ]);
      }
      const pct = usage.planLimit !== null && usage.planLimit > 0 && usage.planUsage !== null
        ? Math.min(Math.round((usage.planUsage / usage.planLimit) * 100), 100)
        : null;
      const nearLimit = pct !== null && pct >= 80;
      const parts = [];
      if (usage.plan) parts.push(text(t, 'quota.plan') + ' ' + usage.plan);
      if (usage.remaining !== null && usage.planLimit !== null) {
        parts.push(text(t, 'quota.remaining') + ' ' + usage.remaining + ' / ' + usage.planLimit);
      } else if (usage.planUsage !== null) {
        parts.push(text(t, 'quota.used') + ' ' + usage.planUsage);
      }
      if (parts.length === 0) parts.push(text(t, 'quota.unknown'));
      if (nearLimit) parts.push(text(t, 'quota.nearLimit'));
      const usedText = usage.planUsage !== null && usage.planLimit !== null
        ? text(t, 'quota.used') + ' ' + usage.planUsage + ' / ' + usage.planLimit
        : text(t, 'quota.used') + ' ' + (usage.planUsage === null ? '?' : usage.planUsage);
      return h('div', { className: 'tav-key-meta', style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
        h('span', { key: 'text', className: nearLimit ? 'tav-warn' : 'tav-ok' }, parts.join(' · ')),
        pct === null ? null : h('div', {
          key: 'bar',
          className: 'tav-bar',
          role: 'progressbar',
          'aria-label': text(t, 'quota.usedBar'),
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': pct,
          'aria-valuetext': usedText,
        }, h('div', { className: nearLimit ? 'tav-bar-fill tav-bar-warn' : 'tav-bar-fill', style: { width: pct + '%' } })),
      ]);
    }

    function testBlock(t, result) {
      if (result === null || typeof result !== 'object') return null;
      const key = result.key !== null && typeof result.key === 'object' ? result.key : null;
      const parts = [];
      if (key !== null) {
        parts.push(text(t, 'test.key') + ' ' + (key.label || text(t, 'keys.untitled')) + ' ' + (key.masked || ''));
      }
      if (typeof result.ms === 'number') parts.push(text(t, 'test.took') + ' ' + result.ms + ' ms');
      if (result.ok === true && typeof result.count === 'number') parts.push(result.count + ' ' + text(t, 'test.results'));
      const sources = result.ok === true && Array.isArray(result.sources) ? result.sources : [];
      return h('div', { className: 'tav-test' }, [
        h('div', { className: 'tav-test-line', key: 'line' }, [
          h('span', {
            key: 'status',
            className: result.ok === true ? 'tav-ok' : 'tav-err',
          }, result.ok === true
            ? '✓ ' + text(t, 'test.ok')
            : '✗ ' + text(t, 'test.failed') + String(result.error || '')),
          result.ok === true && result.active === true
            ? h('span', { key: 'tag', className: 'tav-tag' }, text(t, 'test.activeTag'))
            : null,
        ]),
        parts.length === 0 ? null : h('div', { key: 'meta', className: 'tav-key-meta' }, parts.join(' · ')),
        result.ok !== true && result.rotatable === true
          ? h('div', { key: 'rotatable', className: 'tav-hint' }, text(t, 'test.rotatable'))
          : null,
        typeof result.query === 'string'
          ? h('div', { key: 'query', className: 'tav-hint' }, text(t, 'test.queryLabel') + ': ' + result.query)
          : null,
        sources.length === 0 ? null : h('div', { key: 'sources' }, [
          h('div', { key: 'label', className: 'tav-key-meta' }, text(t, 'test.sources')),
          h('ul', { key: 'list', className: 'tav-src' }, sources.map((item, index) => h('li', { key: String(index), className: 'tav-src' }, [
            item && typeof item.title === 'string' && item.title !== ''
              ? h('span', { key: 'title', className: 'tav-src-title' }, item.title)
              : null,
            h('span', { key: 'url', className: 'tav-src-url' }, item && typeof item.url === 'string' ? item.url : ''),
          ]))),
        ]),
      ]);
    }

    function TavilyPanel(props) {
      const t = props.t;
      const [state, setState] = React.useState(null);
      const [loadError, setLoadError] = React.useState('');
      const [refreshBusy, setRefreshBusy] = React.useState(false);
      const [quota, setQuota] = React.useState({});
      const [quotaBusy, setQuotaBusy] = React.useState(false);
      const [quotaError, setQuotaError] = React.useState('');
      const [label, setLabel] = React.useState('');
      const [key, setKey] = React.useState('');
      const [adding, setAdding] = React.useState(false);
      const [addError, setAddError] = React.useState('');
      const [confirmingId, setConfirmingId] = React.useState(null);
      const [deletingId, setDeletingId] = React.useState(null);
      const [deleteError, setDeleteError] = React.useState('');
      const [testQuery, setTestQuery] = React.useState('');
      const [testBusy, setTestBusy] = React.useState(false);
      const [test, setTest] = React.useState(null);
      const [testError, setTestError] = React.useState('');
      const [notice, setNotice] = React.useState('');
      const noticeRef = React.useRef(null);

      const load = React.useCallback(async () => {
        setRefreshBusy(true);
        try {
          const next = await adminRequest('', { method: 'GET' });
          setState(next);
          setLoadError('');
        } catch (error) {
          setLoadError(errorMessage(t, error, 'error.route'));
        } finally {
          setRefreshBusy(false);
        }
      }, [t]);

      React.useEffect(() => {
        void load();
      }, [load]);

      // A confirmation or error above a long list can land outside the viewport;
      // keep the one status line in view when it changes.
      React.useEffect(() => {
        if (notice === '' || noticeRef.current === null) return;
        try {
          noticeRef.current.scrollIntoView({ block: 'nearest' });
        } catch {
          // Older browsers without smooth options still show the line in place.
        }
      }, [notice]);

      const checkQuota = React.useCallback(async (id) => {
        setQuotaBusy(true);
        setQuotaError('');
        try {
          const data = await adminRequest('/quota', {
            method: 'POST',
            body: JSON.stringify(typeof id === 'string' ? { id } : {}),
          });
          const results = data && Array.isArray(data.results) ? data.results : [];
          setQuota((previous) => {
            const next = { ...previous };
            for (const item of results) {
              if (item && typeof item.id === 'string') next[item.id] = item;
            }
            return next;
          });
        } catch (error) {
          setQuotaError(errorMessage(t, error, 'error.quota'));
        } finally {
          setQuotaBusy(false);
        }
      }, [t]);

      // Open the page with today's numbers: read every key's quota once, after
      // the first state arrives and only while the pool has keys.
      const autoChecked = React.useRef(false);
      React.useEffect(() => {
        if (autoChecked.current || state === null) return;
        if (!Array.isArray(state.keys) || state.keys.length === 0) return;
        autoChecked.current = true;
        void checkQuota();
      }, [state, checkQuota]);

      const submit = React.useCallback(async (event) => {
        event.preventDefault();
        if (adding) return;
        setAdding(true);
        setAddError('');
        setNotice('');
        try {
          const data = await adminRequest('/keys', {
            method: 'POST',
            body: JSON.stringify({ label, key }),
          });
          setState(data);
          setLabel('');
          setKey('');
          setNotice(text(t, 'notice.added'));
          if (data && typeof data.addedId === 'string') void checkQuota(data.addedId);
        } catch (error) {
          setAddError(errorMessage(t, error, 'error.add'));
        } finally {
          setAdding(false);
        }
      }, [adding, checkQuota, key, label, t]);

      const remove = React.useCallback(async (id) => {
        setDeletingId(id);
        setDeleteError('');
        setNotice('');
        try {
          const data = await adminRequest('/keys/delete', {
            method: 'POST',
            body: JSON.stringify({ id }),
          });
          setState(data);
          setConfirmingId(null);
          setNotice(text(t, 'notice.deleted'));
        } catch (error) {
          setDeleteError(errorMessage(t, error, 'error.delete'));
        } finally {
          setDeletingId(null);
        }
      }, [t]);

      // One real search through one key (or the key the pool would use next):
      // the answer is the point, so a failure is shown, never retried.
      const runTest = React.useCallback(async (id) => {
        if (testBusy) return;
        setTestBusy(true);
        setTestError('');
        setTest(null);
        try {
          const data = await adminRequest('/test', {
            method: 'POST',
            body: JSON.stringify({ ...(typeof id === 'string' ? { id } : {}), query: testQuery }),
          });
          setTest(data);
        } catch (error) {
          if (error && error.status === 404) setTestError(text(t, 'test.restart'));
          else setTestError(errorMessage(t, error, 'error.test'));
        } finally {
          setTestBusy(false);
        }
      }, [testBusy, testQuery, t]);

      const keys = state && Array.isArray(state.keys) ? state.keys : [];
      const activeId = state && typeof state.activeId === 'string' ? state.activeId : null;
      const env = state && state.environment ? state.environment : null;
      const showEnvHint = env !== null && env.configured === true && env.active !== true;

      const rows = keys.map((entry) => {
        const usage = quota[entry.id];
        const isEnv = entry.origin === 'env';
        const confirming = confirmingId === entry.id;
        const name = entryName(t, entry);
        return h('li', { className: 'tav-key', key: entry.id }, [
          h('div', { className: 'tav-key-main', key: 'main' }, [
            h('div', { className: 'tav-key-head', key: 'head' }, [
              h('span', { className: 'tav-key-label', key: 'label' }, entry.label || text(t, 'keys.untitled')),
              h('code', { className: 'tav-mask', key: 'mask' }, entry.masked),
              entry.id === activeId
                ? h('span', { className: 'tav-tag', key: 'active' }, text(t, 'test.activeTag'))
                : null,
              isEnv ? h('span', { className: 'tav-tag', key: 'tag' }, text(t, 'keys.envTag')) : null,
            ]),
            h('div', { className: 'tav-key-meta', key: 'meta' }, entry.createdAt
              ? text(t, 'keys.createdAt') + ' ' + formatDate(entry.createdAt)
              : text(t, 'keys.noDate')),
            usage ? quotaLine(t, usage) : null,
          ]),
          h('div', { className: 'tav-key-actions', key: 'actions' }, [
            h('button', {
              key: 'test',
              type: 'button',
              className: 'tav-btn tav-btn-sm',
              disabled: testBusy,
              'aria-label': text(t, 'test.row') + ' ' + name,
              onClick: () => { void runTest(entry.id); },
            }, text(t, 'test.row')),
            h('button', {
              key: 'quota',
              type: 'button',
              className: 'tav-btn tav-btn-sm',
              disabled: quotaBusy,
              'aria-label': text(t, 'quota.check') + ' ' + name,
              onClick: () => { void checkQuota(entry.id); },
            }, text(t, 'quota.check')),
            isEnv
              ? null
              : h('button', {
                key: 'delete',
                type: 'button',
                className: confirming ? 'tav-btn tav-btn-sm tav-btn-danger' : 'tav-btn tav-btn-sm tav-btn-ghost',
                disabled: deletingId !== null,
                'aria-label': (confirming ? text(t, 'keys.confirm') : text(t, 'keys.delete')) + ' ' + name,
                onClick: () => {
                  if (confirming) {
                    void remove(entry.id);
                  } else {
                    setConfirmingId(entry.id);
                  }
                },
              }, deletingId === entry.id
                ? text(t, 'keys.deleting')
                : confirming ? text(t, 'keys.confirm') : text(t, 'keys.delete')),
            confirming
              ? h('button', {
                key: 'cancel',
                type: 'button',
                className: 'tav-btn tav-btn-sm tav-btn-ghost',
                onClick: () => { setConfirmingId(null); },
              }, text(t, 'keys.cancel'))
              : null,
          ]),
        ]);
      });

      const loading = state === null ? h('p', { className: 'tav-muted', key: 'loading' }, text(t, 'loading')) : null;
      const failed = state === null && loadError !== ''
        ? h('div', { className: 'tav-empty', key: 'failed' }, [
          h('p', { className: 'tav-error', key: 'error' }, loadError),
          h('button', {
            key: 'retry',
            type: 'button',
            className: 'tav-btn tav-btn-sm',
            onClick: () => { void load(); },
          }, text(t, 'retry')),
        ])
        : null;

      return h('div', { className: 'tav-root' }, [
        h('style', { key: 'style' }, CSS),
        h('section', { className: 'tav-section', key: 'keys' }, [
          h('div', { className: 'tav-section-head', key: 'head' }, [
            h('div', { key: 'text' }, [
              h('h3', { className: 'tav-title', key: 'title' }, text(t, 'keys.title')),
              h('p', { className: 'tav-desc', key: 'desc' }, text(t, 'keys.desc')),
            ]),
            h('div', { className: 'tav-key-actions', key: 'actions' }, [
              h('button', {
                key: 'all',
                type: 'button',
                className: 'tav-btn',
                disabled: quotaBusy || keys.length === 0,
                onClick: () => { void checkQuota(); },
              }, quotaBusy ? text(t, 'quota.checking') : text(t, 'quota.checkAll')),
              h('button', {
                key: 'refresh',
                type: 'button',
                className: 'tav-btn tav-btn-ghost',
                disabled: refreshBusy,
                onClick: () => { void load(); },
              }, refreshBusy ? text(t, 'refreshBusy') : text(t, 'refresh')),
            ]),
          ]),
          notice === '' ? null : h('p', { key: 'notice', ref: noticeRef, className: 'tav-notice', role: 'status' }, notice),
          state !== null && loadError !== '' ? h('p', { key: 'load-error', className: 'tav-error', role: 'alert' }, loadError) : null,
          quotaError === '' ? null : h('p', { key: 'quota-error', className: 'tav-error', role: 'alert' }, quotaError),
          loading,
          failed,
          state === null ? null : keys.length === 0
            ? h('p', { className: 'tav-empty', key: 'empty' }, text(t, 'keys.empty'))
            : h('div', { className: 'tav-panel', key: 'panel' }, h('ul', { className: 'tav-keys' }, rows)),
          showEnvHint ? h('p', { className: 'tav-hint', key: 'env-hint' }, text(t, 'env.inactive')) : null,
          h('form', { className: 'tav-form', key: 'form', onSubmit: submit }, [
            h('div', { className: 'tav-field', key: 'label' }, [
              h('label', { className: 'tav-label', key: 'lab', htmlFor: 'tav-key-label' }, text(t, 'keys.label')),
              h('input', {
                key: 'input',
                id: 'tav-key-label',
                className: 'tav-input',
                value: label,
                maxLength: 60,
                placeholder: text(t, 'keys.labelPlaceholder'),
                onChange: (event) => { setLabel(event.target.value); },
              }),
            ]),
            h('div', { className: 'tav-field tav-field-grow', key: 'key' }, [
              h('label', { className: 'tav-label', key: 'lab', htmlFor: 'tav-key-value' }, text(t, 'keys.key')),
              h('input', {
                key: 'input',
                id: 'tav-key-value',
                className: 'tav-input',
                type: 'password',
                value: key,
                autoComplete: 'off',
                spellCheck: false,
                placeholder: text(t, 'keys.keyPlaceholder'),
                onChange: (event) => { setKey(event.target.value); },
              }),
            ]),
            h('button', {
              key: 'submit',
              type: 'submit',
              className: 'tav-btn tav-btn-primary',
              disabled: adding || key.trim() === '',
            }, adding ? text(t, 'keys.adding') : text(t, 'keys.add')),
          ]),
          addError === '' ? null : h('p', { key: 'add-error', className: 'tav-error', role: 'alert' }, addError),
          deleteError === '' ? null : h('p', { key: 'delete-error', className: 'tav-error', role: 'alert' }, deleteError),
          h('p', { className: 'tav-hint', key: 'hint' }, text(t, 'keys.hint')),
        ]),
        h('section', { className: 'tav-section', key: 'test' }, [
          h('div', { className: 'tav-section-head', key: 'head' }, [
            h('div', { key: 'text' }, [
              h('h3', { className: 'tav-title', key: 'title' }, text(t, 'test.title')),
              h('p', { className: 'tav-desc', key: 'desc' }, text(t, 'test.desc')),
            ]),
          ]),
          h('form', {
            className: 'tav-form',
            key: 'form',
            onSubmit: (event) => {
              event.preventDefault();
              void runTest();
            },
          }, [
            h('div', { className: 'tav-field tav-field-grow', key: 'query' }, [
              h('label', { className: 'tav-label', key: 'lab', htmlFor: 'tav-test-query' }, text(t, 'test.queryLabel')),
              h('input', {
                key: 'input',
                id: 'tav-test-query',
                className: 'tav-input',
                value: testQuery,
                maxLength: 200,
                placeholder: text(t, 'test.queryPlaceholder'),
                onChange: (event) => { setTestQuery(event.target.value); },
              }),
            ]),
            h('button', {
              key: 'run',
              type: 'submit',
              className: 'tav-btn tav-btn-primary',
              disabled: testBusy || keys.length === 0,
            }, testBusy ? text(t, 'test.running') : text(t, 'test.run')),
          ]),
          testError === '' ? null : h('p', { key: 'error', className: 'tav-error', role: 'alert' }, testError),
          keys.length === 0 ? h('p', { className: 'tav-hint', key: 'no-key' }, text(t, 'test.noKey')) : null,
          testBlock(t, test),
        ]),
        h('section', { className: 'tav-section', key: 'provider' }, [
          h('h3', { className: 'tav-title', key: 'title' }, text(t, 'provider.title')),
          h('p', { className: 'tav-desc', key: 'desc' }, text(t, 'provider.desc')),
        ]),
      ]);
    }

    function TavilyConfigPage(props) {
      const t = props.t;
      // The plugin cards and the bundle row ask for a one-line summary; the
      // sidebar panel gets the full page.
      if (props.view === 'summary') return h('span', null, text(t, 'summary'));
      const page = h(TavilyPanel, { t });
      if (props.panel !== true) return page;
      return h('div', { className: 'tav-panel-mode' }, [
        h('div', { className: 'tav-panel-head', key: 'head' }, [
          h('h2', { className: 'tav-panel-heading', key: 'heading' }, text(t, 'panel.heading')),
          h('p', { className: 'tav-desc', key: 'desc' }, text(t, 'panel.desc')),
        ]),
        h('div', { key: 'page' }, page),
      ]);
    }

    /**
     * The sidebar's Tavily entry glyph: the sidebar owns the row, its label, and
     * the selected state, so this renders only the icon at the requested edge.
     */
    function SidebarPanelIcon(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 16;
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, [
        h('circle', { key: 'lens', cx: 10.5, cy: 10.5, r: 6.5 }),
        h('path', { key: 'handle', d: 'M15.4 15.4 21 21' }),
        h('path', { key: 'spark', d: 'M10.5 7.6v5.8M7.6 10.5h5.8' }),
      ]);
    }

    /**
     * Report this page's activation to the Host so the admin route can say
     * whether the UI is live and which slots it reached. Best-effort only: a
     * page loaded from another origin cannot reach the route, and the page's
     * own error line covers that case.
     */
    function reportActivation(payload) {
      try {
        void fetch(ADMIN + '/hello', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => {});
      } catch {
        // Nothing to report to; the page renders its own explanation.
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const registered = [];
        try {
          ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'tavily-search: dictionaries');
        } catch (error) {
          // A re-application while the namespace registration is still held (for
          // example after an in-place module replacement) throws here. The live
          // dictionary is equivalent, so keep going instead of disabling the page.
          const duplicate = error instanceof Error && error.message.indexOf('already has locale') !== -1;
          reportActivation({ ok: duplicate, stage: 'locale', message: String(error), slots: [] });
          if (!duplicate) throw error;
        }
        const t = ctx.locale.bind(NS);
        // Counts from the live slot registry: enough for the Host to tell whether
        // this page's contributions actually landed, not just that apply ran.
        const entryCount = (slot) => {
          try {
            return ctx.slots.entries(slot).length;
          } catch {
            return null;
          }
        };
        const report = (payload) => {
          let href = '';
          try {
            href = String(location.href).slice(0, 300);
          } catch {
            // A headless harness has no location; the field stays empty.
          }
          reportActivation({
            boot: BOOT,
            href,
            entries: {
              items: entryCount('plugins.item'),
              panels: entryCount('sidebar.panellist'),
              mains: entryCount('main'),
            },
            ...payload,
          });
        };
        const contribute = (slot, options, Component) => {
          ctx.slots.inject(slot, () => {
            try {
              const dispose = ctx.slots.register({ name: slot, locale: NS, ...options }, Component);
              registered.push(slot);
              report({ ok: true, stage: slot, slots: registered.slice() });
              return dispose;
            } catch (error) {
              report({ ok: false, stage: slot, message: String(error), slots: registered.slice() });
              throw error;
            }
          });
        };
        // A card beside the built-in plugin pages: one click from Plugins.
        contribute('plugins.item', { id: ROW_ID, order: 90, label: () => t('card.title') }, TavilyConfigPage);
        // The same page on the bundle row, the route in through the package page.
        contribute('plugins.row.config', { key: PACKAGE_NAME + '#' + ROW_ID }, TavilyConfigPage);
        // The sidebar entry and the full page it opens in the main column: the
        // shortest route, next to Plugins and Automation.
        contribute('sidebar.panellist', { id: PANEL_ID, order: 20, label: () => t('panel.label') }, SidebarPanelIcon);
        contribute('main', { key: PANEL_ID, inject: () => ({ panel: true }) }, TavilyConfigPage);
        report({ ok: true, stage: 'applied', slots: registered.slice() });
      },
    };
  },
});
