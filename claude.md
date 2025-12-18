# 五险一金计算器 Web 应用 - 项目上下文管理中枢

## 项目概述

### 目标
构建一个基于 Next.js + Supabase 的 Web 应用，实现多城市员工五险一金费用的自动计算和结果展示。

### 核心功能
1. **数据管理**：支持从 Excel 文件导入城市社保标准和员工工资数据
2. **自动计算**：根据社保规则自动计算每位员工的缴费基数和公司应缴费用
3. **结果展示**：以表格形式清晰展示所有计算结果

## 技术栈

- **前端框架**：Next.js (App Router)
- **UI/样式**：Tailwind CSS
- **数据库/后端**：Supabase
- **文件处理**：xlsx (Excel 解析库)
- **HTTP 客户端**：Supabase JavaScript/TypeScript 客户端

## 数据库设计

### cities 表（城市社保标准）
```sql
- id: int (主键)
- city_name: text (城市名)
- year: text (年份)
- base_min: int (社保基数下限)
- base_max: int (社保基数上限)
- rate: float (综合缴纳比例，如 0.15)
```

### salaries 表（员工工资数据）
```sql
- id: int (主键)
- employee_id: text (员工工号)
- employee_name: text (员工姓名)
- month: text (年份月份，YYYYMM 格式)
- salary_amount: int (该月工资金额)
```

### results 表（计算结果）
```sql
- id: int (主键)
- employee_name: text (员工姓名)
- city_name: text (城市名称)
- avg_salary: float (年度月平均工资)
- contribution_base: float (最终缴费基数)
- company_fee: float (公司缴纳金额)
```

## 核心业务逻辑

### 计算流程
1. **数据准备**
   - 从 salaries 表读取所有工资数据
   - 按 employee_name 分组计算每位员工的年度月平均工资
   - 获取各城市的社保标准（支持多城市）

2. **基数计算规则**
   - 若 avg_salary < base_min，则使用 base_min
   - 若 avg_salary > base_max，则使用 base_max
   - 若 base_min ≤ avg_salary ≤ base_max，则使用 avg_salary

3. **费用计算**
   - company_fee = contribution_base × rate
   - 将计算结果存入 results 表

4. **数据更新策略**
   - 支持增量更新（不清空原有数据）
   - 避免重复计算（可按月份和员工标识判断）

## 前端页面设计

### 1. 主页 (/)
- **布局**：居中的两列卡片布局
- **卡片一**：数据上传
  - 标题："数据上传"
  - 描述："上传城市社保标准和员工工资数据"
  - 链接：跳转到 /upload
- **卡片二**：结果查询
  - 标题："结果查询"
  - 描述："查看五险一金计算结果"
  - 链接：跳转到 /results
- **样式**：使用 Tailwind CSS，简洁现代的设计风格

### 2. 数据上传页 (/upload)
- **功能区域一**：城市数据上传
  - 标题："上传城市社保标准"
  - 文件选择器（Excel 文件）
  - 上传按钮（解析并插入 cities 表）
  - 状态提示（成功/失败消息）

- **功能区域二**：工资数据上传
  - 标题："上传员工工资数据"
  - 文件选择器（Excel 文件）
  - 上传按钮（解析并插入 salaries 表）
  - 状态提示（成功/失败消息）

- **功能区域三**：执行计算
  - 标题："执行计算"
  - 说明："将根据已上传的数据计算五险一金费用"
  - "执行计算"按钮（触发核心计算逻辑）
  - 进度提示和结果反馈

- **导航**：返回主页的链接或按钮

### 3. 结果展示页 (/results)
- **数据表格**
  - 表头：员工姓名、城市名称、平均工资、缴费基数、公司应缴金额
  - 数据行：从 results 表动态加载
  - 支持排序功能（可选）

- **统计信息**（可选）
  - 总员工数
  - 总应缴金额
  - 各城市的缴费统计

- **功能按钮**
  - 刷新数据
  - 导出结果（可选）
  - 返回主页

## Excel 文件格式要求

### 城市数据文件 (cities.xlsx)
| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山 | 2024 | 5000 | 20000 | 0.15 |
| 广州 | 2024 | 5500 | 25000 | 0.16 |

### 工资数据文件 (salaries.xlsx)
| employee_id | employee_name | month | salary_amount |
|-------------|---------------|-------|---------------|
| E001 | 张三 | 202401 | 8000 |
| E001 | 张三 | 202402 | 8500 |

## 项目文件结构

```
社保计算器-test/
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx           # 主页
│   ├── upload/
│   │   └── page.tsx       # 上传页面
│   └── results/
│       └── page.tsx       # 结果页面
├── lib/
│   ├── supabase.ts        # Supabase 客户端配置
│   ├── calculations.ts    # 核心计算逻辑
│   └── excel-parser.ts    # Excel 文件解析工具
├── components/
│   ├── ui/
│   │   ├── button.tsx     # 通用按钮组件
│   │   ├── card.tsx       # 卡片组件
│   │   └── table.tsx      # 表格组件
│   └── layout/
│       └── navbar.tsx     # 导航栏组件
├── public/
│   ├── cities.xlsx        # 示例城市数据
│   └── salaries.xlsx      # 示例工资数据
├── .env.local             # 环境变量
├── package.json
├── tailwind.config.js
└── README.md
```

## 开发任务清单（TodoList）

### 阶段一：环境搭建与基础配置
1. [ ] 初始化 Next.js 项目
2. [ ] 安装并配置 Tailwind CSS
3. [ ] 安装必要的依赖包（supabase、xlsx 等）
4. [ ] 配置 Supabase 项目
   - [ ] 创建 Supabase 项目
   - [ ] 设置数据库表（cities、salaries、results）
   - [ ] 获取 API 密钥并配置环境变量

### 阶段二：基础组件与布局
5. [ ] 创建根布局 (app/layout.tsx)
6. [ ] 开发主页 (app/page.tsx)
   - [ ] 实现卡片布局
   - [ ] 添加导航链接
7. [ ] 创建通用 UI 组件
   - [ ] Button 组件
   - [ ] Card 组件
   - [ ] Table 组件

### 阶段三：数据上传功能
8. [ ] 创建上传页面 (app/upload/page.tsx)
9. [ ] 实现 Excel 文件解析功能
   - [ ] 解析城市数据文件
   - [ ] 解析工资数据文件
10. [ ] 实现数据上传逻辑
    - [ ] 上传到 cities 表
    - [ ] 上传到 salaries 表
    - [ ] 添加错误处理和用户反馈

### 阶段四：核心计算功能
11. [ ] 创建 Supabase 客户端配置 (lib/supabase.ts)
12. [ ] 实现核心计算逻辑 (lib/calculations.ts)
    - [ ] 计算年度月平均工资
    - [ ] 获取城市社保标准
    - [ ] 计算缴费基数
    - [ ] 计算公司应缴费用
    - [ ] 保存计算结果到数据库

### 阶段五：结果展示功能
13. [ ] 创建结果页面 (app/results/page.tsx)
14. [ ] 实现数据获取和表格展示
15. [ ] 添加数据刷新功能
16. [ ] 优化表格样式和响应式设计

### 阶段六：优化与完善
17. [ ] 添加加载状态和错误处理
18. [ ] 实现数据验证（Excel 格式、数据完整性）
19. [ ] 添加示例数据文件
20. [ ] 编写项目文档（README.md）
21. [ ] 测试所有功能流程
22. [ ] 性能优化和代码重构

### 阶段七：可选增强功能
23. [ ] 实现结果导出功能（Excel/PDF）
24. [ ] 添加数据统计图表
25. [ ] 支持批量删除数据
26. [ ] 添加计算历史记录

## 注意事项

1. **数据安全**
   - 不要在前端暴露 Supabase 服务端密钥
   - 使用 RLS（Row Level Security）保护数据

2. **错误处理**
   - 所有数据库操作都需要错误处理
   - 提供清晰的错误提示信息

3. **用户体验**
   - 添加加载状态指示
   - 操作成功后给予明确反馈
   - 移动端响应式设计

4. **代码规范**
   - 使用 TypeScript 进行类型安全
   - 保持组件和函数的单一职责
   - 添加必要的注释说明

## 后续开发参考

在开发过程中，始终参考本文件：
- 确保不偏离项目目标
- 按照数据结构设计进行开发
- 遵循核心业务逻辑
- 实现所有必需的前端功能