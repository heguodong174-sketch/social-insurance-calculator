# 五险一金计算器

一个基于 Next.js 和 Supabase 构建的多城市员工五险一金费用计算器。

## 功能特性

- 📊 **数据上传**：支持通过 Excel 文件批量上传城市社保标准和员工工资数据
- 🧮 **自动计算**：根据社保规则自动计算每位员工的缴费基数和公司应缴费用
- 📈 **结果展示**：清晰的表格展示所有计算结果，包含统计信息
- 🌏 **多城市支持**：支持不同城市的社保标准独立计算

## 技术栈

- **前端框架**：Next.js 15 (App Router)
- **UI/样式**：Tailwind CSS
- **数据库/后端**：Supabase
- **文件处理**：xlsx (Excel 解析)

## 快速开始

### 1. 环境准备

确保您已安装 Node.js (版本 18 或以上)

### 2. 克隆项目并安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd 社保计算器-test

# 安装依赖
npm install
```

### 3. 配置 Supabase

1. 访问 [Supabase](https://supabase.com) 并创建新项目
2. 在项目中创建以下三张表：

```sql
-- 城市社保标准表
CREATE TABLE cities (
  id INT PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INT NOT NULL,
  base_max INT NOT NULL,
  rate FLOAT NOT NULL
);

-- 员工工资表
CREATE TABLE salaries (
  id INT PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INT NOT NULL
);

-- 计算结果表
CREATE TABLE results (
  id INT PRIMARY KEY,
  employee_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL
);
```

3. 获取项目的 URL 和 API 密钥
4. 创建 `.env.local` 文件并配置环境变量：

```bash
cp .env.example .env.local
```

编辑 `.env.local` 文件，填入您的 Supabase 配置：

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 运行项目

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 使用指南

### 1. 数据准备

准备两个 Excel 文件：

**城市社保标准文件 (cities.xlsx)**

| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山 | 2024 | 5000 | 20000 | 0.15 |
| 广州 | 2024 | 5500 | 25000 | 0.16 |

**员工工资文件 (salaries.xlsx)**

| employee_id | employee_name | month | salary_amount |
|-------------|---------------|-------|---------------|
| E001 | 张三 | 202401 | 8000 |
| E001 | 张三 | 202402 | 8500 |

### 2. 数据上传

1. 访问上传页面：http://localhost:3000/upload
2. 分别上传城市数据和工资数据文件
3. 点击"执行计算并存储结果"按钮

### 3. 查看结果

访问结果页面：http://localhost:3000/results 查看计算结果。

## 计算规则

1. **年度月平均工资**：计算每位员工在自然年度内的月平均工资
2. **缴费基数确定**：
   - 若平均工资 < 社保基数下限，则使用下限
   - 若平均工资 > 社保基数上限，则使用上限
   - 若在区间内，则使用平均工资本身
3. **公司应缴费用**：缴费基数 × 综合缴纳比例

## 项目结构

```
社保计算器-test/
├── app/                    # Next.js App Router 页面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 主页
│   ├── upload/            # 数据上传页面
│   └── results/           # 结果展示页面
├── lib/                   # 核心业务逻辑
│   ├── supabase.ts        # Supabase 客户端配置
│   ├── calculations.ts    # 核心计算逻辑
│   └── excel-parser.ts    # Excel 文件解析
├── public/                # 静态资源
│   ├── cities.xlsx        # 示例城市数据
│   └── salaries.xlsx      # 示例工资数据
├── .env.example           # 环境变量示例
├── .gitignore
├── README.md
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## 注意事项

- 确保 Excel 文件的格式正确，包含必需的字段
- 数据上传支持增量更新，不会清空原有数据
- 计算结果会覆盖之前的结果，如需保留历史请提前导出

## 开发计划

- [ ] 添加用户认证功能
- [ ] 支持结果导出为 Excel/PDF
- [ ] 添加数据可视化图表
- [ ] 支持自定义计算规则
- [ ] 添加计算历史记录功能