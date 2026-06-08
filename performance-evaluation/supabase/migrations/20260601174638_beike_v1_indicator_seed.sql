-- 北科大 V1 指标种子（统一版首批）
insert into indicator_catalog (
  school_key, year, module_key, indicator_code, indicator_name, unit, calc_mode,
  score_per_unit, allow_manual, requires_evidence, one_time_reward, team_project, enabled, rule_json
)
values
('beike', 2026, 'teaching', 'TEACH_HOUR', '教学工作量学时', '学时', 'quantity_x_unit', 1, true, true, false, false, true, '{"period":"semester_or_year"}'),
('beike', 2026, 'teaching', 'TEACH_ACTIVITY', '教学法活动', '次', 'quantity_x_unit', 1, true, true, false, false, true, '{}'::jsonb),

('beike', 2026, 'research', 'RESEARCH_PROJECT_NATIONAL', '国家级科研项目', '项', 'quantity_x_unit', 500, true, true, true, true, true, '{"dedupe":"project_code"}'::jsonb),
('beike', 2026, 'research', 'RESEARCH_FUNDING', '科研到款经费', '万元', 'quantity_x_unit', 3, true, true, false, true, true, '{"mode":"cash_or_workload"}'::jsonb),
('beike', 2026, 'research', 'PAPER_CORE', '核心论文', '篇', 'quantity_x_unit', 50, true, true, true, true, true, '{"dedupe":"paper_doi_or_title"}'::jsonb),

('beike', 2026, 'teaching_research', 'EDU_PROJECT_PROVINCIAL', '省部级教改项目', '项', 'quantity_x_unit', 100, true, true, true, true, true, '{"dedupe":"project_code"}'::jsonb),

('beike', 2026, 'competition', 'STUDENT_COMPETITION_AWARD', '指导学生竞赛获奖', '项', 'quantity_x_unit', 20, true, true, true, true, true, '{"dedupe":"award_cert_no"}'::jsonb),

('beike', 2026, 'platform', 'DISCIPLINE_PLATFORM_APPROVED', '学科/平台获准', '项', 'quantity_x_unit', 200, true, true, true, true, true, '{"dedupe":"platform_approval_no"}'::jsonb),

('beike', 2026, 'public_service', 'PUBLIC_SERVICE_TASK', '公共服务工作', '项', 'quantity_x_unit', 10, true, true, false, false, true, '{}'::jsonb),
('beike', 2026, 'public_service', 'PUBLIC_SERVICE_PENALTY', '未达标扣减', '项', 'quantity_x_unit', -10, true, true, false, false, true, '{"direction":"negative"}'::jsonb)
on conflict (school_key, year, indicator_code)
do update set
  module_key = excluded.module_key,
  indicator_name = excluded.indicator_name,
  unit = excluded.unit,
  calc_mode = excluded.calc_mode,
  score_per_unit = excluded.score_per_unit,
  allow_manual = excluded.allow_manual,
  requires_evidence = excluded.requires_evidence,
  one_time_reward = excluded.one_time_reward,
  team_project = excluded.team_project,
  enabled = excluded.enabled,
  rule_json = excluded.rule_json,
  updated_at = now();
