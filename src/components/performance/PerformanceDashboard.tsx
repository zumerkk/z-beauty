import React from 'react';
import { usePerformance, useWebVitals, usePerformanceBudget } from '../../hooks/usePerformance';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { AlertTriangle, CheckCircle, XCircle, Activity, Zap, Clock, Database } from 'lucide-react';

const PerformanceDashboard: React.FC = () => {
  const { metrics, loading, error, refresh } = usePerformance();
  const vitals = useWebVitals();
  const budget = usePerformanceBudget();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 mb-4">Performance verilerini yüklerken hata oluştu</p>
        <button 
          onClick={refresh}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'good':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'critical':
      case 'exceeded':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'good':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'critical':
      case 'exceeded':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
          <p className="text-gray-600">Sistem performansı ve sağlık durumu</p>
        </div>
        <button
          onClick={refresh}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          <Activity className="h-4 w-4" />
          Yenile
        </button>
      </div>

      {/* Health Status */}
      {metrics?.health && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(metrics.health.status)}
              Sistem Sağlığı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(metrics.health.status)}`}>
                {metrics.health.status.toUpperCase()}
              </span>
              <span className="text-2xl font-bold">{metrics.health.score}/100</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${metrics.health.score}%` }}
              ></div>
            </div>
            {metrics.health.issues.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Tespit Edilen Sorunlar:</h4>
                <ul className="space-y-1">
                  {metrics.health.issues.map((issue, index) => (
                    <li key={index} className="text-sm text-red-600 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* System Metrics */}
      {metrics?.performance && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                CPU Kullanımı
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.performance.system.cpuUsage.toFixed(1)}%
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${metrics.performance.system.cpuUsage}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                Bellek Kullanımı
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.performance.system.memoryUsage.percentage.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">
                {formatBytes(metrics.performance.system.memoryUsage.used)} / {formatBytes(metrics.performance.system.memoryUsage.total)}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${metrics.performance.system.memoryUsage.percentage}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Ortalama Yanıt Süresi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatTime(metrics.performance.requests.averageResponseTime)}
              </div>
              <div className="text-sm text-gray-600">
                {metrics.performance.requests.total} toplam istek
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Hata Oranı
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.performance.errors.rate.toFixed(2)}%
              </div>
              <div className="text-sm text-gray-600">
                {metrics.performance.errors.total} toplam hata
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Web Vitals */}
      <Card>
        <CardHeader>
          <CardTitle>Web Vitals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-lg font-semibold">CLS</div>
              <div className="text-2xl font-bold text-purple-600">
                {vitals.CLS !== null ? vitals.CLS.toFixed(3) : '-'}
              </div>
              <div className="text-xs text-gray-500">Cumulative Layout Shift</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">FID</div>
              <div className="text-2xl font-bold text-purple-600">
                {vitals.FID !== null ? formatTime(vitals.FID) : '-'}
              </div>
              <div className="text-xs text-gray-500">First Input Delay</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">FCP</div>
              <div className="text-2xl font-bold text-purple-600">
                {vitals.FCP !== null ? formatTime(vitals.FCP) : '-'}
              </div>
              <div className="text-xs text-gray-500">First Contentful Paint</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">LCP</div>
              <div className="text-2xl font-bold text-purple-600">
                {vitals.LCP !== null ? formatTime(vitals.LCP) : '-'}
              </div>
              <div className="text-xs text-gray-500">Largest Contentful Paint</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">TTFB</div>
              <div className="text-2xl font-bold text-purple-600">
                {vitals.TTFB !== null ? formatTime(vitals.TTFB) : '-'}
              </div>
              <div className="text-xs text-gray-500">Time to First Byte</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Budget */}
      {budget && (
        <Card>
          <CardHeader>
            <CardTitle>Performance Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(budget.bundleSize.status)}
                  <span className="font-medium">Bundle Boyutu</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{formatBytes(budget.bundleSize.current)}</div>
                  <div className="text-sm text-gray-500">/ {formatBytes(budget.bundleSize.budget)}</div>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min((budget.bundleSize.current / budget.bundleSize.budget) * 100, 100)}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(budget.loadTime.status)}
                  <span className="font-medium">Yükleme Süresi</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{formatTime(budget.loadTime.current)}</div>
                  <div className="text-sm text-gray-500">/ {formatTime(budget.loadTime.budget)}</div>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min((budget.loadTime.current / budget.loadTime.budget) * 100, 100)}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(budget.requests.status)}
                  <span className="font-medium">İstek Sayısı</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{budget.requests.current}</div>
                  <div className="text-sm text-gray-500">/ {budget.requests.budget}</div>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min((budget.requests.current / budget.requests.budget) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Endpoint Performance */}
      {metrics?.performance?.endpoints && Object.keys(metrics.performance.endpoints).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Endpoint Performansı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Endpoint</th>
                    <th className="text-right py-2">İstek Sayısı</th>
                    <th className="text-right py-2">Ortalama Süre</th>
                    <th className="text-right py-2">Min/Max</th>
                    <th className="text-right py-2">Hata Oranı</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(metrics.performance.endpoints).map(([endpoint, stats]) => (
                    <tr key={endpoint} className="border-b">
                      <td className="py-2 font-mono text-xs">{endpoint}</td>
                      <td className="text-right py-2">{stats.count}</td>
                      <td className="text-right py-2">{formatTime(stats.averageTime)}</td>
                      <td className="text-right py-2">
                        {formatTime(stats.minTime)} / {formatTime(stats.maxTime)}
                      </td>
                      <td className="text-right py-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          stats.errorRate > 5 ? 'bg-red-100 text-red-800' :
                          stats.errorRate > 1 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {stats.errorRate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PerformanceDashboard;