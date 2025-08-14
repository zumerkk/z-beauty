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
  Rating,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Person as PersonIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Feedback as FeedbackIcon,
  TouchApp as TouchIcon,
  SentimentSatisfied as SatisfiedIcon,
  SentimentDissatisfied as DissatisfiedIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Web as WebIcon,
  Store as StoreIcon,
  Chat as ChatIcon,
  Support as SupportIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Analytics as AnalyticsIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const CustomerExperience = () => {
  const { user } = useAuth();
  const [experiences, setExperiences] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('view');
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    customer_id: '',
    stage: '',
    status: '',
    search: ''
  });
  const [analytics, setAnalytics] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [satisfactionTrends, setSatisfactionTrends] = useState(null);
  const [touchpointPerformance, setTouchpointPerformance] = useState(null);
  const [npsAnalysis, setNpsAnalysis] = useState(null);

  useEffect(() => {
    fetchExperiences();
    fetchDashboardData();
    fetchSatisfactionTrends();
    fetchTouchpointPerformance();
    fetchNpsAnalysis();
  }, [filters]);

  const fetchExperiences = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await api.get(`/experience?${params}`);
      setExperiences(response.data.data);
    } catch (error) {
      setError('Müşteri deneyimi verileri yüklenirken hata oluştu');
      console.error('Error fetching experiences:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/experience/analytics/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchSatisfactionTrends = async () => {
    try {
      const response = await api.get('/experience/analytics/satisfaction-trends');
      setSatisfactionTrends(response.data.data);
    } catch (error) {
      console.error('Error fetching satisfaction trends:', error);
    }
  };

  const fetchTouchpointPerformance = async () => {
    try {
      const response = await api.get('/experience/analytics/touchpoint-performance');
      setTouchpointPerformance(response.data.data);
    } catch (error) {
      console.error('Error fetching touchpoint performance:', error);
    }
  };

  const fetchNpsAnalysis = async () => {
    try {
      const response = await api.get('/experience/analytics/nps-analysis');
      setNpsAnalysis(response.data.data);
    } catch (error) {
      console.error('Error fetching NPS analysis:', error);
    }
  };

  const handleViewExperience = async (experienceId) => {
    try {
      const response = await api.get(`/experience/${experienceId}`);
      setSelectedExperience(response.data.data);
      setDialogType('view');
      setOpenDialog(true);
    } catch (error) {
      setError('Deneyim detayları yüklenirken hata oluştu');
    }
  };

  const handleUpdateMetrics = async (experienceId) => {
    try {
      await api.post(`/experience/${experienceId}/update-metrics`);
      setSuccess('Metrikler başarıyla güncellendi');
      fetchExperiences();
    } catch (error) {
      setError('Metrikler güncellenirken hata oluştu');
    }
  };

  const getSatisfactionColor = (score) => {
    if (score >= 4) return 'success';
    if (score >= 3) return 'warning';
    return 'error';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'primary';
      case 'at_risk': return 'error';
      default: return 'default';
    }
  };

  const getTouchpointIcon = (type) => {
    switch (type) {
      case 'phone': return <PhoneIcon />;
      case 'email': return <EmailIcon />;
      case 'website': return <WebIcon />;
      case 'store': return <StoreIcon />;
      case 'chat': return <ChatIcon />;
      case 'support': return <SupportIcon />;
      default: return <TouchIcon />;
    }
  };

  const ExperienceCard = ({ experience }) => (
    <Card sx={{ mb: 2, '&:hover': { boxShadow: 3 } }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <Box display="flex" alignItems="center" gap={1}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {experience.customer_info?.name || 'Müşteri'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {experience.customer_info?.email}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {experience.journey?.stage}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Memnuniyet</Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <Rating 
                  value={experience.metrics?.satisfaction_score || 0} 
                  readOnly 
                  size="small"
                />
                <Typography variant="body2">
                  {experience.metrics?.satisfaction_score || 0}/5
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">NPS</Typography>
              <Typography variant="h6" color={experience.metrics?.nps_score >= 0 ? 'success.main' : 'error.main'}>
                {experience.metrics?.nps_score || 0}
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Durum</Typography>
              <Chip 
                label={experience.journey?.status || 'Aktif'} 
                size="small"
                color={getStatusColor(experience.journey?.status)}
              />
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Temas Noktaları</Typography>
            <Typography variant="h6" color="primary">
              {experience.touchpoints?.length || 0}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={1}>
            <IconButton onClick={() => handleViewExperience(experience._id)} color="primary">
              <ViewIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const ExperienceDetailDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedExperience?.customer_info?.name} - Müşteri Deneyimi
          </Typography>
          <Box>
            <Chip 
              label={selectedExperience?.journey?.stage} 
              sx={{ mr: 1 }}
            />
            <Button 
              variant="outlined" 
              size="small" 
              onClick={() => handleUpdateMetrics(selectedExperience?._id)}
            >
              Metrikleri Güncelle
            </Button>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Genel Bilgiler" />
          <Tab label="Müşteri Yolculuğu" />
          <Tab label="Temas Noktaları" />
          <Tab label="Geri Bildirimler" />
          <Tab label="Metrikler" />
          <Tab label="Uyarılar" />
        </Tabs>
        
        {tabValue === 0 && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Müşteri Bilgileri</Typography>
                    <List>
                      <ListItem>
                        <ListItemText 
                          primary="Ad Soyad" 
                          secondary={selectedExperience?.customer_info?.name}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="E-posta" 
                          secondary={selectedExperience?.customer_info?.email}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Telefon" 
                          secondary={selectedExperience?.customer_info?.phone}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Segment" 
                          secondary={selectedExperience?.customer_info?.segment}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Müşteri Değeri" 
                          secondary={`₺${selectedExperience?.customer_info?.lifetime_value?.toLocaleString() || '0'}`}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Deneyim Metrikleri</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="primary">
                            {selectedExperience?.metrics?.satisfaction_score || 0}
                          </Typography>
                          <Typography variant="body2">Memnuniyet Skoru</Typography>
                          <Rating 
                            value={selectedExperience?.metrics?.satisfaction_score || 0} 
                            readOnly 
                            size="small"
                          />
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color={selectedExperience?.metrics?.nps_score >= 0 ? 'success.main' : 'error.main'}>
                            {selectedExperience?.metrics?.nps_score || 0}
                          </Typography>
                          <Typography variant="body2">NPS Skoru</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="secondary">
                            {selectedExperience?.metrics?.effort_score || 0}
                          </Typography>
                          <Typography variant="body2">Çaba Skoru</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="warning.main">
                            {selectedExperience?.metrics?.resolution_time || 0}h
                          </Typography>
                          <Typography variant="body2">Çözüm Süresi</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {tabValue === 1 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Müşteri Yolculuğu</Typography>
            
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Mevcut Aşama</Typography>
                    <Typography variant="h6">{selectedExperience?.journey?.stage}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Durum</Typography>
                    <Chip 
                      label={selectedExperience?.journey?.status} 
                      color={getStatusColor(selectedExperience?.journey?.status)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body2" color="text.secondary">Başlangıç Tarihi</Typography>
                    <Typography variant="body2">
                      {selectedExperience?.journey?.start_date ? 
                        new Date(selectedExperience.journey.start_date).toLocaleDateString('tr-TR') : 
                        'Bilinmiyor'
                      }
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            
            {selectedExperience?.journey?.milestones && (
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Kilometre Taşları</Typography>
                  {selectedExperience.journey.milestones.map((milestone, index) => (
                    <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={3}>
                          <Typography variant="subtitle2">{milestone.name}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Typography variant="body2" color="text.secondary">
                            {milestone.date ? new Date(milestone.date).toLocaleDateString('tr-TR') : 'Beklemede'}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Chip 
                            label={milestone.status} 
                            size="small" 
                            color={milestone.status === 'completed' ? 'success' : milestone.status === 'in_progress' ? 'warning' : 'default'}
                          />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Typography variant="body2">
                            {milestone.description}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            )}
          </Box>
        )}
        
        {tabValue === 2 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Temas Noktaları</Typography>
            <Grid container spacing={2}>
              {selectedExperience?.touchpoints?.map((touchpoint, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={1} mb={2}>
                        {getTouchpointIcon(touchpoint.type)}
                        <Typography variant="subtitle1">{touchpoint.name}</Typography>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {touchpoint.description}
                      </Typography>
                      
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Kanal</Typography>
                          <Typography variant="body2">{touchpoint.channel}</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">Durum</Typography>
                          <Chip 
                            label={touchpoint.status} 
                            size="small" 
                            color={touchpoint.status === 'completed' ? 'success' : 'warning'}
                          />
                        </Grid>
                      </Grid>
                      
                      {touchpoint.satisfaction_score && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">Memnuniyet</Typography>
                          <Rating 
                            value={touchpoint.satisfaction_score} 
                            readOnly 
                            size="small"
                          />
                        </Box>
                      )}
                      
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        {touchpoint.date ? new Date(touchpoint.date).toLocaleDateString('tr-TR') : 'Tarih belirtilmemiş'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
        
        {tabValue === 3 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Geri Bildirimler</Typography>
            {selectedExperience?.feedback?.map((feedback, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={8}>
                      <Typography variant="subtitle1" gutterBottom>
                        {feedback.title || 'Geri Bildirim'}
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {feedback.content}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Tür</Typography>
                        <Chip 
                          label={feedback.type} 
                          size="small" 
                          color={feedback.type === 'complaint' ? 'error' : feedback.type === 'compliment' ? 'success' : 'default'}
                        />
                      </Box>
                      
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2" color="text.secondary">Kanal</Typography>
                        <Typography variant="body2">{feedback.channel}</Typography>
                      </Box>
                      
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2" color="text.secondary">Tarih</Typography>
                        <Typography variant="body2">
                          {new Date(feedback.date).toLocaleDateString('tr-TR')}
                        </Typography>
                      </Box>
                      
                      {feedback.rating && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">Değerlendirme</Typography>
                          <Rating value={feedback.rating} readOnly size="small" />
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                  
                  {feedback.response && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>Yanıt</Typography>
                      <Typography variant="body2">{feedback.response.content}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {feedback.response.responder} - {new Date(feedback.response.date).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 4 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Detaylı Metrikler</Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>Memnuniyet Metrikleri</Typography>
                    <List>
                      <ListItem>
                        <ListItemText 
                          primary="Genel Memnuniyet" 
                          secondary={`${selectedExperience?.metrics?.satisfaction_score || 0}/5`}
                        />
                        <Rating 
                          value={selectedExperience?.metrics?.satisfaction_score || 0} 
                          readOnly 
                          size="small"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="NPS Skoru" 
                          secondary={selectedExperience?.metrics?.nps_score || 0}
                        />
                        {selectedExperience?.metrics?.nps_score >= 0 ? 
                          <ThumbUpIcon color="success" /> : 
                          <ThumbDownIcon color="error" />
                        }
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Müşteri Çaba Skoru" 
                          secondary={`${selectedExperience?.metrics?.effort_score || 0}/10`}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>Operasyonel Metrikler</Typography>
                    <List>
                      <ListItem>
                        <ListItemText 
                          primary="İlk Çağrı Çözümü" 
                          secondary={selectedExperience?.metrics?.first_call_resolution ? 'Evet' : 'Hayır'}
                        />
                        {selectedExperience?.metrics?.first_call_resolution ? 
                          <CheckCircleIcon color="success" /> : 
                          <WarningIcon color="warning" />
                        }
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Çözüm Süresi" 
                          secondary={`${selectedExperience?.metrics?.resolution_time || 0} saat`}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Yanıt Süresi" 
                          secondary={`${selectedExperience?.metrics?.response_time || 0} dakika`}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {tabValue === 5 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Uyarılar ve Bildirimler</Typography>
            {selectedExperience?.alerts?.map((alert, index) => (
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
                      <Typography variant="body2" color="text.secondary">Tür</Typography>
                      <Chip 
                        label={alert.type} 
                        size="small" 
                        color={alert.type === 'risk' ? 'error' : alert.type === 'opportunity' ? 'success' : 'warning'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Öncelik</Typography>
                      <Chip 
                        label={alert.priority} 
                        size="small" 
                        color={alert.priority === 'high' ? 'error' : alert.priority === 'medium' ? 'warning' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Tarih</Typography>
                      <Typography variant="body2">
                        {new Date(alert.created_at).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Grid>
                  </Grid>
                  
                  {alert.action_required && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>Gerekli Eylem</Typography>
                      <Typography variant="body2">{alert.action_required}</Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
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
          Müşteri Deneyimi Yönetimi
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Deneyim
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
                      {dashboardData.totalExperiences || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Deneyim
                    </Typography>
                  </Box>
                  <PersonIcon color="primary" sx={{ fontSize: 40 }} />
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
                      {dashboardData.averageSatisfaction || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ortalama Memnuniyet
                    </Typography>
                  </Box>
                  <SatisfiedIcon color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color={dashboardData.averageNPS >= 0 ? 'success.main' : 'error.main'}>
                      {dashboardData.averageNPS || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ortalama NPS
                    </Typography>
                  </Box>
                  <AnalyticsIcon color={dashboardData.averageNPS >= 0 ? 'success' : 'error'} sx={{ fontSize: 40 }} />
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
                      {dashboardData.atRiskCustomers || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Risk Altındaki
                    </Typography>
                  </Box>
                  <WarningIcon color="warning" sx={{ fontSize: 40 }} />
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
                placeholder="Müşteri adı veya e-posta"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Aşama</InputLabel>
                <Select
                  value={filters.stage}
                  onChange={(e) => setFilters({ ...filters, stage: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="awareness">Farkındalık</MenuItem>
                  <MenuItem value="consideration">Değerlendirme</MenuItem>
                  <MenuItem value="purchase">Satın Alma</MenuItem>
                  <MenuItem value="onboarding">Başlangıç</MenuItem>
                  <MenuItem value="usage">Kullanım</MenuItem>
                  <MenuItem value="support">Destek</MenuItem>
                  <MenuItem value="renewal">Yenileme</MenuItem>
                  <MenuItem value="advocacy">Savunuculuk</MenuItem>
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
                  <MenuItem value="active">Aktif</MenuItem>
                  <MenuItem value="completed">Tamamlandı</MenuItem>
                  <MenuItem value="at_risk">Risk Altında</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="Müşteri ID"
                value={filters.customer_id}
                onChange={(e) => setFilters({ ...filters, customer_id: e.target.value })}
                placeholder="Müşteri ID"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={fetchExperiences}
                disabled={loading}
              >
                Filtrele
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Experience List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Müşteri Deneyimleri ({experiences.length})
          </Typography>
          
          {loading ? (
            <LinearProgress />
          ) : (
            <Box>
              {experiences.map((experience) => (
                <ExperienceCard key={experience._id} experience={experience} />
              ))}
              
              {experiences.length === 0 && (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">
                    Müşteri deneyimi bulunamadı
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Experience Detail Dialog */}
      {selectedExperience && <ExperienceDetailDialog />}
    </Box>
  );
};

export default CustomerExperience;