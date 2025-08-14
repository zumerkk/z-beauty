import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Tabs,
  Tab,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  Refresh as RefreshIcon,
  Share as ShareIcon,
  Publish as PublishIcon,
  BarChart as ChartIcon,
  PieChart as PieChartIcon,
  ShowChart as LineChartIcon,
  TableChart as TableChartIcon,
  ExpandMore as ExpandMoreIcon,
  Business as BusinessIcon,
  Dashboard as DashboardIcon,
  Report as ReportIcon,
  DataUsage as DataIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const BusinessIntelligence = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('view');
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    owner: '',
    type: '',
    category: '',
    status: '',
    search: ''
  });
  const [analytics, setAnalytics] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  const [dataQuality, setDataQuality] = useState(null);

  useEffect(() => {
    fetchReports();
    fetchAnalytics();
    fetchDashboardData();
    fetchPerformanceMetrics();
    fetchDataQuality();
  }, [filters]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await api.get(`/intelligence?${params}`);
      setReports(response.data.data);
    } catch (error) {
      setError('Rapor verileri yüklenirken hata oluştu');
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/intelligence/analytics/executive-summaries');
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/intelligence/analytics/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchPerformanceMetrics = async () => {
    try {
      const response = await api.get('/intelligence/analytics/performance-metrics');
      setPerformanceMetrics(response.data.data);
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
    }
  };

  const fetchDataQuality = async () => {
    try {
      const response = await api.get('/intelligence/analytics/data-quality');
      setDataQuality(response.data.data);
    } catch (error) {
      console.error('Error fetching data quality:', error);
    }
  };

  const handleViewReport = async (reportId) => {
    try {
      const response = await api.get(`/intelligence/${reportId}`);
      setSelectedReport(response.data.data);
      setDialogType('view');
      setOpenDialog(true);
    } catch (error) {
      setError('Rapor detayları yüklenirken hata oluştu');
    }
  };

  const handleGenerateInsights = async (reportId) => {
    try {
      await api.post(`/intelligence/${reportId}/generate-insights`);
      setSuccess('İçgörüler başarıyla oluşturuldu');
      fetchReports();
    } catch (error) {
      setError('İçgörüler oluşturulurken hata oluştu');
    }
  };

  const handleCalculateRefresh = async (reportId) => {
    try {
      await api.post(`/intelligence/${reportId}/calculate-refresh`);
      setSuccess('Yenileme zamanı hesaplandı');
      fetchReports();
    } catch (error) {
      setError('Yenileme zamanı hesaplanırken hata oluştu');
    }
  };

  const handlePublishReport = async (reportId) => {
    try {
      await api.post(`/intelligence/${reportId}/publish`);
      setSuccess('Rapor başarıyla yayınlandı');
      fetchReports();
    } catch (error) {
      setError('Rapor yayınlanırken hata oluştu');
    }
  };

  const getHealthScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'warning';
      case 'archived': return 'error';
      default: return 'default';
    }
  };

  const getVisualizationIcon = (type) => {
    switch (type) {
      case 'bar_chart': return <ChartIcon />;
      case 'pie_chart': return <PieChartIcon />;
      case 'line_chart': return <LineChartIcon />;
      case 'table': return <TableChartIcon />;
      default: return <AnalyticsIcon />;
    }
  };

  const ReportCard = ({ report }) => (
    <Card sx={{ mb: 2, '&:hover': { boxShadow: 3 } }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <Box display="flex" alignItems="center" gap={1}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <ReportIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {report.identification?.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {report.classification?.type} - {report.classification?.category}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {report.identification?.owner}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Sağlık Skoru</Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress 
                  variant="determinate" 
                  value={report.data_quality?.health_score || 0}
                  color={getHealthScoreColor(report.data_quality?.health_score || 0)}
                  size={30}
                />
                <Typography variant="body2">
                  {report.data_quality?.health_score || 0}%
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Durum</Typography>
              <Chip 
                label={report.lifecycle?.status || 'Taslak'} 
                size="small"
                color={getStatusColor(report.lifecycle?.status)}
              />
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Son Güncelleme</Typography>
            <Typography variant="body2">
              {report.metadata?.last_updated ? 
                new Date(report.metadata?.last_updated).toLocaleDateString('tr-TR') : 
                'Bilinmiyor'
              }
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Görselleştirmeler</Typography>
            <Typography variant="h6" color="primary">
              {report.visualizations?.length || 0}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={1}>
            <IconButton onClick={() => handleViewReport(report._id)} color="primary">
              <ViewIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const ReportDetailDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedReport?.identification?.title}
          </Typography>
          <Box>
            <Chip 
              label={selectedReport?.classification?.type} 
              sx={{ mr: 1 }}
            />
            <Button 
              variant="outlined" 
              size="small" 
              onClick={() => handleGenerateInsights(selectedReport?._id)}
              sx={{ mr: 1 }}
            >
              İçgörü Oluştur
            </Button>
            <Button 
              variant="contained" 
              size="small" 
              onClick={() => handlePublishReport(selectedReport?._id)}
            >
              Yayınla
            </Button>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Genel Bilgiler" />
          <Tab label="Veri Analizi" />
          <Tab label="Görselleştirmeler" />
          <Tab label="İçgörüler" />
          <Tab label="Uyarılar" />
          <Tab label="Paylaşım" />
        </Tabs>
        
        {tabValue === 0 && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Rapor Bilgileri</Typography>
                    <List>
                      <ListItem>
                        <ListItemText 
                          primary="Açıklama" 
                          secondary={selectedReport?.identification?.description}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Sahip" 
                          secondary={selectedReport?.identification?.owner}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Kategori" 
                          secondary={selectedReport?.classification?.category}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Zaman Kapsamı" 
                          secondary={`${selectedReport?.time_scope?.start_date ? new Date(selectedReport.time_scope.start_date).toLocaleDateString('tr-TR') : ''} - ${selectedReport?.time_scope?.end_date ? new Date(selectedReport.time_scope.end_date).toLocaleDateString('tr-TR') : ''}`}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Veri Kalitesi</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="primary">
                            {selectedReport?.data_quality?.health_score || 0}%
                          </Typography>
                          <Typography variant="body2">Sağlık Skoru</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="secondary">
                            {selectedReport?.data_quality?.accuracy || 0}%
                          </Typography>
                          <Typography variant="body2">Doğruluk</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="success.main">
                            {selectedReport?.data_quality?.completeness || 0}%
                          </Typography>
                          <Typography variant="body2">Tamlık</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="warning.main">
                            {selectedReport?.data_quality?.timeliness || 0}%
                          </Typography>
                          <Typography variant="body2">Güncellik</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
            
            {selectedReport?.executive_summary && (
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Yönetici Özeti</Typography>
                  <Typography variant="body1" paragraph>
                    {selectedReport.executive_summary.overview}
                  </Typography>
                  
                  {selectedReport.executive_summary.key_findings && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Ana Bulgular</Typography>
                      {selectedReport.executive_summary.key_findings.map((finding, index) => (
                        <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                          • {finding}
                        </Typography>
                      ))}
                    </Box>
                  )}
                  
                  {selectedReport.executive_summary.recommendations && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Öneriler</Typography>
                      {selectedReport.executive_summary.recommendations.map((recommendation, index) => (
                        <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                          • {recommendation}
                        </Typography>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Box>
        )}
        
        {tabValue === 1 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Veri Analizi</Typography>
            
            {selectedReport?.financial_intelligence && (
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Finansal Analiz</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="primary">
                          ₺{selectedReport.financial_intelligence.revenue?.total?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="body2">Toplam Gelir</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="secondary">
                          ₺{selectedReport.financial_intelligence.costs?.total?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="body2">Toplam Maliyet</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="success.main">
                          ₺{selectedReport.financial_intelligence.profit?.net?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="body2">Net Kar</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="warning.main">
                          {selectedReport.financial_intelligence.profit?.margin || 0}%
                        </Typography>
                        <Typography variant="body2">Kar Marjı</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
            
            {selectedReport?.customer_intelligence && (
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Müşteri Analizi</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="primary">
                          {selectedReport.customer_intelligence.acquisition?.new_customers || 0}
                        </Typography>
                        <Typography variant="body2">Yeni Müşteriler</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="secondary">
                          {selectedReport.customer_intelligence.retention?.rate || 0}%
                        </Typography>
                        <Typography variant="body2">Müşteri Tutma</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="success.main">
                          ₺{selectedReport.customer_intelligence.lifetime_value?.average?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="body2">Ortalama LTV</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="warning.main">
                          {selectedReport.customer_intelligence.satisfaction?.nps || 0}
                        </Typography>
                        <Typography variant="body2">NPS Skoru</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
            
            {selectedReport?.operational_intelligence && (
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Operasyonel Analiz</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={4}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="primary">
                          {selectedReport.operational_intelligence.efficiency?.overall_score || 0}%
                        </Typography>
                        <Typography variant="body2">Genel Verimlilik</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="secondary">
                          {selectedReport.operational_intelligence.quality?.defect_rate || 0}%
                        </Typography>
                        <Typography variant="body2">Hata Oranı</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <Box textAlign="center">
                        <Typography variant="h5" color="success.main">
                          {selectedReport.operational_intelligence.productivity?.output_per_hour || 0}
                        </Typography>
                        <Typography variant="body2">Saatlik Çıktı</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Box>
        )}
        
        {tabValue === 2 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Görselleştirmeler</Typography>
            <Grid container spacing={2}>
              {selectedReport?.visualizations?.map((viz, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={1} mb={2}>
                        {getVisualizationIcon(viz.type)}
                        <Typography variant="subtitle1">{viz.title}</Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {viz.description}
                      </Typography>
                      <Chip 
                        label={viz.type} 
                        size="small" 
                        variant="outlined"
                      />
                      {viz.data_source && (
                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                          Veri Kaynağı: {viz.data_source}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
        
        {tabValue === 3 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Stratejik İçgörüler</Typography>
            {selectedReport?.strategic_insights?.insights?.map((insight, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>{insight.title}</Typography>
                  <Typography variant="body1" paragraph>{insight.description}</Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Kategori</Typography>
                      <Typography variant="body2">{insight.category}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Öncelik</Typography>
                      <Chip 
                        label={insight.priority} 
                        size="small" 
                        color={insight.priority === 'high' ? 'error' : insight.priority === 'medium' ? 'warning' : 'success'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Güven Skoru</Typography>
                      <Typography variant="body2">{insight.confidence_score}%</Typography>
                    </Grid>
                  </Grid>
                  
                  {insight.recommendations && insight.recommendations.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Öneriler</Typography>
                      {insight.recommendations.map((rec, recIndex) => (
                        <Typography key={recIndex} variant="body2" sx={{ mb: 1 }}>
                          • {rec}
                        </Typography>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 4 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Uyarılar</Typography>
            {selectedReport?.alerts?.map((alert, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body1" gutterBottom>{alert.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {alert.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Seviye</Typography>
                      <Chip 
                        label={alert.severity} 
                        size="small" 
                        color={alert.severity === 'critical' ? 'error' : alert.severity === 'high' ? 'warning' : 'info'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Durum</Typography>
                      <Chip 
                        label={alert.status} 
                        size="small" 
                        color={alert.status === 'resolved' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Tarih</Typography>
                      <Typography variant="body2">
                        {new Date(alert.created_at).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 5 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Paylaşım ve Erişim</Typography>
            
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>Paylaşım Ayarları</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Görünürlük</Typography>
                    <Typography variant="body1">{selectedReport?.sharing?.visibility || 'Özel'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Paylaşılan Kullanıcılar</Typography>
                    <Typography variant="body1">
                      {selectedReport?.sharing?.shared_with?.length || 0} kullanıcı
                    </Typography>
                  </Grid>
                </Grid>
                
                {selectedReport?.sharing?.shared_with && selectedReport.sharing.shared_with.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>Erişim Listesi</Typography>
                    {selectedReport.sharing.shared_with.map((share, index) => (
                      <Chip 
                        key={index}
                        label={`${share.user_id} (${share.access_level})`} 
                        size="small" 
                        sx={{ mr: 1, mb: 1 }}
                      />
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>Yaşam Döngüsü</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Durum</Typography>
                    <Chip 
                      label={selectedReport?.lifecycle?.status || 'Taslak'} 
                      color={getStatusColor(selectedReport?.lifecycle?.status)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Oluşturulma</Typography>
                    <Typography variant="body2">
                      {selectedReport?.lifecycle?.created_at ? 
                        new Date(selectedReport.lifecycle.created_at).toLocaleDateString('tr-TR') : 
                        'Bilinmiyor'
                      }
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Son Yayın</Typography>
                    <Typography variant="body2">
                      {selectedReport?.lifecycle?.published_at ? 
                        new Date(selectedReport.lifecycle.published_at).toLocaleDateString('tr-TR') : 
                        'Yayınlanmamış'
                      }
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={() => setOpenDialog(false)}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          İş Zekası ve Raporlama
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Rapor
        </Button>
      </Box>
      
      {/* Analytics Cards */}
      {dashboardData && (
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="primary">
                      {dashboardData.totalReports || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Rapor
                    </Typography>
                  </Box>
                  <ReportIcon color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="secondary">
                      {dashboardData.publishedReports || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Yayınlanan
                    </Typography>
                  </Box>
                  <PublishIcon color="secondary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="warning.main">
                      {dashboardData.dueForRefresh || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Yenilenmeli
                    </Typography>
                  </Box>
                  <RefreshIcon color="warning" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="success.main">
                      {performanceMetrics?.averageHealthScore || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ortalama Sağlık
                    </Typography>
                  </Box>
                  <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
      
      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Arama"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Rapor adı veya açıklama"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Tür</InputLabel>
                <Select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="financial">Finansal</MenuItem>
                  <MenuItem value="operational">Operasyonel</MenuItem>
                  <MenuItem value="customer">Müşteri</MenuItem>
                  <MenuItem value="strategic">Stratejik</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Kategori</InputLabel>
                <Select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="dashboard">Dashboard</MenuItem>
                  <MenuItem value="analysis">Analiz</MenuItem>
                  <MenuItem value="summary">Özet</MenuItem>
                  <MenuItem value="detailed">Detaylı</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Durum</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="draft">Taslak</MenuItem>
                  <MenuItem value="published">Yayınlanan</MenuItem>
                  <MenuItem value="archived">Arşivlenen</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={fetchReports}
                disabled={loading}
              >
                Filtrele
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Report List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Rapor Listesi ({reports.length})
          </Typography>
          
          {loading ? (
            <LinearProgress />
          ) : (
            <Box>
              {reports.map((report) => (
                <ReportCard key={report._id} report={report} />
              ))}
              
              {reports.length === 0 && (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">
                    Rapor bulunamadı
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Report Detail Dialog */}
      {selectedReport && <ReportDetailDialog />}
    </Box>
  );
};

export default BusinessIntelligence;