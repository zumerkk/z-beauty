import React, { useEffect, useState } from 'react';
import { useAnalyticsStore } from '../../store/analyticsStore';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Calendar, 
  DollarSign, 
  Activity,
  RefreshCw,
  Download,
  Filter,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

const KPICard: React.FC<KPICardProps> = ({ title, value, change, icon, trend = 'neutral' }) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />;
      case 'down': return <TrendingDown className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center mt-1 ${getTrendColor()}`}>
              {getTrendIcon()}
              <span className="text-sm ml-1">
                {change > 0 ? '+' : ''}{change}%
              </span>
            </div>
          )}
        </div>
        <div className="text-blue-600">
          {icon}
        </div>
      </div>
    </Card>
  );
};

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, children, actions }) => {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {actions && <div className="flex space-x-2">{actions}</div>}
      </div>
      {children}
    </Card>
  );
};

const AnalyticsDashboard: React.FC = () => {
  const {
    dashboardData,
    revenueData,
    appointmentAnalytics,
    customerAnalytics,
    isDashboardLoading,
    isRevenueLoading,
    isAppointmentLoading,
    isCustomerLoading,
    dashboardError,
    revenueError,
    appointmentError,
    customerError,
    selectedPeriod,
    fetchDashboardData,
    fetchRevenueData,
    fetchAppointmentAnalytics,
    fetchCustomerAnalytics,
    setSelectedPeriod,
    refreshAllData,
    clearErrors
  } = useAnalyticsStore();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Initial data fetch
    refreshAllData();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshAllData();
    setIsRefreshing(false);
  };

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('tr-TR').format(num);
  };

  if (isDashboardLoading && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Veriler yükleniyor...</span>
      </div>
    );
  }

  if (dashboardError && !dashboardData) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{dashboardError}</p>
        <Button onClick={() => { clearErrors(); fetchDashboardData(); }}>
          Tekrar Dene
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">İş performansınızı takip edin ve analiz edin</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => handlePeriodChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="week">Bu Hafta</option>
            <option value="month">Bu Ay</option>
            <option value="quarter">Bu Çeyrek</option>
            <option value="year">Bu Yıl</option>
          </select>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Toplam Kullanıcı"
            value={formatNumber(dashboardData.kpis.totalUsers)}
            icon={<Users className="w-8 h-8" />}
          />
          <KPICard
            title="Toplam Randevu"
            value={formatNumber(dashboardData.kpis.totalAppointments)}
            change={dashboardData.monthlyComparison.growth.appointments}
            trend={dashboardData.monthlyComparison.growth.appointments > 0 ? 'up' : 'down'}
            icon={<Calendar className="w-8 h-8" />}
          />
          <KPICard
            title="Aylık Gelir"
            value={formatCurrency(dashboardData.monthlyComparison.current.revenue)}
            change={dashboardData.monthlyComparison.growth.revenue}
            trend={dashboardData.monthlyComparison.growth.revenue > 0 ? 'up' : 'down'}
            icon={<DollarSign className="w-8 h-8" />}
          />
          <KPICard
            title="Aktif Personel"
            value={formatNumber(dashboardData.kpis.totalStaff)}
            icon={<Activity className="w-8 h-8" />}
          />
        </div>
      )}

      {/* Today's Stats */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Bugünkü Randevular</p>
              <p className="text-xl font-bold text-blue-600">{dashboardData.todayStats.todayAppointments}</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Bugünkü Gelir</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(dashboardData.todayStats.todayRevenue)}</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Tamamlanan</p>
              <p className="text-xl font-bold text-green-600">{dashboardData.todayStats.completedToday}</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">İptal Edilen</p>
              <p className="text-xl font-bold text-red-600">{dashboardData.todayStats.cancelledToday}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <ChartCard
          title="Gelir Analizi"
          actions={
            <Button size="sm" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              İndir
            </Button>
          }
        >
          {isRevenueLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : revenueError ? (
            <div className="text-center py-8 text-red-600">{revenueError}</div>
          ) : revenueData ? (
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
              <div className="text-center">
                <LineChart className="w-16 h-16 mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600">Gelir Grafiği</p>
                <p className="text-sm text-gray-500">Toplam: {formatCurrency(revenueData.totalRevenue)}</p>
                <p className="text-sm text-gray-500">Büyüme: %{revenueData.growth}</p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Veri bulunamadı
            </div>
          )}
        </ChartCard>

        {/* Appointment Analytics */}
        <ChartCard
          title="Randevu Analizi"
          actions={
            <Button size="sm" variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filtrele
            </Button>
          }
        >
          {isAppointmentLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : appointmentError ? (
            <div className="text-center py-8 text-red-600">{appointmentError}</div>
          ) : appointmentAnalytics ? (
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600">Randevu Dağılımı</p>
                <p className="text-sm text-gray-500">Dönem: {appointmentAnalytics.period}</p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Veri bulunamadı
            </div>
          )}
        </ChartCard>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Services */}
        {dashboardData && (
          <ChartCard title="En Popüler Hizmetler">
            <div className="space-y-3">
              {dashboardData.topServices.map((service, index) => (
                <div key={service._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div className="flex items-center space-x-3">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(service.revenue)}</p>
                    <p className="text-sm text-gray-600">{service.bookingCount} rezervasyon</p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        )}

        {/* Top Staff */}
        {dashboardData && (
          <ChartCard title="En Başarılı Personel">
            <div className="space-y-3">
              {dashboardData.topStaff.map((staff, index) => (
                <div key={staff._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div className="flex items-center space-x-3">
                    <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <span className="font-medium">{staff.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(staff.revenue)}</p>
                    <p className="text-sm text-gray-600">{staff.appointmentCount} randevu</p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        )}
      </div>

      {/* Recent Appointments */}
      {dashboardData && (
        <ChartCard title="Son Randevular">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Müşteri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hizmet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tarih
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tutar
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.recentAppointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {appointment.customerName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {appointment.serviceName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(appointment.date).toLocaleDateString('tr-TR')} {appointment.time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {appointment.status === 'completed' ? 'Tamamlandı' :
                         appointment.status === 'confirmed' ? 'Onaylandı' :
                         appointment.status === 'cancelled' ? 'İptal Edildi' :
                         'Beklemede'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(appointment.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      )}

      {/* Customer Analytics */}
      {customerAnalytics && (
        <ChartCard title="Müşteri Analizi">
          {isCustomerLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : customerError ? (
            <div className="text-center py-8 text-red-600">{customerError}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded">
                <p className="text-sm text-gray-600">Toplam Müşteri</p>
                <p className="text-2xl font-bold text-blue-600">{formatNumber(customerAnalytics.totalCustomers)}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded">
                <p className="text-sm text-gray-600">Bu Ay Yeni</p>
                <p className="text-2xl font-bold text-green-600">{formatNumber(customerAnalytics.newThisMonth)}</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded">
                <p className="text-sm text-gray-600">Elde Tutma Oranı</p>
                <p className="text-2xl font-bold text-purple-600">%{customerAnalytics.retentionRate}</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded">
                <p className="text-sm text-gray-600">Ortalama Yaşam Değeri</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(customerAnalytics.averageLifetimeValue)}</p>
              </div>
            </div>
          )}
        </ChartCard>
      )}
    </div>
  );
};

export default AnalyticsDashboard;