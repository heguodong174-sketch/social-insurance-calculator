import * as XLSX from 'xlsx'
import { CityData, SalaryData } from './calculations'

export interface ParsedCityData {
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

export interface ParsedSalaryData {
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

/**
 * 解析城市社保标准 Excel 文件
 */
export function parseCitiesExcel(file: File): ParsedCityData[] {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

        const cities: ParsedCityData[] = jsonData.map(row => ({
          city_name: row.city_name || row['城市名'] || '',
          year: row.year || row['年份'] || '',
          base_min: Number(row.base_min || row['基数下限'] || 0),
          base_max: Number(row.base_max || row['基数上限'] || 0),
          rate: Number(row.rate || row['缴纳比例'] || 0)
        }))

        resolve(cities)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsBinaryString(file)
  })
}

/**
 * 解析员工工资 Excel 文件
 */
export function parseSalariesExcel(file: File): ParsedSalaryData[] {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

        const salaries: ParsedSalaryData[] = jsonData.map(row => ({
          employee_id: row.employee_id || row['员工工号'] || '',
          employee_name: row.employee_name || row['员工姓名'] || '',
          month: row.month || row['月份'] || '',
          salary_amount: Number(row.salary_amount || row['工资'] || 0)
        }))

        resolve(salaries)
      } catch (error) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsBinaryString(file)
  })
}

/**
 * 下载城市数据模板
 */
export function downloadCitiesTemplate(): void {
  const templateData = [
    {
      city_name: '佛山',
      year: '2024',
      base_min: 5000,
      base_max: 20000,
      rate: 0.15
    },
    {
      city_name: '广州',
      year: '2024',
      base_min: 5500,
      base_max: 25000,
      rate: 0.16
    }
  ]

  const ws = XLSX.utils.json_to_sheet(templateData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '城市社保标准')
  XLSX.writeFile(wb, 'cities_template.xlsx')
}

/**
 * 下载工资数据模板
 */
export function downloadSalariesTemplate(): void {
  const templateData = [
    {
      employee_id: 'E001',
      employee_name: '张三',
      month: '202401',
      salary_amount: 8000
    },
    {
      employee_id: 'E001',
      employee_name: '张三',
      month: '202402',
      salary_amount: 8500
    },
    {
      employee_id: 'E002',
      employee_name: '李四',
      month: '202401',
      salary_amount: 12000
    }
  ]

  const ws = XLSX.utils.json_to_sheet(templateData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '员工工资')
  XLSX.writeFile(wb, 'salaries_template.xlsx')
}