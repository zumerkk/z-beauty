import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Avatar,
  Fab,
  Alert,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  AccessTime as TimeIcon,
  AttachMoney as MoneyIcon,
  Spa as SpaIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Services = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    price: '',
    category: '',
    isActive: true
  });

  const categories = [
    'Saç Bakımı',
    'Cilt Bakımı',
    'Makyaj',
    'Nail Art',
    'Masaj',
    'Epilasyon',
    'Kaş-Kirpik',
    'Diğer'
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/services');
      setServices(response.data.services || []);
      setError(null);
    } catch (error) {
      console.error('Hizmetler yüklenirken hata:', error);
      setError('Hizmetler yüklenemedi');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name || '',
        description: service.description || '',
        duration: service.duration || '',
        price: service.price || '',
        category: service.category || '',
        isActive: service.isActive !== false
      });
    } else {
      setEditingService(null);
      setFormData({
        name: '',
        description: '',
        duration: '',
        price: '',
        category: '',
        isActive: true
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      duration: '',
      price: '',
      category: '',
      isActive: true
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await api.put(`/services/${editingService._id}`, formData);
      } else {
        await api.post('/services', formData);
      }
      await fetchServices();
      handleCloseDialog();
    } catch (error) {
      console.error('Hizmet kaydedilirken hata:', error);
      setError('Hizmet kaydedilemedi');
    }
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('Bu hizmeti silmek istediğinizden emin misiniz?')) {
      try {
        await api.delete(`/services/${serviceId}`);
        await fetchServices();
      } catch (error) {
        console.error('Hizmet silinirken hata:', error);
        setError('Hizmet silinemedi');
      }
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || service.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category) => {
    const colors = {
      'Saç Bakımı': 'primary',
      'Cilt Bakımı': 'secondary',
      'Makyaj': 'error',
      'Nail Art': 'warning',
      'Masaj': 'success',
      'Epilasyon': 'info',
      'Kaş-Kirpik': 'default',
      'Diğer': 'default'
    };
    return colors[category] || 'default';
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography>Hizmetler yükleniyor...</Typography>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Hizmetler
        </Typography>
        {(user?.role === 'admin' || user?.role === 'staff') && (
          <Fab
            color="primary"
            aria-label="add"
            onClick={() => handleOpenDialog()}
          >
            <AddIcon />
          </Fab>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            placeholder="Hizmet ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Kategori</InputLabel>
            <Select
              value={categoryFilter}
              label="Kategori"
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="">Tümü</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Services Grid */}
      <Grid container spacing={3}>
        {filteredServices.map((service) => (
          <Grid item xs={12} sm={6} md={4} key={service._id}>
            <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <SpaIcon />
                  </Avatar>
                  <Chip
                    label={service.category}
                    size="small"
                    color={getCategoryColor(service.category)}
                  />
                </Box>
                
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {service.name}
                </Typography>
                
                <Typography variant="body2" color="textSecondary" paragraph>
                  {service.description}
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center">
                    <TimeIcon fontSize="small" color="action" />
                    <Typography variant="body2" ml={0.5}>
                      {service.duration} dk
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center">
                    <MoneyIcon fontSize="small" color="action" />
                    <Typography variant="body2" ml={0.5} fontWeight="bold">
                      ₺{service.price}
                    </Typography>
                  </Box>
                </Box>
                
                {!service.isActive && (
                  <Chip
                    label="Pasif"
                    size="small"
                    color="error"
                    sx={{ mt: 1 }}
                  />
                )}
              </CardContent>
              
              {(user?.role === 'admin' || user?.role === 'staff') && (
                <CardActions>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(service)}
                    color="primary"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(service._id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredServices.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="textSecondary">
            Hizmet bulunamadı
          </Typography>
        </Box>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingService ? 'Hizmeti Düzenle' : 'Yeni Hizmet Ekle'}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Hizmet Adı"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="description"
              label="Açıklama"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              value={formData.description}
              onChange={handleInputChange}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  margin="dense"
                  name="duration"
                  label="Süre (dakika)"
                  type="number"
                  fullWidth
                  variant="outlined"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  margin="dense"
                  name="price"
                  label="Fiyat (₺)"
                  type="number"
                  fullWidth
                  variant="outlined"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
            </Grid>
            <FormControl fullWidth margin="dense">
              <InputLabel>Kategori</InputLabel>
              <Select
                name="category"
                value={formData.category}
                label="Kategori"
                onChange={handleInputChange}
                required
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>İptal</Button>
            <Button type="submit" variant="contained">
              {editingService ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Services;