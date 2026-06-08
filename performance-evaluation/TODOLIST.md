# TODOLIST

## 当前目标

按 `AGENTS.md` 最新架构要求推进：

- 前端页面只调用业务语义 API / service，不直接调用 mock、Teable、轻魔方或低层 Supabase 表。
- Supabase 作为后端业务边界，负责权限、流程、计算校验、快照、日志和 provider adapter 调用。
- 北科大版本继续按北京科技大学高精尖学院教学科研岗教师考核办法专项适配。

详细北科大分支方案见：[BRANCH_PLAN_BEIKE.md](BRANCH_PLAN_BEIKE.md)

## 当前实际状态

- 当前工作分支：`北科大`
- 双分支已拆分：`西安建筑科技大学` / `北科大`
- 北科大学校配置、登录页文案、教师端年度总览页、教师端年度工作台详情页已落地
- Supabase 数据库基础迁移已执行，远端基础表已创建
- 前端统一 API 门面已建立，但默认业务数据仍通过 mock fallback 运行
- `src/api/supabase.ts` 与 `src/lib/supabase.ts` 已有封装，但对应 Supabase Edge Function / RPC 尚未完成
- 教师端已支持按 `year` 进入对应年度工作台和填报页
- 目前系统属于“前端交互骨架已成形，真实业务后端尚未完成切换”的阶段

## P0 当前基线与分支

- [x] 确认当前大量未提交内容是否作为当前基线保留
- [x] 运行 `npm.cmd run build`，确认当前改造前基线可构建
- [x] 确认当前未提交内容是否作为 `西安建筑科技大学` 分支基线
- [x] 将当前分支重命名为 `西安建筑科技大学`
- [x] 创建 `北科大` 分支
- [x] 在 `北科大` 分支启动专项改造
- [ ] 清理或隔离非项目文件变更，避免后续任务误改无关内容

## P1 前端数据访问收口

- [x] 新增统一 API 门面 `src/api/index.ts`
- [x] 默认保留 mock fallback，避免改变当前 UI 行为
- [x] 新增 Supabase business API 客户端入口 `src/api/supabase.ts`
- [x] 新增 Supabase 配置和 Edge Function 调用封装 `src/lib/supabase.ts`
- [x] 检查所有页面，移除直接依赖 mock 的路径
- [ ] 移除业务流程中用 localStorage 临时传递申请数据的路径
- [ ] 为 application、standards、field config、workflow、audit log 定义稳定前端 DTO
- [ ] DTO 字段使用业务名，不暴露 Supabase 表字段、Teable 字段、轻魔方字段

## P2 Supabase 业务 API

- [ ] 在 Supabase Edge Function / RPC 中实现业务接口，而不是前端直接操作表
- [ ] 实现获取我的申请、保存草稿、提交、审核通过、驳回接口
- [ ] 实现获取标准、获取字段配置、获取流程配置接口
- [ ] 业务写入统一创建 audit log
- [ ] 提交申请时保存 raw data、计算结果、规则版本、标准版本和提交时间快照
- [ ] 审核页读取提交快照，默认不重新计算历史记录

当前说明：
`src/api/supabase.ts` 已经按业务接口命名封装了 `applications`、`standards`、`workflow-configs`、`auth/me` 等请求入口，但后端函数侧尚未完成，因此目前不能切换为真实 Supabase 业务闭环。

## P3 规则与计算配置化

- [ ] 拆分当前 `computeScores`
- [ ] 避免继续把学校规则写死在 `src/utils/calculator.ts`
- [ ] 建立 school profile、rule config、standard config 的统一输入
- [ ] 北科大三大板块权重 `45% / 45% / 10%` 放入配置
- [ ] “不合格”触发项、申报/获批、上限、折算、去重、只奖励一次等规则都走配置
- [ ] 计算结果返回明细、warnings、errors、ruleVersion，供页面和审核追溯使用

## P4 流程、权限与留痕

- [ ] 状态模型统一，避免前端和 Supabase migration 中状态值不一致
- [ ] 教师只能编辑 draft / rejected，pending / approved / archived 只读
- [ ] 审核人修订字段必须记录 old value、new value、operator、role、step、time
- [ ] 驳回必须填写原因
- [ ] 教师确认、考核组确认、学院审定、归档流程进入 workflow config
- [ ] Archived 记录除显式管理员修正流程外保持不可变

## P5 北科大规则配置

- [x] 新增或完善北科大学校配置入口，例如 `src/config/schools/beike.ts`
- [ ] 配置北科大三大考核板块及权重：`45% / 45% / 10%`
- [ ] 配置“不合格”触发项
- [ ] 配置课堂教学、人才培养、学科建设、专业建设条目
- [ ] 配置教学研究条目
- [ ] 配置社会服务条目
- [ ] 支持申报/获批不同标准
- [ ] 支持按人、按项、按年、按课程学时、按系数计算类型

## P6 北科大计算器

- [ ] 新增北科大计算器 `computeBeikeScores`
- [ ] 支持板块小计、加权成绩、总成绩
- [ ] 支持不合格项优先判断
- [ ] 保留审核追溯所需的明细计算过程
- [ ] 官方提交前由 Supabase 后端计算或校验快照

## P7 北科大页面适配

- [x] 系统名称、登录页、布局文案切换为北科大版本
- [ ] 教师填报页改为北科大三大板块结构
- [ ] 标准管理页适配北科大标准表
- [ ] 审核详情页展示北科大加权结果和不合格项
- [ ] 历史记录页展示北科大成绩、确认状态和归档状态
- [x] 页面适配时不改变无关 UI 行为

当前说明：
- 教师端已拆分为“年度总览页”和“年度工作台详情页”
- 工作台可按年度进入，填报页与历史页编辑也已支持按年度打开
- 当前教师填报表单结构仍然延续旧版模块，不是北科大三大板块最终结构

## P8 北科大流程适配

- [ ] 教师填报并提交
- [ ] 考核组 / 归口负责人审核
- [ ] 教师确认个人成绩
- [ ] 考核组负责人确认考核组成绩
- [ ] 学院审定并归档
- [ ] 所有确认、退回、调整全流程留痕

## P9 数据源与适配器

- [ ] 定义 provider config：`qingmofang`、`teable`、`supabase`
- [ ] 定义 external field mapping，禁止 provider 字段进入页面组件
- [ ] Supabase 后端 adapter 负责 Teable / 轻魔方字段转换
- [ ] Provider 错误统一转为业务可读错误
- [ ] 外部数据源作为主存储时，Supabase 仍保存快照、日志、规则版本和同步日志

## P10 Mock 与样例数据

- [ ] 初始化北科大角色、用户、考核组
- [ ] 初始化北科大评分标准
- [ ] 准备 2-3 条教师填报样例
- [ ] 准备“不合格触发项”测试样例
- [x] 保留 mock 仅作为开发 fallback，不作为真实业务实现

## Verification

- [x] `npm run build` 已验证当前 API 门面和 Supabase client 改动可构建
- [x] 每轮有意义改动后运行 `npm.cmd run build`
- [ ] 教师填报保存、提交
- [ ] 审核退回、修改、再提交
- [ ] 加权成绩计算验证
- [ ] 不合格项优先级验证
- [ ] 审核留痕验证
- [ ] 权限验证：教师本人、审核人、管理员的数据访问边界

## 当前限制

- 当前 `package.json` 只有 `dev`、`build`、`preview`，暂无独立 lint / test / typecheck 脚本
- Supabase business API 前端客户端已接入，但对应 Edge Function / RPC 尚未实现
- `VITE_USE_SUPABASE=false` 时继续使用 mock fallback
- 教师端年度总览/工作台详情已拆分，但真实年度数据仍取自 mock fallback
- 教师填报页仍保留 `editing_application` 的 localStorage 中转逻辑
- `computeScores` 仍在前端本地执行，尚未迁移到 Supabase 后端权威计算
