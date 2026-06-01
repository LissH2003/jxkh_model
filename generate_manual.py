#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成《学院绩效考核系统》软著操作手册 Word 文档（含截图）
"""

from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
import os

SCREENSHOT_DIR = os.path.join(os.path.dirname(__file__), 'performance-evaluation', 'screenshots')

def set_heading_style(doc, level, font_name='黑体', font_size=Pt(16), bold=True):
    """设置标题样式"""
    style = doc.styles[f'Heading {level}']
    style.font.name = font_name
    style._element.rPr.rFonts.set(qn('w:eastAsia'), font_name)
    style.font.size = font_size
    style.font.bold = bold
    style.font.color.rgb = RGBColor(0x06, 0x49, 0x5A)
    style.paragraph_format.space_before = Pt(16)
    style.paragraph_format.space_after = Pt(8)
    style.paragraph_format.line_spacing = 1.5

def set_body_style(doc):
    """设置正文样式"""
    style = doc.styles['Normal']
    style.font.name = '宋体'
    style._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    style.font.size = Pt(12)
    style.paragraph_format.line_spacing = 1.5
    style.paragraph_format.space_after = Pt(6)

def add_title(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    return p

def add_para(doc, text, bold=False, indent=True):
    p = doc.add_paragraph()
    if indent:
        p.paragraph_format.first_line_indent = Cm(0.74)
    run = p.add_run(text)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    run.font.size = Pt(12)
    run.bold = bold
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.space_after = Pt(6)
    return p

def add_numbered_para(doc, num, text):
    p = doc.add_paragraph(style='List Number')
    run = p.add_run(text)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    run.font.size = Pt(12)
    p.paragraph_format.line_spacing = 1.5
    return p

def add_bullet_para(doc, text, level=0):
    p = doc.add_paragraph(style='List Bullet')
    if level > 0:
        p.paragraph_format.left_indent = Cm(1.5)
    run = p.add_run(text)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    run.font.size = Pt(12)
    p.paragraph_format.line_spacing = 1.5
    return p

def add_image(doc, filename, caption=None, width=Inches(5.8)):
    """插入截图并添加图注"""
    path = os.path.join(SCREENSHOT_DIR, filename)
    if not os.path.exists(path):
        print(f"  ⚠ 图片不存在: {path}")
        return
    
    # 插入图片（居中）
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run()
    run.add_picture(path, width=width)
    
    # 图注
    if caption:
        cap = doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = cap.add_run(caption)
        run.font.name = '宋体'
        run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
        run.font.size = Pt(10)
        run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
        cap.paragraph_format.space_after = Pt(12)

def main():
    doc = Document()

    # ========== 页面设置 ==========
    section = doc.sections[0]
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(3.17)
    section.right_margin = Cm(3.17)

    # ========== 样式设置 ==========
    set_body_style(doc)
    set_heading_style(doc, 1, '黑体', Pt(18), True)
    set_heading_style(doc, 2, '黑体', Pt(16), True)
    set_heading_style(doc, 3, '黑体', Pt(14), True)
    set_heading_style(doc, 4, '黑体', Pt(12), True)

    # ========== 封面 ==========
    doc.add_paragraph()
    doc.add_paragraph()
    doc.add_paragraph()

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run('学院绩效考核系统')
    run.font.name = '黑体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')
    run.font.size = Pt(26)
    run.font.bold = True
    run.font.color.rgb = RGBColor(0x06, 0x49, 0x5A)

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run2 = subtitle.add_run('操作手册')
    run2.font.name = '黑体'
    run2._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')
    run2.font.size = Pt(22)
    run2.font.bold = True

    doc.add_paragraph()
    doc.add_paragraph()
    doc.add_paragraph()

    info = doc.add_paragraph()
    info.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run3 = info.add_run('版本：V1.0')
    run3.font.name = '宋体'
    run3._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    run3.font.size = Pt(14)

    doc.add_page_break()

    # ========== 目录页（手动） ==========
    add_title(doc, '目录', level=1)
    toc_items = [
        '一、系统概述',
        '二、教师端操作说明',
        '    2.1 系统登录',
        '    2.2 首页概览',
        '    2.3 积分填报',
        '    2.4 历史填报记录',
        '三、审核端操作说明',
        '    3.1 申请列表',
        '    3.2 审核详情',
        '四、管理端操作说明',
        '    4.1 积分标准表管理',
        '    4.2 字段可编辑性配置',
        '    4.3 审批流程配置',
        '    4.4 人员管理',
        '    4.5 办公室管理',
    ]
    for item in toc_items:
        p = doc.add_paragraph(item)
        p.paragraph_format.line_spacing = 1.8
        run = p.runs[0]
        run.font.name = '宋体'
        run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
        run.font.size = Pt(12)

    doc.add_page_break()

    # ============================================================
    # 一、系统概述
    # ============================================================
    add_title(doc, '一、系统概述', level=1)

    add_para(doc,
        '学院绩效考核系统是一款面向高校学院教师岗位工作业绩积分测算的信息化管理平台。'
        '系统将传统的手工 Excel 填报方式线上化，实现教师在线填报业绩数据、系统自动计算积分、'
        '党委行政办在线审核的全流程数字化管理。')

    add_para(doc, '系统主要包含以下三类用户角色：', bold=True)
    add_bullet_para(doc, '教师（申请人）：全院教师，负责填报本人年度岗位工作业绩积分申请表。')
    add_bullet_para(doc, '审核人（党委行政办老师）：负责查看并审核教师提交的申请表，可进行通过或驳回操作。')
    add_bullet_para(doc, '系统管理员：负责维护积分标准表、配置字段可编辑性、管理审批流程及用户账号。')

    add_para(doc, '系统涵盖五大积分模块：', bold=True)
    add_bullet_para(doc, '教学工作积分：包含教学工作量、教学质量工程项目、教学获奖等。')
    add_bullet_para(doc, '科研工作积分：包含纵向项目、横向项目、专利、著作、论文、科研获奖等。')
    add_bullet_para(doc, '指导学生竞赛积分：包含一类/二类竞赛获奖指导记录。')
    add_bullet_para(doc, '学科建设积分：包含学科及科研平台建设、教学质量体系及教学实验平台建设。')
    add_bullet_para(doc, '社会公益积分：包含学院公共服务、导师班主任、项目申报、学术报告、学会兼职等。')

    add_para(doc,
        '系统支持自动计算积分、保存草稿、提交审核、多级审批、数据修正留痕、历史记录查询等功能，'
        '有效提升学院绩效考核工作的效率和准确性。')

    # ============================================================
    # 二、教师端操作说明
    # ============================================================
    add_title(doc, '二、教师端操作说明', level=1)

    add_para(doc,
        '教师端主要供全院教师使用，用于完成个人年度岗位工作业绩积分的填报、查看和提交。')

    # 2.1
    add_title(doc, '2.1 系统登录', level=2)
    add_para(doc, '操作步骤：')
    add_numbered_para(doc, '1', '打开系统登录页面，输入账号密码进行身份验证。')
    add_numbered_para(doc, '2', '系统根据用户角色自动跳转至对应首页。教师角色进入教师端首页。')
    add_para(doc,
        '登录成功后，系统将自动读取教师个人基本信息（姓名、职称、岗位等级等），'
        '这些信息由中台系统同步至轻魔方平台，教师端仅做展示，不可修改。')
    add_image(doc, '01_login.png', '图 2-1 系统登录页面')

    # 2.2
    add_title(doc, '2.2 首页概览', level=2)
    add_para(doc,
        '教师端首页为个人工作台，集中展示当前考核年度的关键信息，主要包含以下区域：')
    add_para(doc, '（1）个人信息卡片', bold=True)
    add_para(doc,
        '显示教师姓名、职称、岗位等级标签，以及本年度申请表的提交状态（未填报/草稿/待审核/已通过/已驳回）。')
    add_para(doc, '（2）积分统计卡片', bold=True)
    add_para(doc,
        '以卡片形式展示五大模块的当前积分及总积分，包括：教学工作积分、科研工作积分、'
        '指导学生竞赛积分、学科建设积分、社会公益积分、总积分。')
    add_para(doc, '（3）功能入口', bold=True)
    add_para(doc,
        '提供两个核心功能入口："积分填报"用于进入填报页面；"历史填报"用于查看历年填报记录。')
    add_para(doc, '（4）审核意见', bold=True)
    add_para(doc,
        '当申请表被驳回时，首页会醒目显示审核人填写的驳回意见，便于教师了解需要修改的内容。')
    add_image(doc, '02_teacher_dashboard.png', '图 2-2 教师端首页概览')

    # 2.3
    add_title(doc, '2.3 积分填报', level=2)
    add_para(doc,
        '积分填报是系统的核心功能，教师在此页面完成所有业绩数据的录入和提交。页面采用'
        '"顶部信息区 + 模块导航区 + 右侧填报区"的三栏布局。')
    add_image(doc, '03_teacher_application.png', '图 2-3 积分填报页面')

    add_title(doc, '2.3.1 个人概况', level=3)
    add_para(doc,
        '页面顶部显示个人概况信息，包括姓名、职称、岗位等级（系统自动同步，不可编辑），'
        '以及以下可编辑字段：')
    add_bullet_para(doc, '上一聘期总积分：手动填写历史积分数据。')
    add_bullet_para(doc, '有效工作时间（月）：系统默认12个月，自动扣减工程实践、访学、培训等时间。')
    add_bullet_para(doc, '入职培训时间（月）、工程实践时间（月）、国内访学时间（月）、国外访学时间（月）：根据实际情况填写。')
    add_para(doc,
        '右侧汇总区实时显示当前总积分和折算后教学研究积分。折算规则根据岗位等级自动计算，'
        '将科研积分按一定比例折算至教学研究积分，设有上限控制。')

    add_title(doc, '2.3.2 模块导航', level=3)
    add_para(doc,
        '页面中部为五大模块的导航卡片，点击可切换至对应模块的填报区域。每个导航卡片显示模块名称和当前积分，'
        '已选中的模块会高亮显示。')

    add_title(doc, '2.3.3 教学工作积分模块', level=3)
    add_para(doc, '包含以下子模块：')
    add_bullet_para(doc, '2.1 教学工作量积分：填写本科生/研究生授课学时、指导学时、补贴金额，以及教学法活动参加次数和无故不参加次数。系统按规则自动计算积分。')
    add_bullet_para(doc, '2.2 教学质量工程项目积分：以表格形式添加多条记录。每行需选择项目类型（关联教学研究标准表）、填写年度、项目名称、负责人及个人积分。点击"+"按钮新增行，点击删除图标移除行。')
    add_bullet_para(doc, '2.3 教学获奖积分：以表格形式添加多条记录。每行需选择奖励等级、填写获奖年月、项目名称、授奖单位及个人积分。')

    add_title(doc, '2.3.4 科研工作积分模块', level=3)
    add_para(doc, '包含以下子模块：')
    add_bullet_para(doc, '3.1 纵向项目：选择项目级别（关联科研工作标准表），填写项目名称、负责人及个人积分。')
    add_bullet_para(doc, '3.2 横向项目（到款经费）：填写项目名称、到款经费总额、个人到款金额。系统自动按"个人到款×3分/万元"计算积分。')
    add_bullet_para(doc, '3.3 专利：填写专利号、发明名称、选择专利类型、授权公告日及个人积分。')
    add_bullet_para(doc, '3.4 出版著作、教材：填写书名、出版时间、选择出版社类型（A/B/C类）、第一主编姓名及个人积分。')
    add_bullet_para(doc, '3.5 核心期刊论文：填写论文题目、期刊名称、卷期、发表时间，选择论文等级。')
    add_bullet_para(doc, '3.6 科研获奖积分：填写获奖项目名称、奖励名称、获奖年月、授奖单位、选择获奖级别、单位排名及个人积分。')

    add_title(doc, '2.3.5 指导学生竞赛模块', level=3)
    add_para(doc,
        '以表格形式添加竞赛获奖记录。每行需选择项目类别（一类竞赛/二类竞赛）、获奖等级（根据类别联动过滤可选值）、'
        '填写竞赛项目名称、指导教师总数、本人排名及个人积分。系统提示：第一指导教师个人积分不低于项目总积分的60%。')

    add_title(doc, '2.3.6 学科建设积分模块', level=3)
    add_para(doc, '包含两个子模块：')
    add_bullet_para(doc, '5.1 学科及科研平台建设：选择项目类型（关联科研工作标准表），填写年度、项目名称、负责人及个人积分。')
    add_bullet_para(doc, '5.2 教学质量体系及教学实验平台建设：选择项目类型（关联教学研究标准表），填写年度、项目名称、负责人及个人积分。')

    add_title(doc, '2.3.7 社会公益积分模块', level=3)
    add_para(doc, '包含以下子模块：')
    add_bullet_para(doc, '6.1 学院公共服务/一般活动：选择活动名称（关联学院公共事务标准表），填写活动细节、起止时间、数量（次，范围0-46）。系统自动按"分值×数量"计算积分。')
    add_bullet_para(doc, '6.2 导师、班主任和兼职辅导员：选择岗位名称，填写任职起止时间、任职月数（范围0-46）。系统自动按"岗位分值×任职月数/12"计算积分。')
    add_bullet_para(doc, '6.3 项目申报未获准：选择项目类别，填写申报项目名称。系统提示：该子模块全年累计积分最高不超过30分。')
    add_bullet_para(doc, '6.4 学术报告情况：填写报告名称、听报告对象、做报告时间，选择报告类型。')
    add_bullet_para(doc, '6.5 学会兼职情况：填写学会名称、任职岗位、任职起止时间、任职月数，选择任职级别。系统提示：同一教师多个兼职只计最高分。')

    add_title(doc, '2.3.8 保存与提交', level=3)
    add_para(doc,
        '页面右上角固定显示操作栏，包含"保存"按钮和"提交申请"按钮，以及当前申请表状态标签。')
    add_bullet_para(doc, '保存：手动点击保存按钮，将当前填报数据保存为草稿。系统同时支持自动保存功能，在草稿状态下每隔1.5秒自动保存一次。')
    add_bullet_para(doc, '提交申请：确认数据无误后，点击"提交申请"按钮。系统弹出确认对话框，确认后申请表状态变为"待审核"，进入审核流程。提交后数据不可再编辑。')
    add_bullet_para(doc, '状态流转：草稿 → 待审核 → 已通过/已驳回。被驳回后可重新编辑并再次提交。')

    # 2.4
    add_title(doc, '2.4 历史填报记录', level=2)
    add_para(doc,
        '点击首页"历史填报"入口，进入历史填报记录页面。该页面以表格形式展示教师历年填报的所有申请表，包含以下信息：')
    add_bullet_para(doc, '考核年度、总积分、状态（草稿/待审核/已通过/已驳回）、审核意见、提交时间。')
    add_para(doc, '每条记录支持以下操作：')
    add_bullet_para(doc, '查看：点击"查看"按钮，弹出详情弹窗，展示该次填报的完整数据和各模块积分明细。')
    add_bullet_para(doc, '编辑：仅草稿和已驳回状态的记录可编辑。点击"编辑"后加载历史数据至填报页面，修改后可重新保存或提交。')
    add_bullet_para(doc, '删除：仅草稿和已驳回状态的记录可删除。删除前需二次确认。')
    add_para(doc,
        '详情弹窗中，教师可切换查看各模块的填报内容，同时显示审批轨迹（当前审核节点、各步骤通过/驳回状态）。')
    add_image(doc, '04_teacher_history.png', '图 2-4 历史填报记录页面')

    # ============================================================
    # 三、审核端操作说明
    # ============================================================
    add_title(doc, '三、审核端操作说明', level=1)
    add_para(doc,
        '审核端主要供党委行政办老师使用，用于查看教师提交的申请表并进行审核操作。')

    add_title(doc, '3.1 申请列表', level=2)
    add_para(doc,
        '审核人登录后进入申请列表页面，页面顶部显示当前所属办公室名称。')
    add_para(doc, '页面包含三个统计卡片：', bold=True)
    add_bullet_para(doc, '待我审核：当前需要本办公室审核的申请数量。')
    add_bullet_para(doc, '我已通过：本办公室已审核通过的申请数量。')
    add_bullet_para(doc, '我驳回的：本办公室已驳回的申请数量。')
    add_para(doc,
        '下方为申请列表表格，展示与本办公室相关的所有申请，包含：申请人姓名、考核年度、总积分、'
        '当前进度（待某模块审核/已通过/已驳回）、提交时间。')
    add_para(doc,
        '每条记录的操作列显示"审核"或"查看"按钮。处于待审核状态且当前审核步骤归属本办公室的申请显示"审核"按钮；'
        '其他状态显示"查看"按钮。')
    add_image(doc, '05_reviewer_list.png', '图 3-1 审核端申请列表')

    add_title(doc, '3.2 审核详情', level=2)
    add_para(doc,
        '点击"审核"或"查看"按钮进入审核详情页。页面顶部为返回按钮和申请人信息卡片，'
        '显示申请人姓名、状态标签、考核年度、提交时间、当前审核步骤及总积分。')
    add_image(doc, '06_reviewer_detail.png', '图 3-2 审核详情页面')

    add_title(doc, '3.2.1 审批轨迹', level=3)
    add_para(doc,
        '若申请已有审批记录，页面以时间线形式展示完整的审批轨迹，包含每个步骤的审核结果（通过/驳回）、'
        '操作人、操作时间及审核意见。通过的步骤显示绿色，驳回的步骤显示红色。')

    add_title(doc, '3.2.2 模块积分看板', level=3)
    add_para(doc,
        '页面中部为五大模块的积分看板，点击可切换查看各模块的详细填报内容。当前正在审核的模块会以橙色边框高亮标记。')

    add_title(doc, '3.2.3 模块详情查看', level=3)
    add_para(doc,
        '审核人可逐模块查看教师填报的原始数据和计算结果，所有字段均为只读状态。'
        '各子模块以表格或描述列表形式展示，数据与教师填报页完全一致。')
    add_para(doc, '具体包括：')
    add_bullet_para(doc, '个人概况：有效工作时间、培训时间、工程实践时间、访学时间等。')
    add_bullet_para(doc, '教学工作：授课学时、指导学时、补贴、教学法活动、教学工程项目、教学获奖等。')
    add_bullet_para(doc, '科研工作：纵向项目、横向项目、专利、著作、论文、科研获奖等。')
    add_bullet_para(doc, '指导学生竞赛：竞赛类别、获奖等级、指导教师数、排名等。')
    add_bullet_para(doc, '学科建设：学科平台建设、教学平台建设等。')
    add_bullet_para(doc, '社会公益：公共服务活动、导师班主任、项目申报、学术报告、学会兼职等。')

    add_title(doc, '3.2.4 数据修正', level=3)
    add_para(doc,
        '针对当前正在审核的模块，若发现教师填报数据存在误差，审核人可点击"修订"按钮进行数据修正。'
        '修正面板中会列出该模块下审核人有权限编辑的字段，支持修改数值型字段和表格数据。')
    add_para(doc,
        '修正完成后点击"保存修正"，系统会自动记录修正留痕，包括修正时间、操作人、字段名称、原值和新值。'
        '所有修正记录可在"数据修正记录"区域查看。')

    add_title(doc, '3.2.5 审核操作', level=3)
    add_para(doc,
        '在当前审核模块底部，显示审核操作按钮区。仅当申请处于待审核状态且当前步骤归属本办公室时才显示操作按钮。')
    add_bullet_para(doc, '通过：点击"通过"按钮，系统弹出确认对话框。确认后该步骤审核通过，申请自动流转至下一审核步骤或终审通过。')
    add_bullet_para(doc, '驳回：点击"驳回"按钮，系统弹出驳回对话框，要求审核人必须填写驳回意见（至少5个字符）。确认后申请状态变为"已驳回"，教师可在首页看到驳回意见并重新编辑提交。')

    # ============================================================
    # 四、管理端操作说明
    # ============================================================
    add_title(doc, '四、管理端操作说明', level=1)
    add_para(doc,
        '管理端主要供系统管理员使用，用于维护系统的积分标准、字段配置、审批流程及基础数据。')

    add_title(doc, '4.1 积分标准表管理', level=2)
    add_para(doc,
        '积分标准表管理页面用于在线维护各类积分计算标准。页面采用标签页形式，分为六个标准表：')
    add_bullet_para(doc, '学院公共事务标准：管理社会公益类活动的分值标准。')
    add_bullet_para(doc, '科研工作标准：管理科研项目、专利、著作、论文、获奖等的分值标准。')
    add_bullet_para(doc, '教学工作标准：管理教学工作量相关分值标准。')
    add_bullet_para(doc, '教学研究标准：管理教学质量工程项目、教学获奖等的分值标准。')
    add_bullet_para(doc, '指导竞赛标准：管理一类/二类竞赛各获奖等级的分值标准。')
    add_bullet_para(doc, '岗位要求标准：管理各岗位等级（B2、C1-C9等）的年均教学研究、科研业绩、公共服务最低积分要求。')

    add_para(doc, '操作功能：')
    add_bullet_para(doc, '新增标准项：点击"新增标准项"按钮，在弹窗中填写序号、项目名称、分值、单位等信息后保存。')
    add_bullet_para(doc, '编辑：点击表格中的编辑按钮，修改已有标准项的内容。')
    add_bullet_para(doc, '删除：点击删除按钮，二次确认后删除该标准项。')
    add_bullet_para(doc, '导入Excel：点击"导入Excel"按钮，选择本地Excel文件进行批量导入。支持"覆盖导入"（替换当前标签页全部数据）和"追加导入"（在现有数据后追加）两种模式。系统会自动识别表头字段进行数据解析。')
    add_bullet_para(doc, '保存修改：所有增删改操作完成后，点击"保存修改"按钮将变更持久化到系统。')
    add_image(doc, '07_admin_standards.png', '图 4-1 积分标准表管理页面')

    add_title(doc, '4.2 字段可编辑性配置', level=2)
    add_para(doc,
        '字段可编辑性配置页面用于控制教师填报页中各模块、各字段的显示和编辑权限。')
    add_para(doc, '页面采用三级树形结构展示：大模块 → 子模块 → 字段。')
    add_para(doc, '每个字段可配置以下类型之一：')
    add_bullet_para(doc, '接口同步：数据由中台系统同步，教师不可编辑。')
    add_bullet_para(doc, '手动填写：教师可自由编辑输入。')
    add_bullet_para(doc, '自动计算：由系统根据规则实时计算，不可编辑。')
    add_bullet_para(doc, '下拉选择：提供预设选项供教师选择。')
    add_bullet_para(doc, '只读：仅展示，不可编辑。')
    add_bullet_para(doc, '隐藏：该字段在教师填报页不显示。')
    add_para(doc, '操作功能：')
    add_bullet_para(doc, '添加大模块：添加自定义的大模块。')
    add_bullet_para(doc, '添加子模块：在大模块下添加子模块。')
    add_bullet_para(doc, '添加字段：在子模块下添加具体字段，并指定字段类型。')
    add_bullet_para(doc, '编辑/删除：支持对模块、子模块、字段进行编辑和删除操作。')
    add_bullet_para(doc, '保存配置：完成所有配置调整后，点击"保存配置"按钮生效。')
    add_bullet_para(doc, '重置：点击"重置"按钮可恢复为系统默认配置。')
    add_image(doc, '08_admin_fields.png', '图 4-2 字段可编辑性配置页面')

    add_title(doc, '4.3 审批流程配置', level=2)
    add_para(doc,
        '审批流程配置页面用于定义教师申请表的审核步骤和负责部门。')
    add_para(doc, '页面以表格形式展示当前审批流程，每行包含：顺序号、审核模块名称、负责办公室。')
    add_para(doc, '操作功能：')
    add_bullet_para(doc, '添加审批步骤：点击"添加审批步骤"按钮，选择审核模块（教学工作/科研工作/指导学生/学科建设/社会公益/终审汇总）和负责办公室后保存。')
    add_bullet_para(doc, '调整顺序：拖拽每行左侧的手柄图标，可上下拖动调整审批步骤的先后顺序。释放后系统自动保存新的顺序。')
    add_bullet_para(doc, '删除步骤：点击删除按钮，二次确认后删除该审批步骤。删除后系统会自动重新编排剩余步骤的顺序号。')
    add_image(doc, '09_admin_auditflow.png', '图 4-3 审批流程配置页面')

    add_title(doc, '4.4 人员管理', level=2)
    add_para(doc,
        '人员管理页面用于维护系统用户账号信息。')
    add_para(doc, '列表展示所有系统用户，包含：姓名、角色（教师/审核人/管理员）、职称、所属办公室。')
    add_para(doc, '操作功能：')
    add_bullet_para(doc, '添加人员：点击"添加人员"按钮，填写姓名、选择角色、填写职称、选择所属办公室后保存。若角色为教师，还需填写岗位等级。')
    add_bullet_para(doc, '编辑：点击编辑按钮，修改人员信息。')
    add_bullet_para(doc, '删除：点击删除按钮，二次确认后删除该人员账号。')
    add_image(doc, '10_admin_users.png', '图 4-4 人员管理页面')

    add_title(doc, '4.5 办公室管理', level=2)
    add_para(doc,
        '办公室管理页面用于维护审核部门的组织架构信息。')
    add_para(doc, '列表展示所有办公室，包含：办公室名称、描述。')
    add_para(doc, '操作功能：')
    add_bullet_para(doc, '添加办公室：点击"添加办公室"按钮，填写办公室名称和描述后保存。')
    add_bullet_para(doc, '编辑：点击编辑按钮，修改办公室信息。')
    add_bullet_para(doc, '删除：点击删除按钮，二次确认后删除该办公室。')
    add_image(doc, '11_admin_offices.png', '图 4-5 办公室管理页面')

    # ========== 保存文档 ==========
    output_path = '学院绩效考核系统_操作手册_v2.docx'
    doc.save(output_path)
    print(f'操作手册已生成：{output_path}')


if __name__ == '__main__':
    main()
