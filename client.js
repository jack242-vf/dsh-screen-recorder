window.__ModuleLoader__.load({
  id: '@local/dsh-screen-recorder',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'screen-recorder'
    const PANEL_ID = 'screen-recorder'

    const zh = {
      nav: '录屏',
      title: '录屏',
      lead: '这个插件把录屏交给 agent 完成：你说清录多久、录哪个窗口，agent 会调用技能 screen-recording，用 ffmpeg 把屏幕录成 MP4 存进当前工作区。',
      tag: '技能 screen-recording',
      noButton: '这一页只是说明，没有录制按钮：真正按下「开始」的是对话里的 agent。',
      stepsHeading: '怎么用',
      step1Title: '切到要录的画面',
      step1Body: '录制会立刻开始，没有倒计时；先把要演示的窗口摆到前台。',
      step2Title: '在对话里说一句',
      step2Body: '说明时长（默认 10 秒，最长 10 分钟），需要时再指定区域或窗口标题。',
      step3Title: '拿成片',
      step3Body: '录完的 MP4 存在工作区里，我会把它展示出来，可以直接播放或下载。',
      exampleHeading: '示例指令',
      exampleText: '帮我录 15 秒屏幕，保存到工作区',
      exampleRegion: '帮我录屏幕上 0,0,1280,720 这块区域，5 秒就行',
      exampleWindow: '只录标题是「设置」的那个窗口，20 秒',
      copy: '复制',
      copied: '已复制',
      copyFailed: '复制失败，请手动选中',
      paramsHeading: '能录什么',
      paramSecondsLabel: '时长',
      paramSecondsValue: '1–600 秒，默认 10 秒',
      paramFpsLabel: '帧率',
      paramFpsValue: '默认 15 fps，最高 60',
      paramRegionLabel: '区域',
      paramRegionValue: '只录屏幕的一部分，例如 0,0,1280,720',
      paramWindowLabel: '窗口',
      paramWindowValue: '按窗口标题精确匹配；找不到这个窗口会直接报错',
      limitsHeading: '限制',
      limitAudio: '不录系统声音，成片是无声视频。',
      limitFixed: '时长固定：到点自动停。录制期间 agent 会一直等到脚本结束，中间没有进度提示；中途打断可能留下不完整的文件。',
      limitFull: '全屏录制时，通知和弹窗也会被录进去。',
      skillHeading: '它是怎么接上的',
      skillBody: '插件往宿主注册了一个运行时技能。支持技能的会话里，你只要说「录屏」，agent 就能找到它并调用工作区里的录制脚本。',
      requires: '需要系统里已安装 ffmpeg；脚本会先在 PATH 里找，再查常见安装目录。',
    }

    const en = {
      nav: 'Screen recording',
      title: 'Screen recording',
      lead: 'This plugin hands screen recording to the agent: say how long and which window, and the agent uses the screen-recording skill to capture the screen to an MP4 in the current workspace with ffmpeg.',
      tag: 'skill screen-recording',
      noButton: 'This page is documentation only: there is no record button. The agent in the chat does the recording.',
      stepsHeading: 'How to use',
      step1Title: 'Open the screen you want recorded',
      step1Body: 'Recording starts immediately, with no countdown; bring the window you want to show to the front first.',
      step2Title: 'Ask in the chat',
      step2Body: 'Say how long (10 seconds by default, 10 minutes at most), and optionally a region or a window title.',
      step3Title: 'Collect the file',
      step3Body: 'The MP4 lands in the workspace and is shown in the chat, ready to play or download.',
      exampleHeading: 'Example prompts',
      exampleText: 'Record my screen for 15 seconds and save it to the workspace',
      exampleRegion: 'Record the region 0,0,1280,720 of my screen, five seconds is enough',
      exampleWindow: 'Record only the window titled "Settings" for 20 seconds',
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Copy failed, select manually',
      paramsHeading: 'What can be recorded',
      paramSecondsLabel: 'Length',
      paramSecondsValue: '1–600 seconds, 10 by default',
      paramFpsLabel: 'Frame rate',
      paramFpsValue: '15 fps by default, 60 at most',
      paramRegionLabel: 'Region',
      paramRegionValue: 'A part of the screen, for example 0,0,1280,720',
      paramWindowLabel: 'Window',
      paramWindowValue: 'An exact window title; a missing window fails immediately',
      limitsHeading: 'Limits',
      limitAudio: 'No system audio: the recording is silent.',
      limitFixed: 'Length is fixed: capture stops at the end. The agent waits for the script without progress reports, and interrupting it can leave an unfinished file.',
      limitFull: 'A full-screen capture also records notifications and pop-ups.',
      skillHeading: 'How it is wired',
      skillBody: 'The plugin registers a runtime skill with the host. In a session that supports skills, asking to record the screen is enough for the agent to find it and run the bundled recorder.',
      requires: 'Requires ffmpeg on the system; the script looks in PATH first, then in common install folders.',
    }

    function useLocaleTick(locale) {
      const [, bump] = React.useState(0)
      React.useEffect(() => locale.subscribe(() => bump((value) => value + 1)), [locale])
    }

    function RecordIcon(props) {
      const size = props && props.size ? props.size : 16
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 36 36',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h('rect', {
          x: 4.5,
          y: 6,
          width: 27,
          height: 18.5,
          rx: 3,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2.4,
        }),
        h('path', {
          d: 'M13 30.5h10',
          stroke: 'currentColor',
          strokeWidth: 2.4,
          strokeLinecap: 'round',
        }),
        h('circle', { cx: 18, cy: 15.2, r: 4.1, fill: 'var(--dsw-alias-state-error-primary)' }),
      )
    }

    const CSS = [
      '.dsr-root { position: relative; height: 100%; overflow-y: auto; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }',
      '.dsr-inner { max-width: 760px; margin: 0 auto; padding: 28px 28px 72px; }',
      '.dsr-head { display: flex; align-items: center; gap: 12px; }',
      '.dsr-tile { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center;',
      '  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); }',
      '.dsr-title { margin: 0; font-size: 20px; font-weight: 500; line-height: 1.3; }',
      '.dsr-lead { margin: 14px 0 0; font-size: 13px; line-height: 1.7; color: var(--dsw-alias-label-secondary); }',
      '.dsr-tag { display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; padding: 2px 9px; border-radius: 999px;',
      '  font-size: 11px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.02em;',
      '  color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }',
      '.dsr-section { margin-top: 26px; }',
      '.dsr-h2 { margin: 0 0 10px; font-size: 14px; font-weight: 500; line-height: 1.4;',
      '  color: var(--dsw-alias-label-secondary); }',
      '.dsr-callout { display: flex; gap: 10px; margin-top: 16px; padding: 9px 12px; border-radius: 8px;',
      '  border: 1px solid var(--dsw-alias-border-l1); border-left: 2px solid var(--dsw-alias-brand-primary);',
      '  background: var(--dsw-alias-bg-layer-2); font-size: 12.5px; line-height: 1.7; color: var(--dsw-alias-label-secondary); }',
      '.dsr-card { background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; padding: 2px 16px; }',
      '.dsr-row { display: flex; gap: 12px; padding: 12px 0; border-top: 1px solid var(--dsw-alias-border-l1); }',
      '.dsr-row:first-child { border-top: 0; }',
      '.dsr-num { flex: none; width: 20px; height: 20px; margin-top: 1px; border-radius: 50%; display: flex; align-items: center;',
      '  justify-content: center; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary);',
      '  background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }',
      '.dsr-row-title { font-size: 13px; font-weight: 600; line-height: 1.5; }',
      '.dsr-row-body { margin-top: 2px; font-size: 12.5px; line-height: 1.7; color: var(--dsw-alias-label-secondary); }',
      '.dsr-param-key { flex: none; width: 72px; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }',
      '.dsr-param-value { font-size: 12.5px; line-height: 1.6; }',
      '.dsr-example { display: flex; align-items: center; gap: 12px; }',
      '.dsr-code { flex: 1; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px;',
      '  line-height: 1.6; overflow-wrap: anywhere; }',
      '.dsr-btn { flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px;',
      '  font-size: 12px; color: var(--dsw-alias-label-secondary); background: transparent;',
      '  border: 1px solid var(--dsw-alias-border-l1); cursor: pointer; }',
      '.dsr-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }',
      '.dsr-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }',
      '.dsr-btn.is-done { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }',
      '.dsr-btn.is-failed { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }',
      '.dsr-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;',
      '  clip: rect(0 0 0 0); white-space: nowrap; border: 0; }',
      '.dsr-bullet { display: flex; gap: 10px; padding: 9px 0; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 12.5px;',
      '  line-height: 1.7; color: var(--dsw-alias-label-secondary); }',
      '.dsr-bullet:first-child { border-top: 0; }',
      '.dsr-dot { flex: none; width: 5px; height: 5px; margin-top: 8px; border-radius: 50%; background: var(--dsw-alias-label-secondary); }',
      '.dsr-note { margin: 14px 0 0; font-size: 12px; line-height: 1.7; color: var(--dsw-alias-label-secondary); }',
    ].join('\n')

    function Section(props) {
      return h(
        'section',
        { className: 'dsr-section' },
        h('h2', { className: 'dsr-h2' }, props.title),
        h('div', { className: 'dsr-card' }, props.children),
      )
    }

    function Step(props) {
      return h(
        'div',
        { className: 'dsr-row' },
        h('span', { className: 'dsr-num' }, String(props.index)),
        h(
          'div',
          null,
          h('div', { className: 'dsr-row-title' }, props.title),
          h('div', { className: 'dsr-row-body' }, props.body),
        ),
      )
    }

    function Param(props) {
      return h(
        'div',
        { className: 'dsr-row' },
        h('span', { className: 'dsr-param-key' }, props.label),
        h('span', { className: 'dsr-param-value' }, props.value),
      )
    }

    function Bullet(props) {
      return h('div', { className: 'dsr-bullet' }, h('span', { className: 'dsr-dot' }), h('span', null, props.text))
    }

    function CopyButton(props) {
      const [state, setState] = React.useState('idle')
      const timer = React.useRef(undefined)
      React.useEffect(() => () => clearTimeout(timer.current), [])
      const settle = (next) => {
        setState(next)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setState('idle'), 1800)
      }
      const onClick = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(props.text).then(
            () => settle('done'),
            () => settle('failed'),
          )
        } else {
          settle('failed')
        }
      }
      const label = state === 'done' ? props.copiedLabel : state === 'failed' ? props.failedLabel : props.copyLabel
      return h(
        React.Fragment,
        null,
        h('button', { type: 'button', className: state === 'idle' ? 'dsr-btn' : 'dsr-btn is-' + state, onClick }, label),
        h('span', { className: 'dsr-sr-only', role: 'status' }, state === 'idle' ? '' : label),
      )
    }

    function Example(props) {
      return h(
        'div',
        { className: 'dsr-row dsr-example' },
        h('code', { className: 'dsr-code' }, props.text),
        h(CopyButton, {
          text: props.text,
          copyLabel: props.copyLabel,
          copiedLabel: props.copiedLabel,
          failedLabel: props.failedLabel,
        }),
      )
    }

    function Panel(props) {
      const { locale, t } = props
      useLocaleTick(locale)
      return h(
        'div',
        { className: 'dsr-root' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'dsr-inner' },
          h(
            'header',
            null,
            h(
              'div',
              { className: 'dsr-head' },
              h('span', { className: 'dsr-tile' }, h(RecordIcon, { size: 20 })),
              h('h1', { className: 'dsr-title' }, t('title')),
            ),
            h('p', { className: 'dsr-lead' }, t('lead')),
            h('span', { className: 'dsr-tag' }, t('tag')),
            h('div', { className: 'dsr-callout' }, t('noButton')),
          ),
          h(
            Section,
            { title: t('stepsHeading') },
            h(Step, { index: 1, title: t('step1Title'), body: t('step1Body') }),
            h(Step, { index: 2, title: t('step2Title'), body: t('step2Body') }),
            h(Step, { index: 3, title: t('step3Title'), body: t('step3Body') }),
          ),
          h(
            Section,
            { title: t('exampleHeading') },
            h(Example, {
              text: t('exampleText'),
              copyLabel: t('copy'),
              copiedLabel: t('copied'),
              failedLabel: t('copyFailed'),
            }),
            h(Example, {
              text: t('exampleRegion'),
              copyLabel: t('copy'),
              copiedLabel: t('copied'),
              failedLabel: t('copyFailed'),
            }),
            h(Example, {
              text: t('exampleWindow'),
              copyLabel: t('copy'),
              copiedLabel: t('copied'),
              failedLabel: t('copyFailed'),
            }),
          ),
          h(
            Section,
            { title: t('paramsHeading') },
            h(Param, { label: t('paramSecondsLabel'), value: t('paramSecondsValue') }),
            h(Param, { label: t('paramFpsLabel'), value: t('paramFpsValue') }),
            h(Param, { label: t('paramRegionLabel'), value: t('paramRegionValue') }),
            h(Param, { label: t('paramWindowLabel'), value: t('paramWindowValue') }),
          ),
          h(
            Section,
            { title: t('limitsHeading') },
            h(Bullet, { text: t('limitAudio') }),
            h(Bullet, { text: t('limitFixed') }),
            h(Bullet, { text: t('limitFull') }),
          ),
          h(
            Section,
            { title: t('skillHeading') },
            h('div', { className: 'dsr-row' }, h('div', { className: 'dsr-row-body', style: { marginTop: 0 } }, t('skillBody'))),
          ),
          h('p', { className: 'dsr-note' }, t('requires')),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'screen-recorder: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: PANEL_ID, order: 20, label: () => t('nav'), locale: NS },
            (owner) => h(RecordIcon, { size: owner && owner.size ? owner.size : 16 }),
          ),
        )

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, () => h(Panel, { locale: ctx.locale, t })),
        )
      },
    }
  },
})
