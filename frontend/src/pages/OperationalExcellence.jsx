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
  Settings as SettingsIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  Eco as EcoIcon,
  Innovation as InnovationIcon,
  Group as GroupIcon,
  ExpandMore as ExpandMoreIcon,
  Business as BusinessIcon,
  Analytics as AnalyticsIcon,
  Assignment as ProcessIcon,
  Flag as GoalIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const OperationalExcellence = () => {
  const { user } = useAuth();
  const [operations, setOperations] = useState([]);
  const [selectedOperation, setSelectedOperation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('view');
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    owner: '',
    category: '',
    status: '',
    search: ''
  });
  const [analytics, setAnalytics] = useState(null);
  const [performanceSummary, setPerformanceSummary] = useState(null);
  const [improvementOpportunities, setImprovementOpportunities] = useState([]);
  const [riskAssessment, setRiskAssessment] = useState(null);

  useEffect(() => {
    fetchOperations();
    fetchAnalytics();
    fetchPerformanceSummary();
    fetchImprovementOpportunities();
    fetchRiskAssessment();
  }, [filters]);

  const fetchOperations = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await api.get(`/operations?${params}`);
      setOperations(response.data.data);
    } catch (error) {
      setError('Operasyon verileri yüklenirken hata oluştu');
      console.error('Error fetching operations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/operations/analytics/dashboard');
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchPerformanceSummary = async () => {
    try {
      const response = await api.get('/operations/analytics/performance-summary');
      setPerformanceSummary(response.data.data);
    } catch (error) {
      console.error('Error fetching performance summary:', error);
    }
  };

  const fetchImprovementOpportunities = async () => {
    try {
      const response = await api.get('/operations/analytics/improvement-opportunities');
      setImprovementOpportunities(response.data.data);
    } catch (error) {
      console.error('Error fetching improvement opportunities:', error);
    }
  };

  const fetchRiskAssessment = async () => {
    try {
      const response = await api.get('/operations/analytics/risk-assessment');
      setRiskAssessment(response.data.data);
    } catch (error) {
      console.error('Error fetching risk assessment:', error);
    }
  };

  const handleViewOperation = async (operationId) => {
    try {
      const response = await api.get(`/operations/${operationId}`);
      setSelectedOperation(response.data.data);
      setDialogType('view');
      setOpenDialog(true);
    } catch (error) {
      setError('Operasyon detayları yüklenirken hata oluştu');
    }
  };

  const handleAddProcess = async (operationId, processData) => {
    try {
      await api.post(`/operations/${operationId}/processes`, processData);
      setSuccess('Süreç başarıyla eklendi');
      fetchOperations();
    } catch (error) {
      setError('Süreç eklenirken hata oluştu');
    }
  };

  const handleAddImprovement = async (operationId, improvementData) => {
    try {
      await api.post(`/operations/${operationId}/improvements`, improvementData);
      setSuccess('İyileştirme girişimi başarıyla eklendi');
      fetchOperations();
    } catch (error) {
      setError('İyileştirme girişimi eklenirken hata oluştu');
    }
  };

  const handleAddRisk = async (operationId, riskData) => {
    try {
      await api.post(`/operations/${operationId}/risks`, riskData);
      setSuccess('Risk başarıyla eklendi');
      fetchOperations();
    } catch (error) {
      setError('Risk eklenirken hata oluştu');
    }
  };

  const handleCalculateMetrics = async (operationId) => {
    try {
      await api.post(`/operations/${operationId}/calculate-metrics`);
      setSuccess('Metrikler hesaplandı');
      fetchOperations();
    } catch (error) {
      setError('Metrikler hesaplanırken hata oluştu');
    }
  };

  const getExcellenceScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getMaturityColor = (level) => {
    switch (level) {
      case 'optimized': return 'success';
      case 'managed': return 'info';
      case 'defined': return 'warning';
      case 'repeatable': return 'secondary';
      case 'initial': return 'error';
      default: return 'default';
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'critical': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const OperationCard = ({ operation }) => (
    <Card sx={{ mb: 2, '&:hover': { boxShadow: 3 } }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <Box display="flex" alignItems="center" gap={1}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <BusinessIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {operation.identification?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {operation.classification?.category}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {operation.identification?.owner}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Mükemmellik Skoru</Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress 
                  variant="determinate" 
                  value={operation.overallExcellenceScore || 0}
                  color={getExcellenceScoreColor(operation.overallExcellenceScore || 0)}
                  size={30}
                />
                <Typography variant="body2">
                  {operation.overallExcellenceScore || 0}%
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Olgunluk Seviyesi</Typography>
              <Chip 
                label={operation.maturityAssessment || 'Belirlenmemiş'} 
                size="small"
                color={getMaturityColor(operation.maturityAssessment)}
              />
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Aktif Süreçler</Typography>
            <Typography variant="h6" color="primary">
              {operation.process_management?.current_state?.processes?.length || 0}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">İyileştirmeler</Typography>
            <Typography variant="h6" color="secondary">
              {operation.process_management?.improvement_initiatives?.length || 0}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={1}>
            <IconButton onClick={() => handleViewOperation(operation._id)} color="primary">
              <ViewIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const OperationDetailDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedOperation?.identification?.name}
          </Typography>
          <Box>
            <Chip 
              label={selectedOperation?.classification?.category} 
              sx={{ mr: 1 }}
            />
            <Button 
              variant="outlined" 
              size="small" 
              onClick={() => handleCalculateMetrics(selectedOperation?._id)}
            >
              Metrikleri Hesapla
            </Button>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Genel Bilgiler" />
          <Tab label="Süreçler" />
          <Tab label="Performans" />
          <Tab label="Kalite" />
          <Tab label="Riskler" />
          <Tab label="İyileştirmeler" />
        </Tabs>
        
        {tabValue === 0 && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Operasyon Bilgileri</Typography>
                    <List>
                      <ListItem>
                        <ListItemText 
                          primary="Açıklama" 
                          secondary={selectedOperation?.identification?.description}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Sahip" 
                          secondary={selectedOperation?.identification?.owner}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Kategori" 
                          secondary={selectedOperation?.classification?.category}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemText 
                          primary="Kapsam" 
                          secondary={selectedOperation?.classification?.scope}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Performans Metrikleri</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="primary">
                            {selectedOperation?.overallExcellenceScore || 0}%
                          </Typography>
                          <Typography variant="body2">Mükemmellik Skoru</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="secondary">
                            {selectedOperation?.maturityAssessment || 'N/A'}
                          </Typography>
                          <Typography variant="body2">Olgunluk Seviyesi</Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
            
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box textAlign="center">
                      <Typography variant="h4" color="success.main">
                        {selectedOperation?.process_management?.current_state?.processes?.length || 0}
                      </Typography>
                      <Typography variant="body2">Aktif Süreçler</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box textAlign="center">
                      <Typography variant="h4" color="warning.main">
                        {selectedOperation?.process_management?.improvement_initiatives?.length || 0}
                      </Typography>
                      <Typography variant="body2">İyileştirme Girişimleri</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box textAlign="center">
                      <Typography variant="h4" color="error.main">
                        {selectedOperation?.risk_management?.operational_risks?.length || 0}
                      </Typography>
                      <Typography variant="body2">Operasyonel Riskler</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {tabValue === 1 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Süreçler</Typography>
            {selectedOperation?.process_management?.current_state?.processes?.map((process, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body1" gutterBottom>{process.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {process.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Sahip</Typography>
                      <Typography variant="body2">{process.owner}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Durum</Typography>
                      <Chip 
                        label={process.status} 
                        size="small" 
                        color={process.status === 'active' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Verimlilik</Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={process.efficiency_score || 0}
                        sx={{ mt: 0.5 }}
                      />
                      <Typography variant="caption">{process.efficiency_score || 0}%</Typography>
                    </Grid>
                  </Grid>
                  
                  {process.steps && process.steps.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Süreç Adımları</Typography>
                      <Grid container spacing={1}>
                        {process.steps.map((step, stepIndex) => (
                          <Grid item key={stepIndex}>
                            <Chip 
                              label={`${stepIndex + 1}. ${step.name}`} 
                              size="small" 
                              variant="outlined"
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 2 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Performans KPI'ları</Typography>
            <Grid container spacing={2}>
              {selectedOperation?.performance_management?.kpis?.map((kpi, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom>{kpi.name}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {kpi.description}
                      </Typography>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="h6" color="primary">
                          {kpi.current_value} {kpi.unit}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Hedef: {kpi.target_value}
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={(kpi.current_value / kpi.target_value) * 100}
                        sx={{ mt: 1 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Son güncelleme: {new Date(kpi.last_updated).toLocaleDateString('tr-TR')}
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
            <Typography variant="h6" gutterBottom>Kalite Yönetimi</Typography>
            
            {selectedOperation?.quality_management?.standards && (
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Kalite Standartları</Typography>
                  <Grid container spacing={1}>
                    {selectedOperation.quality_management.standards.map((standard, index) => (
                      <Grid item key={index}>
                        <Chip 
                          label={standard.name} 
                          size="small" 
                          color={standard.compliance_status === 'compliant' ? 'success' : 'warning'}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            )}
            
            {selectedOperation?.quality_management?.control_measures && (
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>Kalite Kontrol Önlemleri</Typography>
                  {selectedOperation.quality_management.control_measures.map((measure, index) => (
                    <Box key={index} sx={{ mb: 2 }}>
                      <Typography variant="body1">{measure.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {measure.description}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} sx={{ mt: 1 }}>
                        <Typography variant="caption">Etkinlik:</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={measure.effectiveness || 0}
                          sx={{ flexGrow: 1 }}
                        />
                        <Typography variant="caption">{measure.effectiveness || 0}%</Typography>
                      </Box>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            )}
          </Box>
        )}
        
        {tabValue === 4 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Risk Yönetimi</Typography>
            {selectedOperation?.risk_management?.operational_risks?.map((risk, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body1" gutterBottom>{risk.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {risk.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Kategori</Typography>
                      <Typography variant="body2">{risk.category}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Seviye</Typography>
                      <Chip 
                        label={risk.level} 
                        size="small" 
                        color={getRiskLevelColor(risk.level)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Olasılık</Typography>
                      <Typography variant="body2">{risk.probability}%</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Etki</Typography>
                      <Typography variant="body2">{risk.impact}</Typography>
                    </Grid>
                  </Grid>
                  
                  {risk.mitigation_strategies && risk.mitigation_strategies.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Risk Azaltma Stratejileri</Typography>
                      {risk.mitigation_strategies.map((strategy, strategyIndex) => (
                        <Chip 
                          key={strategyIndex}
                          label={strategy.action} 
                          size="small" 
                          variant="outlined"
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 5 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>İyileştirme Girişimleri</Typography>
            {selectedOperation?.process_management?.improvement_initiatives?.map((initiative, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body1" gutterBottom>{initiative.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {initiative.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Durum</Typography>
                      <Chip 
                        label={initiative.status} 
                        size="small" 
                        color={initiative.status === 'completed' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">İlerleme</Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={initiative.progress || 0}
                        sx={{ mt: 0.5 }}
                      />
                      <Typography variant="caption">{initiative.progress || 0}%</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Beklenen Fayda</Typography>
                      <Typography variant="body2">{initiative.expected_benefit}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">Hedef Tarih</Typography>
                      <Typography variant="body2">
                        {new Date(initiative.target_date).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Grid>
                  </Grid>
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
          Operasyonel Mükemmellik
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Operasyon
        </Button>
      </Box>
      
      {/* Analytics Cards */}
      {analytics && (
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h4" color="primary">
                      {analytics.totalOperations || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Operasyon
                    </Typography>
                  </Box>
                  <BusinessIcon color="primary" sx={{ fontSize: 40 }} />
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
                      {analytics.activeProcesses || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Aktif Süreçler
                    </Typography>
                  </Box>
                  <ProcessIcon color="secondary" sx={{ fontSize: 40 }} />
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
                      {improvementOpportunities.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      İyileştirme Fırsatı
                    </Typography>
                  </Box>
                  <TrendingUpIcon color="warning" sx={{ fontSize: 40 }} />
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
                      {analytics.averageExcellenceScore || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ortalama Mükemmellik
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
                placeholder="Operasyon adı veya açıklama"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Kategori</InputLabel>
                <Select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="production">Üretim</MenuItem>
                  <MenuItem value="service">Hizmet</MenuItem>
                  <MenuItem value="support">Destek</MenuItem>
                  <MenuItem value="management">Yönetim</MenuItem>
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
                  <MenuItem value="inactive">Pasif</MenuItem>
                  <MenuItem value="under_review">İnceleme Altında</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="Sahip"
                value={filters.owner}
                onChange={(e) => setFilters({ ...filters, owner: e.target.value })}
                placeholder="Operasyon sahibi"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={fetchOperations}
                disabled={loading}
              >
                Filtrele
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Operation List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Operasyon Listesi ({operations.length})
          </Typography>
          
          {loading ? (
            <LinearProgress />
          ) : (
            <Box>
              {operations.map((operation) => (
                <OperationCard key={operation._id} operation={operation} />
              ))}
              
              {operations.length === 0 && (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">
                    Operasyon bulunamadı
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Operation Detail Dialog */}
      {selectedOperation && <OperationDetailDialog />}
    </Box>
  );
};

export default OperationalExcellence;