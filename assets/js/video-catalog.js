// 只有填写了 src 的条目才会对网站访客显示。duration 使用成片的分秒数。
// 有定稿字幕时填写同源的 captions 路径。试录字幕仅在本地选片时加载。
// 例如 { id: 'dock', title: '选择贴边方式', src: 'media/dock.mp4', duration: '01:12', captions: 'media/dock.vtt' }
const tutorialSections = [
  {
    title: '面板设置',
    lessons: [
      {
        id: 'dock', title: '贴边方式和侧边页签的玩法', duration: '05:06',
        src: 'media/panel-dock-2de6a37a.mp4', poster: 'assets/tutorials/panel-dock.webp',
        featured: '新手必看', summary: '想让面板自动收起，又能随时找到它？跟着视频选好贴边方式，留下常用页签。'
      },
      {
        id: 'panel-intro', title: '面板介绍', duration: '01:49',
        src: 'media/panel-intro-50f16f91.mp4', poster: 'assets/tutorials/panel-intro.webp'
      },
      { id: 'auto-collapse', title: '开启自动收起' },
      { id: 'tabs', title: '显示与隐藏页签' },
      { id: 'themes', title: '切换面板皮肤' },
      { id: 'opacity', title: '调整面板透明度' }
    ]
  },
  {
    title: '待办设置',
    lessons: [
      { id: 'add', title: '快速添加待办' },
      { id: 'schedule', title: '安排日期与时间' },
      { id: 'reminders', title: '设置循环提醒' },
      { id: 'subtasks', title: '拆分子任务' },
      { id: 'quadrants', title: '用四象限管理待办' }
    ]
  },
  {
    title: '便签使用',
    lessons: [
      { id: 'create-note', title: '新建与整理便签' },
      { id: 'outline', title: '使用标题与大纲' },
      { id: 'files', title: '插入图片和附件' },
      { id: 'table', title: '插入与编辑表格' },
      { id: 'timeline', title: '用时间轴记录进展' }
    ]
  }
];
