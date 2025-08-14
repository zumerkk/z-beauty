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
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  Star as StarIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  Group as GroupIcon,
  Psychology as PsychologyIcon,
  EmojiEvents as AwardIcon,
  ExpandMore as ExpandMoreIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const TalentManagement = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('view');
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    department: '',
    position: '',
    performance: '',
    potential: '',
    search: ''
  });
  const [analytics, setAnalytics] = useState(null);
  const [highPotentialTalent, setHighPotentialTalent] = useState([]);
  const [atRiskTalent, setAtRiskTalent] = useState([]);
  const [successionCandidates, setSuccessionCandidates] = useState([]);

  useEffect(() => {
    fetchEmployees();
    fetchAnalytics();
    fetchHighPotentialTalent();
    fetchAtRiskTalent();
    fetchSuccessionCandidates();
  }, [filters]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await api.get(`/talent?${params}`);
      setEmployees(response.data.data);
    } catch (error) {
      setError('Çalışan verileri yüklenirken hata oluştu');
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/talent/analytics/summary');
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchHighPotentialTalent = async () => {
    try {
      const response = await api.get('/talent/analytics/high-potential');
      setHighPotentialTalent(response.data.data);
    } catch (error) {
      console.error('Error fetching high-potential talent:', error);
    }
  };

  const fetchAtRiskTalent = async () => {
    try {
      const response = await api.get('/talent/analytics/at-risk');
      setAtRiskTalent(response.data.data);
    } catch (error) {
      console.error('Error fetching at-risk talent:', error);
    }
  };

  const fetchSuccessionCandidates = async () => {
    try {
      const response = await api.get('/talent/analytics/succession-candidates');
      setSuccessionCandidates(response.data.data);
    } catch (error) {
      console.error('Error fetching succession candidates:', error);
    }
  };

  const handleViewEmployee = async (employeeId) => {
    try {
      const response = await api.get(`/talent/${employeeId}`);
      setSelectedEmployee(response.data.data);
      setDialogType('view');
      setOpenDialog(true);
    } catch (error) {
      setError('Çalışan detayları yüklenirken hata oluştu');
    }
  };

  const handleAddPerformanceReview = async (employeeId, reviewData) => {
    try {
      await api.post(`/talent/${employeeId}/performance-reviews`, reviewData);
      setSuccess('Performans değerlendirmesi başarıyla eklendi');
      fetchEmployees();
    } catch (error) {
      setError('Performans değerlendirmesi eklenirken hata oluştu');
    }
  };

  const handleUpdateSkill = async (employeeId, skillData) => {
    try {
      await api.post(`/talent/${employeeId}/skills`, skillData);
      setSuccess('Yetenek başarıyla güncellendi');
      fetchEmployees();
    } catch (error) {
      setError('Yetenek güncellenirken hata oluştu');
    }
  };

  const handleAddTraining = async (employeeId, trainingData) => {
    try {
      await api.post(`/talent/${employeeId}/training`, trainingData);
      setSuccess('Eğitim kaydı başarıyla eklendi');
      fetchEmployees();
    } catch (error) {
      setError('Eğitim kaydı eklenirken hata oluştu');
    }
  };

  const getPerformanceColor = (rating) => {
    if (rating >= 4.5) return 'success';
    if (rating >= 3.5) return 'warning';
    return 'error';
  };

  const getPotentialColor = (potential) => {
    switch (potential) {
      case 'high': return 'success';
      case 'medium': return 'warning';
      case 'low': return 'error';
      default: return 'default';
    }
  };

  const getFlightRiskColor = (risk) => {
    if (risk >= 70) return 'error';
    if (risk >= 40) return 'warning';
    return 'success';
  };

  const EmployeeCard = ({ employee }) => (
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
                  {employee.personal_info?.first_name} {employee.personal_info?.last_name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {employee.position?.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {employee.position?.department}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Performans</Typography>
              <Rating 
                value={employee.performance?.current_rating || 0} 
                readOnly 
                size="small"
              />
              <Typography variant="caption">
                {employee.performance?.current_rating || 0}/5
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Potansiyel</Typography>
              <Chip 
                label={employee.potential?.assessment || 'Belirlenmemiş'} 
                size="small"
                color={getPotentialColor(employee.potential?.assessment)}
              />
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Ayrılma Riski</Typography>
              <LinearProgress 
                variant="determinate" 
                value={employee.retention?.flight_risk || 0}
                color={getFlightRiskColor(employee.retention?.flight_risk || 0)}
                sx={{ mt: 0.5 }}
              />
              <Typography variant="caption">{employee.retention?.flight_risk || 0}%</Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">İşe Başlama</Typography>
            <Typography variant="body2">
              {employee.employment?.start_date ? 
                new Date(employee.employment?.start_date).toLocaleDateString('tr-TR') : 
                'Bilinmiyor'
              }
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={1}>
            <IconButton onClick={() => handleViewEmployee(employee._id)} color="primary">
              <ViewIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const EmployeeDetailDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedEmployee?.personal_info?.first_name} {selectedEmployee?.personal_info?.last_name}
          </Typography>
          <Box>
            <Chip 
              label={selectedEmployee?.position?.title} 
              sx={{ mr: 1 }}
            />
            <Chip 
              label={selectedEmployee?.position?.department} 
              variant="outlined"
            />
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Genel Bilgiler" />
          <Tab label="Performans" />
          <Tab label="Yetenekler" />
          <Tab label="Eğitimler" />
          <Tab label="Hedefler" />
          <Tab label="Gelişim Planı" />
        </Tabs>
        
        {tabValue === 0 && (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Kişisel Bilgiler</Typography>
                    <List>
                      <ListItem>
                        <ListItemAvatar><Avatar><EmailIcon /></Avatar></ListItemAvatar>
                        <ListItemText 
                          primary="E-posta" 
                          secondary={selectedEmployee?.personal_info?.email}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemAvatar><Avatar><PhoneIcon /></Avatar></ListItemAvatar>
                        <ListItemText 
                          primary="Telefon" 
                          secondary={selectedEmployee?.personal_info?.phone}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemAvatar><Avatar><LocationIcon /></Avatar></ListItemAvatar>
                        <ListItemText 
                          primary="Adres" 
                          secondary={selectedEmployee?.personal_info?.address}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>İş Bilgileri</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Pozisyon</Typography>
                        <Typography variant="body1">{selectedEmployee?.position?.title}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Departman</Typography>
                        <Typography variant="body1">{selectedEmployee?.position?.department}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">Seviye</Typography>
                        <Typography variant="body1">{selectedEmployee?.position?.level}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">Maaş</Typography>
                        <Typography variant="body1">
                          ₺{selectedEmployee?.compensation?.base_salary?.toLocaleString()}
                        </Typography>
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
                      <Typography variant="h4" color="primary">
                        {selectedEmployee?.performance?.current_rating || 0}
                      </Typography>
                      <Typography variant="body2">Performans Puanı</Typography>
                      <Rating 
                        value={selectedEmployee?.performance?.current_rating || 0} 
                        readOnly 
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box textAlign="center">
                      <Typography variant="h4" color="secondary">
                        {selectedEmployee?.retention?.flight_risk || 0}%
                      </Typography>
                      <Typography variant="body2">Ayrılma Riski</Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={selectedEmployee?.retention?.flight_risk || 0}
                        color={getFlightRiskColor(selectedEmployee?.retention?.flight_risk || 0)}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box textAlign="center">
                      <Typography variant="h4" color="success.main">
                        {selectedEmployee?.potential?.assessment || 'N/A'}
                      </Typography>
                      <Typography variant="body2">Potansiyel Seviyesi</Typography>
                      <Chip 
                        label={selectedEmployee?.potential?.assessment || 'Belirlenmemiş'} 
                        color={getPotentialColor(selectedEmployee?.potential?.assessment)}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {tabValue === 1 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Performans Değerlendirmeleri</Typography>
            {selectedEmployee?.performance?.reviews?.slice(0, 5).map((review, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(review.review_date).toLocaleDateString('tr-TR')}
                      </Typography>
                      <Typography variant="body2">{review.review_period}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Box textAlign="center">
                        <Typography variant="h6" color="primary">
                          {review.overall_rating}
                        </Typography>
                        <Rating value={review.overall_rating} readOnly size="small" />
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={7}>
                      <Typography variant="body1" gutterBottom>{review.summary}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Değerlendiren: {review.reviewer?.name}
                      </Typography>
                    </Grid>
                  </Grid>
                  
                  {review.competencies && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Yetkinlikler</Typography>
                      <Grid container spacing={1}>
                        {review.competencies.map((comp, idx) => (
                          <Grid item key={idx}>
                            <Chip 
                              label={`${comp.name}: ${comp.rating}`} 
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
            <Typography variant="h6" gutterBottom>Yetenekler ve Yetkinlikler</Typography>
            <Grid container spacing={2}>
              {selectedEmployee?.skills?.map((skill, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom>{skill.name}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {skill.category}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2">Seviye:</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={(skill.proficiency_level / 5) * 100}
                          sx={{ flexGrow: 1 }}
                        />
                        <Typography variant="body2">{skill.proficiency_level}/5</Typography>
                      </Box>
                      {skill.last_assessed && (
                        <Typography variant="caption" color="text.secondary">
                          Son değerlendirme: {new Date(skill.last_assessed).toLocaleDateString('tr-TR')}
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
            <Typography variant="h6" gutterBottom>Eğitim Geçmişi</Typography>
            {selectedEmployee?.training?.slice(0, 10).map((training, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body1" gutterBottom>{training.program_name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {training.provider}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Chip 
                        label={training.status} 
                        size="small" 
                        color={training.status === 'completed' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        Başlangıç: {new Date(training.start_date).toLocaleDateString('tr-TR')}
                      </Typography>
                      {training.completion_date && (
                        <Typography variant="body2" color="text.secondary">
                          Bitiş: {new Date(training.completion_date).toLocaleDateString('tr-TR')}
                        </Typography>
                      )}
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      {training.certification_earned && (
                        <Chip 
                          label="Sertifikalı" 
                          size="small" 
                          color="success" 
                          icon={<AwardIcon />}
                        />
                      )}
                      {training.score && (
                        <Typography variant="body2">
                          Puan: {training.score}%
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 4 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Hedefler</Typography>
            {selectedEmployee?.goals?.slice(0, 10).map((goal, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body1" gutterBottom>{goal.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {goal.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Chip 
                        label={goal.status} 
                        size="small" 
                        color={goal.status === 'completed' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">İlerleme</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={goal.progress || 0}
                          sx={{ mt: 0.5 }}
                        />
                        <Typography variant="caption">{goal.progress || 0}%</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Typography variant="body2" color="text.secondary">
                        Hedef: {new Date(goal.target_date).toLocaleDateString('tr-TR')}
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
            <Typography variant="h6" gutterBottom>Gelişim Planı</Typography>
            {selectedEmployee?.development?.development_plan && (
              <Card>
                <CardContent>
                  <Typography variant="body1" gutterBottom>
                    {selectedEmployee.development.development_plan.description}
                  </Typography>
                  
                  {selectedEmployee.development.development_plan.activities && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>Gelişim Aktiviteleri</Typography>
                      {selectedEmployee.development.development_plan.activities.map((activity, index) => (
                        <Accordion key={index}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography>{activity.title}</Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Typography variant="body2" gutterBottom>
                              {activity.description}
                            </Typography>
                            <Grid container spacing={2}>
                              <Grid item xs={6}>
                                <Typography variant="caption" color="text.secondary">
                                  Başlangıç: {new Date(activity.start_date).toLocaleDateString('tr-TR')}
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography variant="caption" color="text.secondary">
                                  Bitiş: {new Date(activity.end_date).toLocaleDateString('tr-TR')}
                                </Typography>
                              </Grid>
                            </Grid>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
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
          Yetenek Yönetimi
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Çalışan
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
                      {analytics.totalEmployees || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Çalışan
                    </Typography>
                  </Box>
                  <GroupIcon color="primary" sx={{ fontSize: 40 }} />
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
                      {highPotentialTalent.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Yüksek Potansiyel
                    </Typography>
                  </Box>
                  <StarIcon color="secondary" sx={{ fontSize: 40 }} />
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
                      {atRiskTalent.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Risk Altında
                    </Typography>
                  </Box>
                  <WarningIcon color="warning" sx={{ fontSize: 40 }} />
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
                      {successionCandidates.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Yedekleme Adayı
                    </Typography>
                  </Box>
                  <TimelineIcon color="success" sx={{ fontSize: 40 }} />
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
                placeholder="İsim, pozisyon veya departman"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Departman</InputLabel>
                <Select
                  value={filters.department}
                  onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="HR">İnsan Kaynakları</MenuItem>
                  <MenuItem value="IT">Bilgi İşlem</MenuItem>
                  <MenuItem value="Sales">Satış</MenuItem>
                  <MenuItem value="Marketing">Pazarlama</MenuItem>
                  <MenuItem value="Operations">Operasyon</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Performans</InputLabel>
                <Select
                  value={filters.performance}
                  onChange={(e) => setFilters({ ...filters, performance: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="5">Mükemmel (5)</MenuItem>
                  <MenuItem value="4">İyi (4+)</MenuItem>
                  <MenuItem value="3">Orta (3+)</MenuItem>
                  <MenuItem value="2">Düşük (2+)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Potansiyel</InputLabel>
                <Select
                  value={filters.potential}
                  onChange={(e) => setFilters({ ...filters, potential: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="high">Yüksek</MenuItem>
                  <MenuItem value="medium">Orta</MenuItem>
                  <MenuItem value="low">Düşük</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={fetchEmployees}
                disabled={loading}
              >
                Filtrele
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Employee List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Çalışan Listesi ({employees.length})
          </Typography>
          
          {loading ? (
            <LinearProgress />
          ) : (
            <Box>
              {employees.map((employee) => (
                <EmployeeCard key={employee._id} employee={employee} />
              ))}
              
              {employees.length === 0 && (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">
                    Çalışan bulunamadı
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Employee Detail Dialog */}
      {selectedEmployee && <EmployeeDetailDialog />}
    </Box>
  );
};

export default TalentManagement;