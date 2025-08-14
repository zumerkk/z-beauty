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
  Badge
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
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Assignment as TaskIcon,
  Note as NoteIcon,
  Opportunity as OpportunityIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const CRM = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('view'); // view, edit, create
  const [tabValue, setTabValue] = useState(0);
  const [filters, setFilters] = useState({
    stage: '',
    tier: '',
    search: '',
    minValue: ''
  });
  const [analytics, setAnalytics] = useState(null);
  const [highValueCustomers, setHighValueCustomers] = useState([]);
  const [atRiskCustomers, setAtRiskCustomers] = useState([]);

  useEffect(() => {
    fetchCustomers();
    fetchAnalytics();
    fetchHighValueCustomers();
    fetchAtRiskCustomers();
  }, [filters]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });
      
      const response = await api.get(`/crm?${params}`);
      setCustomers(response.data.data);
    } catch (error) {
      setError('Müşteri verileri yüklenirken hata oluştu');
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/crm/analytics/summary');
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchHighValueCustomers = async () => {
    try {
      const response = await api.get('/crm/analytics/high-value');
      setHighValueCustomers(response.data.data);
    } catch (error) {
      console.error('Error fetching high-value customers:', error);
    }
  };

  const fetchAtRiskCustomers = async () => {
    try {
      const response = await api.get('/crm/analytics/at-risk');
      setAtRiskCustomers(response.data.data);
    } catch (error) {
      console.error('Error fetching at-risk customers:', error);
    }
  };

  const handleViewCustomer = async (customerId) => {
    try {
      const response = await api.get(`/crm/${customerId}`);
      setSelectedCustomer(response.data.data);
      setDialogType('view');
      setOpenDialog(true);
    } catch (error) {
      setError('Müşteri detayları yüklenirken hata oluştu');
    }
  };

  const handleAddInteraction = async (customerId, interactionData) => {
    try {
      await api.post(`/crm/${customerId}/interactions`, interactionData);
      setSuccess('Etkileşim başarıyla eklendi');
      fetchCustomers();
    } catch (error) {
      setError('Etkileşim eklenirken hata oluştu');
    }
  };

  const handleAddNote = async (customerId, noteData) => {
    try {
      await api.post(`/crm/${customerId}/notes`, noteData);
      setSuccess('Not başarıyla eklendi');
      fetchCustomers();
    } catch (error) {
      setError('Not eklenirken hata oluştu');
    }
  };

  const handleAddTask = async (customerId, taskData) => {
    try {
      await api.post(`/crm/${customerId}/tasks`, taskData);
      setSuccess('Görev başarıyla eklendi');
      fetchCustomers();
    } catch (error) {
      setError('Görev eklenirken hata oluştu');
    }
  };

  const handleUpdateScore = async (customerId) => {
    try {
      await api.post(`/crm/${customerId}/update-score`);
      setSuccess('Müşteri skoru güncellendi');
      fetchCustomers();
    } catch (error) {
      setError('Skor güncellenirken hata oluştu');
    }
  };

  const getCustomerTierColor = (tier) => {
    switch (tier) {
      case 'platinum': return '#E5E4E2';
      case 'gold': return '#FFD700';
      case 'silver': return '#C0C0C0';
      case 'bronze': return '#CD7F32';
      default: return '#9E9E9E';
    }
  };

  const getHealthScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const CustomerCard = ({ customer }) => (
    <Card sx={{ mb: 2, '&:hover': { boxShadow: 3 } }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <Box display="flex" alignItems="center" gap={1}>
              <Avatar sx={{ bgcolor: getCustomerTierColor(customer.customerTier) }}>
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {customer.profile?.personal?.first_name} {customer.profile?.personal?.last_name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {customer.profile?.contact?.primary_email}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Chip 
              label={customer.customerTier?.toUpperCase() || 'STANDARD'} 
              size="small"
              sx={{ 
                bgcolor: getCustomerTierColor(customer.customerTier),
                color: 'white',
                fontWeight: 'bold'
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Box>
              <Typography variant="body2" color="text.secondary">Sağlık Skoru</Typography>
              <LinearProgress 
                variant="determinate" 
                value={customer.healthScore || 0}
                color={getHealthScoreColor(customer.healthScore || 0)}
                sx={{ mt: 0.5 }}
              />
              <Typography variant="caption">{customer.healthScore || 0}%</Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Yaşam Boyu Değer</Typography>
            <Typography variant="h6" color="primary">
              ₺{customer.analytics?.predictive?.lifetime_value?.predicted?.toLocaleString() || '0'}
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Typography variant="body2" color="text.secondary">Aşama</Typography>
            <Chip 
              label={customer.lifecycle?.stage || 'Bilinmiyor'} 
              size="small"
              variant="outlined"
            />
          </Grid>
          
          <Grid item xs={12} sm={1}>
            <IconButton onClick={() => handleViewCustomer(customer._id)} color="primary">
              <ViewIcon />
            </IconButton>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const CustomerDetailDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {selectedCustomer?.profile?.personal?.first_name} {selectedCustomer?.profile?.personal?.last_name}
          </Typography>
          <Box>
            <Chip 
              label={selectedCustomer?.customerTier?.toUpperCase() || 'STANDARD'} 
              sx={{ 
                bgcolor: getCustomerTierColor(selectedCustomer?.customerTier),
                color: 'white',
                mr: 1
              }}
            />
            <Button 
              variant="outlined" 
              size="small" 
              onClick={() => handleUpdateScore(selectedCustomer?._id)}
            >
              Skoru Güncelle
            </Button>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Genel Bilgiler" />
          <Tab label="Etkileşimler" />
          <Tab label="Notlar" />
          <Tab label="Görevler" />
          <Tab label="Fırsatlar" />
          <Tab label="Analitik" />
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
                          secondary={selectedCustomer?.profile?.contact?.primary_email}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemAvatar><Avatar><PhoneIcon /></Avatar></ListItemAvatar>
                        <ListItemText 
                          primary="Telefon" 
                          secondary={selectedCustomer?.profile?.contact?.primary_phone}
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemAvatar><Avatar><LocationIcon /></Avatar></ListItemAvatar>
                        <ListItemText 
                          primary="Adres" 
                          secondary={`${selectedCustomer?.profile?.address?.street || ''} ${selectedCustomer?.profile?.address?.city || ''}`}
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Müşteri Metrikleri</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="primary">
                            {selectedCustomer?.healthScore || 0}%
                          </Typography>
                          <Typography variant="body2">Sağlık Skoru</Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box textAlign="center">
                          <Typography variant="h4" color="secondary">
                            {selectedCustomer?.analytics?.predictive?.churn_risk?.probability || 0}%
                          </Typography>
                          <Typography variant="body2">Kayıp Riski</Typography>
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
            <Typography variant="h6" gutterBottom>Son Etkileşimler</Typography>
            {selectedCustomer?.interactions?.slice(0, 10).map((interaction, index) => (
              <Card key={index} sx={{ mb: 1 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(interaction.date).toLocaleDateString('tr-TR')}
                      </Typography>
                      <Chip label={interaction.type} size="small" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body1">{interaction.subject}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {interaction.summary}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2">
                        {interaction.staff_member?.name}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 2 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Notlar</Typography>
            {selectedCustomer?.notes?.slice(0, 10).map((note, index) => (
              <Card key={index} sx={{ mb: 1 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(note.created_at).toLocaleDateString('tr-TR')}
                      </Typography>
                      <Chip label={note.category} size="small" />
                    </Grid>
                    <Grid item xs={12} sm={9}>
                      <Typography variant="body1">{note.content}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {note.author?.name}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        
        {tabValue === 3 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>Görevler</Typography>
            {selectedCustomer?.tasks?.slice(0, 10).map((task, index) => (
              <Card key={index} sx={{ mb: 1 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body1">{task.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {task.description}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Chip 
                        label={task.status} 
                        size="small" 
                        color={task.status === 'completed' ? 'success' : 'default'}
                      />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        Bitiş: {new Date(task.due_date).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2">
                        {task.assigned_to?.name}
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
          Müşteri İlişkileri Yönetimi (CRM)
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Müşteri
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
                      {analytics.totalCustomers || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Müşteri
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
                    <Typography variant="h4" color="secondary">
                      {highValueCustomers.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Yüksek Değerli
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
                      {atRiskCustomers.length}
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
                      ₺{analytics.totalRevenue?.toLocaleString() || '0'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplam Gelir
                    </Typography>
                  </Box>
                  <TrendingUpIcon color="success" sx={{ fontSize: 40 }} />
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
                placeholder="İsim, e-posta veya telefon"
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
                  <MenuItem value="prospect">Potansiyel</MenuItem>
                  <MenuItem value="lead">Müşteri Adayı</MenuItem>
                  <MenuItem value="customer">Müşteri</MenuItem>
                  <MenuItem value="advocate">Savunucu</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Seviye</InputLabel>
                <Select
                  value={filters.tier}
                  onChange={(e) => setFilters({ ...filters, tier: e.target.value })}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="bronze">Bronz</MenuItem>
                  <MenuItem value="silver">Gümüş</MenuItem>
                  <MenuItem value="gold">Altın</MenuItem>
                  <MenuItem value="platinum">Platin</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="Min. Değer"
                type="number"
                value={filters.minValue}
                onChange={(e) => setFilters({ ...filters, minValue: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={fetchCustomers}
                disabled={loading}
              >
                Filtrele
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Customer List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Müşteri Listesi ({customers.length})
          </Typography>
          
          {loading ? (
            <LinearProgress />
          ) : (
            <Box>
              {customers.map((customer) => (
                <CustomerCard key={customer._id} customer={customer} />
              ))}
              
              {customers.length === 0 && (
                <Box textAlign="center" py={4}>
                  <Typography variant="body1" color="text.secondary">
                    Müşteri bulunamadı
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Customer Detail Dialog */}
      {selectedCustomer && <CustomerDetailDialog />}
    </Box>
  );
};

export default CRM;