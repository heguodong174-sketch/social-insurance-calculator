'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { parseCitiesExcel, parseSalariesExcel } from '@/lib/excel-parser'
import { calculateAllResults, saveCalculationResults } from '@/lib/calculations'

export default function UploadPage() {
  const [citiesFile, setCitiesFile] = useState<File | null>(null)
  const [salariesFile, setSalariesFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleCitiesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCitiesFile(e.target.files?.[0] || null)
  }

  const handleSalariesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSalariesFile(e.target.files?.[0] || null)
  }

  const uploadCitiesData = async () => {
    if (!citiesFile) {
      setMessage('请先选择城市数据文件')
      return
    }

    setLoading(true)
    setMessage('正在上传城市数据...')

    try {
      const citiesData = await parseCitiesExcel(citiesFile)
      const { error } = await supabase
        .from('cities')
        .insert(citiesData)

      if (error) throw error

      setMessage(`成功上传 ${citiesData.length} 条城市数据`)
    } catch (error: any) {
      setMessage(`上传失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const uploadSalariesData = async () => {
    if (!salariesFile) {
      setMessage('请先选择工资数据文件')
      return
    }

    setLoading(true)
    setMessage('正在上传工资数据...')

    try {
      const salariesData = await parseSalariesExcel(salariesFile)
      const { error } = await supabase
        .from('salaries')
        .insert(salariesData)

      if (error) throw error

      setMessage(`成功上传 ${salariesData.length} 条工资数据`)
    } catch (error: any) {
      setMessage(`上传失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const executeCalculation = async () => {
    setLoading(true)
    setMessage('正在执行计算...')

    try {
      // 获取当前年份
      const currentYear = new Date().getFullYear().toString()

      // 计算结果
      const results = await calculateAllResults(currentYear)

      // 保存结果
      await saveCalculationResults(results)

      setMessage(`计算完成！成功保存 ${results.length} 条结果`)
    } catch (error: any) {
      setMessage(`计算失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 inline-flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回主页
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">数据上传与管理</h1>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.includes('成功') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <div className="space-y-8">
          {/* 城市数据上传 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">上传城市社保标准</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择 Excel 文件
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleCitiesFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <button
                onClick={uploadCitiesData}
                disabled={loading || !citiesFile}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                上传城市数据
              </button>
            </div>
          </div>

          {/* 工资数据上传 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">上传员工工资数据</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择 Excel 文件
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSalariesFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
              </div>
              <button
                onClick={uploadSalariesData}
                disabled={loading || !salariesFile}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                上传工资数据
              </button>
            </div>
          </div>

          {/* 执行计算 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">执行计算</h2>
            <p className="text-gray-600 mb-4">
              根据已上传的数据计算五险一金费用，并保存结果到数据库
            </p>
            <button
              onClick={executeCalculation}
              disabled={loading}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              执行计算并存储结果
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}