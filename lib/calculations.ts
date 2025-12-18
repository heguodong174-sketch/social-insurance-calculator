import { supabase } from './supabase'

export interface CityData {
  id: number
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

export interface SalaryData {
  id: number
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

export interface ResultData {
  id?: number
  employee_name: string
  city_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
}

export interface EmployeeAvgSalary {
  employee_name: string
  avg_salary: number
}

/**
 * 计算所有员工的年度月平均工资
 */
export async function calculateAverageSalaries(year: string): Promise<EmployeeAvgSalary[]> {
  // 获取指定年份的所有工资数据
  const { data: salaries, error } = await supabase
    .from('salaries')
    .select('*')
    .like('month', `${year}%`)

  if (error) {
    console.error('Error fetching salaries:', error)
    throw error
  }

  // 按员工分组计算平均工资
  const salaryMap = new Map<string, number[]>()

  salaries.forEach((salary: SalaryData) => {
    if (!salaryMap.has(salary.employee_name)) {
      salaryMap.set(salary.employee_name, [])
    }
    salaryMap.get(salary.employee_name)!.push(salary.salary_amount)
  })

  // 计算每位员工的平均工资
  const avgSalaries: EmployeeAvgSalary[] = []
  salaryMap.forEach((salaries, employeeName) => {
    const avgSalary = salaries.reduce((sum, salary) => sum + salary, 0) / salaries.length
    avgSalaries.push({
      employee_name: employeeName,
      avg_salary: Math.round(avgSalary * 100) / 100 // 保留两位小数
    })
  })

  return avgSalaries
}

/**
 * 获取所有城市的社保标准
 */
export async function getCitiesData(year: string): Promise<CityData[]> {
  const { data: cities, error } = await supabase
    .from('cities')
    .select('*')
    .eq('year', year)

  if (error) {
    console.error('Error fetching cities:', error)
    throw error
  }

  return cities || []
}

/**
 * 计算缴费基数
 * 规则：低于下限用下限，高于上限用上限，在中间则用平均工资本身
 */
export function calculateContributionBase(avgSalary: number, cityData: CityData): number {
  if (avgSalary < cityData.base_min) {
    return cityData.base_min
  } else if (avgSalary > cityData.base_max) {
    return cityData.base_max
  } else {
    return avgSalary
  }
}

/**
 * 执行完整的五险一金计算流程
 */
export async function calculateAllResults(year: string): Promise<ResultData[]> {
  try {
    // 1. 获取员工平均工资
    const avgSalaries = await calculateAverageSalaries(year)

    // 2. 获取城市社保标准
    const citiesData = await getCitiesData(year)

    if (citiesData.length === 0) {
      throw new Error(`未找到 ${year} 年的城市社保标准数据`)
    }

    // 3. 计算每个城市每位员工的结果
    const results: ResultData[] = []

    for (const city of citiesData) {
      for (const avgSalary of avgSalaries) {
        const contributionBase = calculateContributionBase(avgSalary.avg_salary, city)
        const companyFee = Math.round(contributionBase * city.rate * 100) / 100 // 保留两位小数

        results.push({
          employee_name: avgSalary.employee_name,
          city_name: city.city_name,
          avg_salary: avgSalary.avg_salary,
          contribution_base: contributionBase,
          company_fee: companyFee
        })
      }
    }

    return results
  } catch (error) {
    console.error('Error in calculateAllResults:', error)
    throw error
  }
}

/**
 * 保存计算结果到数据库
 */
export async function saveCalculationResults(results: ResultData[]): Promise<void> {
  try {
    // 清空现有结果（可选，根据需求决定是否保留历史数据）
    const { error: deleteError } = await supabase
      .from('results')
      .delete()
      .neq('id', 0) // 删除所有数据

    if (deleteError) {
      console.error('Error deleting old results:', deleteError)
    }

    // 插入新的计算结果
    const { error } = await supabase
      .from('results')
      .insert(results)

    if (error) {
      console.error('Error saving results:', error)
      throw error
    }

    console.log(`成功保存 ${results.length} 条计算结果`)
  } catch (error) {
    console.error('Error in saveCalculationResults:', error)
    throw error
  }
}

/**
 * 获取所有计算结果
 */
export async function getCalculationResults(): Promise<ResultData[]> {
  try {
    const { data: results, error } = await supabase
      .from('results')
      .select('*')
      .order('employee_name', { ascending: true })
      .order('city_name', { ascending: true })

    if (error) {
      console.error('Error fetching results:', error)
      throw error
    }

    return results || []
  } catch (error) {
    console.error('Error in getCalculationResults:', error)
    throw error
  }
}