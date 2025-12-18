#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
创建城市社保政策数据Excel文件

本脚本用于生成cities.xlsx文件，包含各地社保计算的政策标准数据
"""

import pandas as pd


def create_cities_excel(file_path: str) -> None:
    """
    创建城市社保政策数据Excel文件
    
    参数:
        file_path: str - 要创建的Excel文件路径
        
    返回值:
        None
        
    异常:
        IOError - 如果文件创建失败
    """
    # 定义列名
    columns = ['id', 'city_name', 'year', 'rate', 'base_min', 'base_max']
    
    # 创建示例数据
    data = [
        [1, '佛山', 2025, 0.014, 4546, 26421],
        [2, '广州', 2025, 0.015, 5000, 28000],
    ]
    
    # 创建DataFrame
    df = pd.DataFrame(data, columns=columns)
    
    # 设置id列为整数类型
    df['id'] = df['id'].astype(int)
    # 设置year列为整数类型
    df['year'] = df['year'].astype(int)
    # 设置base_min和base_max列为整数类型
    df['base_min'] = df['base_min'].astype(int)
    df['base_max'] = df['base_max'].astype(int)
    
    # 写入Excel文件
    try:
        with pd.ExcelWriter(file_path, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Sheet1')
        print(f"Excel文件已成功创建: {file_path}")
        print("\n文件内容:")
        print(df.to_string(index=False))
    except Exception as e:
        raise IOError(f"创建Excel文件失败: {str(e)}")


if __name__ == "__main__":
    # 定义文件路径
    excel_file_path = "cities.xlsx"
    
    try:
        create_cities_excel(excel_file_path)
    except Exception as e:
        print(f"错误: {str(e)}")
        exit(1)
