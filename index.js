import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = dirname(fileURLToPath(import.meta.url))
const scriptPath = join(packageDir, 'scripts', 'record-screen.ps1')

export const inject = ['skills']

/**
 * Model-facing instructions for the bundled recorder. Kept as single lines so
 * the file needs no template-literal escaping around quoted paths.
 */
function skillContent() {
  return [
    '# 屏幕录制',
    '',
    '把 Windows 桌面、指定区域或指定窗口录成 MP4，保存到当前工作区。底层是 ffmpeg 的 gdigrab。',
    '',
    '## 录制脚本',
    '',
    scriptPath,
    '',
    '参数：',
    '',
    '- `-Out <文件路径>`：必填，建议放在当前工作区。',
    '- `-Seconds <1-600>`：录制时长，默认 10 秒。',
    '- `-Fps <1-60>`：帧率，默认 15。',
    '- `-Region "x,y,宽,高"`：只录屏幕的一块区域。',
    '- `-WindowTitle "窗口标题"`：只录标题匹配的那个窗口。',
    '- `-Overwrite`：覆盖同名文件（默认拒绝覆盖）。',
    '',
    '## 标准流程',
    '',
    '1. 先确认时长。用户没说就按 10 秒，最长 600 秒；顺手问清是否只录某个区域或窗口。',
    '2. 录制会立刻开始，脚本没有倒计时：先让用户把要演示的画面摆到前台。',
    '3. 在工作区里起名，例如 `recording-20260101-101500.mp4`（用当前时间）。',
    '4. 运行（用 Windows PowerShell 启动，绕开未签名脚本的执行策略限制）：',
    '',
    '   powershell -NoProfile -ExecutionPolicy Bypass -File "' + scriptPath + '" -Out "<工作区>\\<文件名>.mp4" -Seconds <秒数>',
    '5. 成功时脚本会打印 完成 / 大小 / 时长 三行。把这几项报告给用户，并调用 present 工具展示成片，同时说明文件在工作区里的相对路径。',
    '',
    '## 长录制',
    '',
    '超过 60 秒的录制用 run_in_background 运行，再用 job_output 等它结束；同一份录制不要重复启动。',
    '',
    '## 失败排查',
    '',
    '- 退出码非 0：先看 stderr；最常见的原因是系统里找不到 ffmpeg。',
    '- 文件很小或打不开：录制被中途打断（锁屏、切换到受保护内容），文件不完整，提示用户重录。',
    '- 全黑：远程桌面断开或锁屏时桌面画面不可见，让用户回到本机会话再录。',
    '',
    '## 限制',
    '',
    '- 不录系统声音，成片无声。',
    '- 全屏录制会把通知、弹窗一起录进去。',
    '- 中途打断不会补全文件，MP4 尾部可能无效。',
  ].join('\n')
}

export function apply(ctx) {
  ctx.effect(
    () =>
      ctx.skills.register({
        name: 'screen-recording',
        description:
          'Record the Windows desktop, a screen region, or one window to an MP4 in the session workspace with ffmpeg, through a bundled PowerShell script.',
        whenToUse:
          '当用户要求录屏、录制屏幕操作演示、生成屏幕录像，或只录某个窗口/区域时使用。',
        content: skillContent(),
        source: 'custom',
        resourceBase: { kind: 'directory', path: join(packageDir, 'scripts') },
      }),
    'screen-recorder: skill',
  )
}
