import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Chip,
  LinearProgress,
  IconButton,
  Button,
  Divider,
  Alert
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  Schedule,
  AttachMoney,
  Star,
  Notifications,
  CalendarToday,
  Business,
  Analytics,
  Assessment,
  Speed,
  Psychology,
  SentimentSatisfied
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalCustomers: 0,
      totalAppointments: 0,
      totalRevenue: 0,
      averageRating: 0
    },
    recentAppointments: [],
    recentCustomers: [],
    notifications: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, loading: true, error: null }));
      
      // Fetch dashboard statistics
      const response = await api.get('/dashboard/stats');
      
      setDashboardData(prev => ({
        ...prev,
        stats: response.data.stats || prev.stats,
        recentAppointments: response.data.recentAppointments || [],
        recentCustomers: response.data.recentCustomers || [],
        notifications: response.data.notifications || [],
        loading: false
      }));
    } catch (error) {
      console.error('Dashboard verisi yüklenirken hata:', error);
      setDashboardData(prev => ({
        ...prev,
        loading: false,
        error: 'Dashboard verisi yüklenemedi'
      }));
    }
  };

  const StatCard = ({ title, value, icon, trend, color = 'primary' }) => (
    <Card elevation={2} sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="h2" fontWeight="bold">
              {value}
            </Typography>
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                {trend > 0 ? (
                  <TrendingUp color="success" fontSize="small" />
                ) : (
                  <TrendingDown color="error" fontSize="small" />
                )}
                <Typography
                  variant="body2"
                  color={trend > 0 ? 'success.main' : 'error.main'}
                  ml={0.5}
                >
                  {Math.abs(trend)}%
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const QuickAccessCard = ({ title, description, icon, color, onClick }) => (
    <Card 
      elevation={2} 
      sx={{ 
        height: '100%', 
        cursor: 'pointer',
        transition: 'transform 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}
      onClick={onClick}
    >
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        <Avatar sx={{ bgcolor: `${color}.main`, width: 64, height: 64, mx: 'auto', mb: 2 }}>
          {icon}
        </Avatar>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  if (dashboardData.loading) {
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          Dashboard Yükleniyor...
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Hoş Geldiniz, {user?.name || 'Kullanıcı'}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          İşletmenizin genel durumunu buradan takip edebilirsiniz.
        </Typography>
      </Box>

      {dashboardData.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {dashboardData.error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Müşteri"
            value={dashboardData.stats.totalCustomers}
            icon={<People />}
            trend={12}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Randevu"
            value={dashboardData.stats.totalAppointments}
            icon={<Schedule />}
            trend={8}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Gelir"
            value={`₺${dashboardData.stats.totalRevenue.toLocaleString()}`}
            icon={<AttachMoney />}
            trend={15}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Ortalama Puan"
            value={dashboardData.stats.averageRating.toFixed(1)}
            icon={<Star />}
            trend={5}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Quick Access */}
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Hızlı Erişim
      </Typography>
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="CRM"
            description="Müşteri ilişkileri yönetimi"
            icon={<People />}
            color="primary"
            onClick={() => window.location.href = '/crm'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="Yetenek Yönetimi"
            description="İnsan kaynakları ve performans"
            icon={<Psychology />}
            color="secondary"
            onClick={() => window.location.href = '/talent'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="Operasyonel Mükemmellik"
            description="Süreç optimizasyonu"
            icon={<Speed />}
            color="success"
            onClick={() => window.location.href = '/operations'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="İş Zekası"
            description="Analitik ve raporlama"
            icon={<Analytics />}
            color="info"
            onClick={() => window.location.href = '/intelligence'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="Müşteri Deneyimi"
            description="Deneyim yönetimi"
            icon={<SentimentSatisfied />}
            color="warning"
            onClick={() => window.location.href = '/experience'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <QuickAccessCard
            title="Randevular"
            description="Randevu yönetimi"
            icon={<CalendarToday />}
            color="error"
            onClick={() => window.location.href = '/appointments'}
          />
        </Grid>
      </Grid>

      {/* Recent Activities */}
      <Grid container spacing={3}>
        {/* Recent Appointments */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Son Randevular
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {dashboardData.recentAppointments.length > 0 ? (
                <List>
                  {dashboardData.recentAppointments.slice(0, 5).map((appointment, index) => (
                    <ListItem key={index} divider={index < 4}>
                      <ListItemAvatar>
                        <Avatar>
                          <Schedule />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={appointment.customerName || 'Müşteri'}
                        secondary={`${appointment.service || 'Hizmet'} - ${appointment.date || 'Tarih'}`}
                      />
                      <Chip
                        label={appointment.status || 'Bekliyor'}
                        size="small"
                        color={appointment.status === 'completed' ? 'success' : 'default'}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="textSecondary" textAlign="center" py={2}>
                  Henüz randevu bulunmuyor
                </Typography>
              )}
              <Button fullWidth variant="outlined" sx={{ mt: 2 }}>
                Tüm Randevuları Görüntüle
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Customers */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Yeni Müşteriler
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {dashboardData.recentCustomers.length > 0 ? (
                <List>
                  {dashboardData.recentCustomers.slice(0, 5).map((customer, index) => (
                    <ListItem key={index} divider={index < 4}>
                      <ListItemAvatar>
                        <Avatar>
                          {customer.name ? customer.name.charAt(0) : 'M'}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={customer.name || 'Müşteri'}
                        secondary={customer.email || 'E-posta'}
                      />
                      <Typography variant="caption" color="textSecondary">
                        {customer.joinDate || 'Bugün'}
                      </Typography>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="textSecondary" textAlign="center" py={2}>
                  Henüz müşteri bulunmuyor
                </Typography>
              )}
              <Button fullWidth variant="outlined" sx={{ mt: 2 }}>
                Tüm Müşterileri Görüntüle
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;