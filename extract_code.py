#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
提取项目代码，移除所有中文字符，合并为一个约3000行的独立文件
确保截断在完整文件边界处
"""

import os
import re

SRC_DIR = os.path.join(os.path.dirname(__file__), 'performance-evaluation', 'src')
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), 'code_collection.txt')

CHINESE_RE = re.compile(r'[\u4e00-\u9fff]+')

def remove_chinese(text):
    return CHINESE_RE.sub('', text)

def main():
    file_order = [
        'App.vue',
        'main.ts',
        'router/index.ts',
        'stores/user.ts',
        'types/index.ts',
        'style.css',
        'utils/calculator.ts',
        'layouts/TeacherLayout.vue',
        'layouts/AdminLayout.vue',
        'views/teacher/Dashboard.vue',
        'views/teacher/Application.vue',
        'views/teacher/History.vue',
        'views/reviewer/List.vue',
        'views/reviewer/Detail.vue',
        'views/admin/Standards.vue',
        'views/admin/StandardTable.vue',
        'views/admin/Fields.vue',
        'views/admin/AuditFlow.vue',
        'views/admin/Users.vue',
        'views/admin/Offices.vue',
        'views/Login.vue',
        'api/mock.ts',
    ]
    
    output_lines = []
    total_lines = 0
    target_lines = 3000
    
    for rel_path in file_order:
        fpath = os.path.join(SRC_DIR, rel_path)
        if not os.path.exists(fpath):
            continue
        
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        cleaned = remove_chinese(content)
        lines = cleaned.split('\n')
        file_line_count = len(lines)
        
        # 如果加上这个文件会超过目标行数很多，且已经有内容了，就跳过
        if total_lines > 0 and total_lines + file_line_count > target_lines + 500:
            break
        
        file_header = f"// ====== {rel_path} ======"
        file_footer = f"// ====== END {rel_path} ======"
        
        output_lines.append('')
        output_lines.append(file_header)
        output_lines.append('')
        
        for line in lines:
            output_lines.append(line.rstrip())
            total_lines += 1
        
        output_lines.append('')
        output_lines.append(file_footer)
        output_lines.append('')
    
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(output_lines))
    
    print(f"Total effective lines: ~{total_lines}")
    print(f"Output file: {OUTPUT_FILE}")
    
    # 验证无中文
    with open(OUTPUT_FILE, 'r', encoding='utf-8') as f:
        all_text = f.read()
    remaining_chinese = CHINESE_RE.findall(all_text)
    print(f"Remaining Chinese chars: {len(remaining_chinese)}")
    
    # 验证结尾
    lines = all_text.split('\n')
    last_nonempty = [l for l in lines if l.strip()][-5:]
    print(f"Last 5 non-empty lines: {last_nonempty}")

if __name__ == '__main__':
    main()
