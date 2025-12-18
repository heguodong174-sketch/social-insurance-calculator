#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
创建员工工资数据Excel文件

本脚本用于生成salaries.xlsx文件，包含员工工资发放的原始业务数据
"""

import pandas as pd
import random


def generate_chinese_name() -> str:
    """
    生成随机中文姓名
    
    参数:
        None
        
    返回值:
        str - 随机生成的中文姓名
    """
    # 姓氏列表
    surnames = ['张', '王', '李', '刘', '陈', '杨', '赵', '黄', '周', '吴',
                '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗',
                '梁', '宋', '郑', '谢', '韩', '唐', '冯', '于', '董', '萧']
    
    # 名字列表
    given_names = ['伟', '芳', '秀英', '娜', '敏', '静', '丽', '强', '磊', '军',
                  '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞',
                  '平', '刚', '桂英', '芳', '文', '琴', '华', '涛', '军', '强']
    
    # 随机选择姓氏和名字
    surname = random.choice(surnames)
    given_name = random.choice(given_names)
    
    return surname + given_name


def create_salaries_excel(file_path: str, num_records: int = 50) -> None:
    """
    创建员工工资数据Excel文件
    
    参数:
        file_path: str - 要创建的Excel文件路径
        num_records: int - 要生成的记录数量，默认50条
        
    返回值:
        None
        
    异常:
        IOError - 如果文件创建失败
    """
    # 定义列名
    columns = ['id', 'employee_id', 'employee_name', 'month', 'salary_amount']
    
    # 生成数据
    data = []
    for i in range(num_records):
        # id: 从1开始的连续编号
        record_id = i + 1
        
        # employee_id: 4位数字格式，如0001
        employee_id = f"{record_id:04d}"
        
        # employee_name: 随机生成的中文姓名
        employee_name = generate_chinese_name()
        
        # month: 2025年1月到12月随机
        year = 2025
        month = random.randint(1, 12)
        month_str = f"{year}{month:02d}"
        
        # salary_amount: 5000到20000之间的随机整数
        salary_amount = random.randint(5000, 20000)
        
        # 添加到数据列表
        data.append([record_id, employee_id, employee_name, month_str, salary_amount])
    
    # 创建DataFrame
    df = pd.DataFrame(data, columns=columns)
    
    # 设置id列为整数类型
    df['id'] = df['id'].astype(int)
    # 设置salary_amount列为整数类型
    df['salary_amount'] = df['salary_amount'].astype(int)
    
    # 写入Excel文件
    try:
        with pd.ExcelWriter(file_path, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Sheet1')
        print(f"Excel文件已成功创建: {file_path}")
        print(f"共生成 {num_records} 条记录")
        print("\n文件前10条内容:")
        print(df.head(10).to_string(index=False))
    except Exception as e:
        raise IOError(f"创建Excel文件失败: {str(e)}")


if __name__ == "__main__":
    # 定义文件路径
    excel_file_path = "salaries.xlsx"
    # 定义记录数量
    records_count = 50
    
    try:
        create_salaries_excel(excel_file_path, records_count)
    except Exception as e:
        print(f"错误: {str(e)}")
        exit(1)
